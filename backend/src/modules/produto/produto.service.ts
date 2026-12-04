import { Produto, StatusPagamento } from "@prisma/client";
import prisma from "../../config/prisma.js";
import { R2_PUBLIC_URL } from "../../config/r2.js";
import { r2Service } from "../../utils/cloudflareR2.service.js";
import { CreateProdutoDTO } from "../../types/produto.js";

export class ProdutoService {
  async create(data: CreateProdutoDTO): Promise<Produto> {
    return prisma.produto.create({
      data,
    });
  }

  async downloadWithAuth(usuarioId: string, produtoId: string) {
    if (!usuarioId || !produtoId) {
      throw new Error("Usuário e produto são obrigatórios para o download.");
    }

    const compra = await prisma.compra.findFirst({
      where: {
        usuarioId,
        produtoId,
        pagamento: {
          usuarioId,
          status: StatusPagamento.PAID,
        },
      },
      select: {
        produto: {
          select: {
            downloadUrl: true,
          },
        },
      },
    });

    if (!compra) {
      return null;
    }

    return await r2Service.getDownloadUrl(compra.produto.downloadUrl);
  }

  // Download autorizado pela chave do pedido (página de sucesso), sem sessão:
  // só libera produtos que pertencem a este pagamento e com ele já pago.
  async downloadWithoutAuth(pagamentoId: string, produtoId: string) {
    const compra = await prisma.compra.findFirst({
      where: {
        pagamentoId,
        produtoId,
        pagamento: {
          status: StatusPagamento.PAID,
        },
      },
      select: {
        produto: {
          select: {
            downloadUrl: true,
          },
        },
      },
    });

    if (!compra) {
      return null;
    }

    return await r2Service.getDownloadUrl(compra.produto.downloadUrl);
  }
}

export const produtoService = new ProdutoService();
