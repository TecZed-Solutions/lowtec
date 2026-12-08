import axios from "axios";
import { createHash } from "node:crypto";
import { RastreioPagamento, Utm } from "../../types/pagamento.js";
import { Pagamento } from "@prisma/client";
import { usuarioService } from "../../modules/usuario/usuario.service.js";
import { compraService } from "../../modules/compra/compra.service.js";
import { telefoneInternacional } from "../../utils/functions.js";

const VERSAO_API = "v26.0";
const FORMATO_COOKIE_META = /^fb\.[0-2]\.\d{10,13}\.[\w.-]+$/;
const CHAVES_UTM = ["source", "medium", "campaign", "content", "term"] as const;

export type EventoServidor = "Purchase" | "CompleteRegistration";

interface UsuarioMeta {
  id: string;
  email: string;
  nome: string;
  phone: string | null;
}

interface EventoMeta {
  nome: EventoServidor;
  // Identificador único: a Meta descarta eventos repetidos com o mesmo id.
  id: string;
  momento?: Date;
  pagina?: string;
  usuario: UsuarioMeta;
  rastreio: RastreioPagamento;
  dados?: Record<string, unknown>;
}

function texto(valor: unknown, limite: number) {
  if (typeof valor !== "string") return undefined;
  const limpo = valor.trim();
  return limpo ? limpo.slice(0, limite) : undefined;
}

function cookieMeta(valor: unknown) {
  return typeof valor === "string" &&
    valor.length <= 500 &&
    FORMATO_COOKIE_META.test(valor)
    ? valor
    : undefined;
}

function objeto(valor: unknown): Record<string, unknown> {
  return valor && typeof valor === "object" && !Array.isArray(valor)
    ? (valor as Record<string, unknown>)
    : {};
}

function sha256(valor: string) {
  return createHash("sha256").update(valor).digest("hex");
}

// IP e navegador precisam ser os do usuário: por isso vêm de uma requisição do
// navegador (criação do pagamento, cadastro), e não do webhook da InfinitePay.
export function montarRastreio(
  entrada: unknown,
  ip: unknown,
  userAgent: unknown,
): RastreioPagamento {
  const dados = objeto(entrada);
  const utmEntrada = objeto(dados.utm);
  const utm: Utm = {};

  for (const chave of CHAVES_UTM) {
    const valor = texto(utmEntrada[chave], 200);
    if (valor) utm[chave] = valor;
  }

  return {
    fbp: cookieMeta(dados.fbp),
    fbc: cookieMeta(dados.fbc),
    ip: texto(ip, 64)?.replace(/^::ffff:/, ""),
    userAgent: texto(userAgent, 512),
    ...(Object.keys(utm).length > 0 && { utm }),
  };
}

export function lerRastreio(metadata: unknown): RastreioPagamento {
  const rastreio = objeto(objeto(metadata).rastreio);

  return {
    fbp: rastreio.fbp as string,
    fbc: rastreio.fbc as string,
    ip: rastreio.ip as string,
    userAgent: rastreio.userAgent as string,
  };
}

function partesNome(nome: string) {
  return nome
    .trim()
    .split(/\s+/)
    .map((parte) =>
      parte
        .normalize("NFC")
        .toLowerCase()
        .replace(/[^\p{L}]/gu, ""),
    )
    .filter(Boolean);
}

function urlFrontend(caminho = "/") {
  try {
    return process.env.FRONTEND_URL
      ? new URL(caminho, process.env.FRONTEND_URL).href
      : undefined;
  } catch {
    return undefined;
  }
}

function dadosUsuario(usuario: UsuarioMeta, rastreio: RastreioPagamento) {
  const [firstName, ...sobrenomes] = partesNome(usuario.nome);
  const lastName = sobrenomes.at(-1);
  // A Meta espera só dígitos, com o código do país (55).
  const phone = telefoneInternacional(usuario.phone);

  return {
    em: [sha256(usuario.email.trim().toLowerCase())],
    external_id: [sha256(usuario.id)],
    ...(phone && { ph: [sha256(phone)] }),
    ...(firstName && { fn: [sha256(firstName)] }),
    ...(lastName && { ln: [sha256(lastName)] }),
    ...(rastreio.ip && { client_ip_address: rastreio.ip }),
    ...(rastreio.userAgent && { client_user_agent: rastreio.userAgent }),
    ...(rastreio.fbp && { fbp: rastreio.fbp }),
    ...(rastreio.fbc && { fbc: rastreio.fbc }),
  };
}

// Lança erro quando a Meta recusa o evento ou não responde, para o worker
// tentar de novo. A mensagem leva só a resposta da Meta, sem o token.
export async function postarEventoMeta(evento: EventoMeta) {
  const descricao = `${evento.nome} ${evento.id}`;
  const pixelId = process.env.META_PIXEL_ID;
  const token = process.env.META_CAPI_TOKEN;

  if (!pixelId || !token) {
    console.warn(
      `Conversions API da Meta não configurada (META_PIXEL_ID/META_CAPI_TOKEN). Evento ${descricao} não enviado.`,
    );
    return;
  }

  const response = await axios.post(
    `https://graph.facebook.com/${VERSAO_API}/${pixelId}/events`,
    {
      data: [
        {
          event_name: evento.nome,
          event_time: Math.floor(
            (evento.momento ?? new Date()).getTime() / 1000,
          ),
          event_id: evento.id,
          action_source: "website",
          event_source_url: urlFrontend(evento.pagina),
          user_data: dadosUsuario(evento.usuario, evento.rastreio),
          ...(evento.dados && { custom_data: evento.dados }),
        },
      ],
      access_token: token,
      ...(process.env.META_TEST_EVENT_CODE && {
        test_event_code: process.env.META_TEST_EVENT_CODE,
      }),
    },
    { timeout: 10_000, validateStatus: () => true },
  );

  if (response.status < 200 || response.status >= 300) {
    throw new Error(
      `A Meta recusou o evento ${descricao} (HTTP ${response.status}): ${JSON.stringify(response.data)}`,
    );
  }

  console.log(
    `Evento ${descricao} enviado à Meta:`,
    response.data?.events_received,
    "evento(s) recebido(s).",
  );
}

// Nunca lança erro: quem chama usa `void` e a resposta da rota não pode depender da Meta.
export async function enviarEventoMeta(evento: EventoMeta) {
  try {
    await postarEventoMeta(evento);
  } catch (error) {
    // Loga só a mensagem: o erro do axios carrega o corpo com o token.
    console.error(
      `Erro ao enviar o evento ${evento.nome} ${evento.id} para a Conversions API da Meta:`,
      error instanceof Error ? error.message : error,
    );
  }
}

// null quando o pagamento não tem pedido no gateway ou o usuário não existe.
export async function montarCompraMeta(
  pagamento: Pagamento,
): Promise<EventoMeta | null> {
  if (!pagamento.gatewayId) return null;

  const [usuario, compras] = await Promise.all([
    usuarioService.findById(pagamento.usuarioId),
    compraService.getComprasByPagamentoId(pagamento.id),
  ]);

  if (!usuario) return null;

  const produtoIds = compras.map((compra) => compra.produtoId);

  return {
    nome: "Purchase",
    id: pagamento.gatewayId,
    momento: pagamento.paidAt ?? undefined,
    pagina: "/checkout/sucesso",
    usuario,
    rastreio: lerRastreio(pagamento.metadata),
    dados: {
      currency: "BRL",
      value: pagamento.value.minus(pagamento.discount).toNumber(),
      content_ids: produtoIds,
      content_type: "product",
      num_items: produtoIds.length,
      order_id: pagamento.gatewayId,
    },
  };
}

export function notificarCadastroMeta(
  usuario: UsuarioMeta,
  rastreio: RastreioPagamento,
) {
  return enviarEventoMeta({
    nome: "CompleteRegistration",
    id: `cadastro-${usuario.id}`,
    usuario,
    rastreio,
  });
}
