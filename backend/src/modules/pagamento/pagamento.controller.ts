import { Request, Response } from "express";
import { AuthRequest } from "../../types/auth.js";
import { GatewayPagamento, StatusPagamento } from "@prisma/client";
import { pagamentoService } from "./pagamento.service.js";
import {
  ClienteInfinitePay,
  createInfinitePayLink,
} from "../../integration/infinitePay/index.js";
import { montarRastreio } from "../../integration/meta/index.js";
import { compraService } from "../compra/compra.service.js";
import { usuarioService } from "../usuario/usuario.service.js";
import { isValidEmail, isValidUUID } from "../../utils/regex.js";
import { telefoneNacional } from "../../utils/functions.js";
import {
  chaveDownloadValida,
  gerarChaveDownload,
} from "../../utils/chaveDownload.js";
import { produtoService } from "../produto/produto.service.js";
import crypto from "node:crypto";

function validarPedido(produtoId: unknown, gateway: unknown): string | null {
  if (!Array.isArray(produtoId) || produtoId.length === 0) {
    return "É necessário informar pelo menos um produto.";
  }

  if (!gateway) {
    return "Método e gateway são obrigatórios.";
  }

  if (!Object.values(GatewayPagamento).includes(gateway as GatewayPagamento)) {
    return "Gateway de pagamento inválido.";
  }

  return null;
}

// Fluxo comum ao create e ao createWithoutUser. Fica fora da classe porque o
// Express chama os métodos do controller sem `this`.
async function gerarCheckout(
  req: Request,
  res: Response,
  usuarioId: string,
  cliente: ClienteInfinitePay,
) {
  const { produtoId, gateway, rastreio } = req.body;

  const pagamento = await pagamentoService.create({
    usuarioId,
    produtoId,
    status: StatusPagamento.PENDING,
    gateway,
  });

  switch (gateway) {
    case GatewayPagamento.INFINITEPAY: {
      const compras = await compraService.getComprasByPagamentoId(pagamento.id);

      const items = compras.map((compra) => ({
        description: compra.produto.name,
        quantity: 1,
        price: compra.valor.minus(compra.discount).mul(100).toNumber(),
      }));

      const order_nsu = `pedido-${pagamento.id}`;
      const download = gerarChaveDownload();

      const infinitePay = await createInfinitePayLink(
        items,
        order_nsu,
        cliente,
        { pagamento: pagamento.id, chave: download.chave },
      );

      const pagamentoAtualizado = await pagamentoService.update(pagamento.id, {
        gatewayId: order_nsu,
        checkoutUrl: infinitePay.checkoutUrl,
        metadata: {
          ...infinitePay.raw,
          rastreio: montarRastreio(rastreio, req.ip, req.get("user-agent")),
          download: {
            keyHash: download.keyHash,
            expiresAt: download.expiresAt,
          },
        },
      });

      return res.status(201).json({
        message: "Checkout criado com sucesso.",
        checkoutUrl: pagamentoAtualizado.checkoutUrl,
      });
    }

    default:
      return res.status(400).json({
        message: "Gateway de pagamento não suportado.",
      });
  }
}

export class PagamentoController {
  async getPagamentosUsuario(req: AuthRequest, res: Response) {
    try {
      if (!req.usuario?.id) {
        return res.status(401).json({
          message: "Usuário não autenticado.",
        });
      }

      const usuarioId = req.usuario.id;

      const pagamentos = await pagamentoService.getPagamentosUsuario(usuarioId);

      return res.status(200).json({
        pagamentos,
      });
    } catch (error) {
      console.error("Erro ao buscar pagamentos do usuário:", error);

      return res.status(500).json({
        message: "Erro interno ao buscar pagamentos.",
      });
    }
  }

  async create(req: AuthRequest, res: Response) {
    try {
      if (!req.usuario) {
        return res.status(401).json({
          message: "Usuário não autenticado.",
        });
      }

      const { produtoId, gateway } = req.body;

      const erroPedido = validarPedido(produtoId, gateway);

      if (erroPedido) {
        return res.status(400).json({
          message: erroPedido,
        });
      }

      const usuario = await usuarioService.findById(req.usuario.id);

      if (!usuario) {
        return res.status(404).json({
          message: "Usuário não encontrado.",
        });
      }

      return await gerarCheckout(req, res, usuario.id, usuario);
    } catch (error) {
      console.error("Erro ao criar pagamento:", error);

      return res.status(500).json({
        message: "Erro interno ao criar pagamento.",
      });
    }
  }

  async createWithoutUser(req: Request, res: Response) {
    try {
      const { produtoId, gateway, nome, email, phone } = req.body;

      const erroPedido = validarPedido(produtoId, gateway);

      if (erroPedido) {
        return res.status(400).json({
          message: erroPedido,
        });
      }

      if (
        typeof nome !== "string" ||
        typeof email !== "string" ||
        typeof phone !== "string" ||
        !nome.trim() ||
        !email.trim() ||
        !phone.trim()
      ) {
        return res.status(400).json({
          message: "Nome, e-mail e celular são obrigatórios.",
        });
      }

      const nomeCliente = nome.trim().replace(/\s+/g, " ");
      const emailCliente = email.trim().toLowerCase();
      const telefoneCliente = telefoneNacional(phone);

      if (!isValidEmail(emailCliente)) {
        return res.status(400).json({
          message: "E-mail inválido.",
        });
      }

      if (!telefoneCliente) {
        return res.status(400).json({
          message: "Informe o celular completo, com DDD.",
        });
      }

      // Uma conta existente nunca é alterada aqui: a requisição não é
      // autenticada, então qualquer pessoa pode informar qualquer e-mail.
      const usuario =
        (await usuarioService.findByEmail(emailCliente)) ??
        (await usuarioService.createCheckout(
          {
            nome: nomeCliente,
            email: emailCliente,
            phone: telefoneCliente,
          },
          {
            value: crypto.randomBytes(32).toString("hex"),
            expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24),
          },
        ));

      // O checkout da InfinitePay é pré-preenchido com o que foi digitado, e
      // não com os dados da conta, para não expor o nome e o celular do dono
      // de um e-mail já cadastrado.
      return await gerarCheckout(req, res, usuario.id, {
        nome: nomeCliente,
        email: emailCliente,
        phone: telefoneCliente,
      });
    } catch (error) {
      console.error("Erro ao criar pagamento sem usuário:", error);

      return res.status(500).json({
        message: "Erro interno ao criar pagamento.",
      });
    }
  }

  async getStatusPedido(req: Request, res: Response) {
    res.setHeader("Cache-Control", "private, no-store");

    try {
      const { id } = req.params;
      const { chave } = req.body ?? {};
      if (
        typeof id !== "string" ||
        !isValidUUID(id) ||
        typeof chave !== "string"
      ) {
        return res.status(404).json({
          message: "Pedido não encontrado ou link expirado.",
        });
      }
      const pagamento = await pagamentoService.findById(id);

      if (!pagamento) {
        return res.status(404).json({
          message: "Pedido não encontrado ou link expirado.",
        });
      }
      if (!chaveDownloadValida(pagamento.metadata, chave)) {
        return res.status(404).json({
          message: "Pedido não encontrado ou link expirado.",
        });
      }

      const compras = await compraService.getComprasByPagamentoId(pagamento.id);

      // Só o que a página de compra finalizada mostra. O arquivo do produto
      // (downloadUrl) continua saindo apenas pela rota de download.
      return res.status(200).json({
        status: pagamento.status,
        total: pagamento.value.minus(pagamento.discount).toFixed(2),
        itens: compras.map((compra) => ({
          produtoId: compra.produtoId,
          nome: compra.produto.name,
          valor: compra.valor.minus(compra.discount).toFixed(2),
        })),
      });
    } catch (error) {
      console.error("Erro ao consultar status do pedido:", error);

      return res.status(500).json({
        message: "Erro interno ao consultar o pedido.",
      });
    }
  }

  async downloadPedido(req: Request, res: Response) {
    res.setHeader("Cache-Control", "private, no-store");

    try {
      const { id } = req.params;
      const { produtoId, chave } = req.body ?? {};

      if (
        typeof produtoId !== "string" ||
        !produtoId.trim() ||
        typeof id !== "string" ||
        !isValidUUID(id) ||
        typeof chave !== "string"
      ) {
        return res.status(400).json({
          message: "ID do produto é obrigatório.",
        });
      }
      const pagamento = await pagamentoService.findById(id);

      if (!pagamento) {
        return res.status(404).json({
          message: "Pedido não encontrado ou link expirado.",
        });
      }
      if (!chaveDownloadValida(pagamento.metadata, chave)) {
        return res.status(404).json({
          message: "Pedido não encontrado ou link expirado.",
        });
      }

      if (pagamento.status !== StatusPagamento.PAID) {
        return res.status(403).json({
          message: "Pagamento ainda não confirmado.",
        });
      }

      const arquivo = await produtoService.downloadWithoutAuth(
        pagamento.id,
        produtoId,
      );

      if (!arquivo) {
        return res.status(404).json({
          message: "Produto não encontrado neste pedido.",
        });
      }

      return res.status(200).json(arquivo);
    } catch (error) {
      console.error("Erro ao gerar download do pedido:", error);

      return res.status(500).json({
        message: "Erro interno ao baixar produto.",
      });
    }
  }
}

export const pagamentoController = new PagamentoController();
