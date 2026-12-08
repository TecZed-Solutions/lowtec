import { Job, UnrecoverableError } from "bullmq";
import { StatusPagamento } from "@prisma/client";
import { DadosJob } from "../../src/types/fila.js";
import { pagamentoService } from "../../src/modules/pagamento/pagamento.service.js";
import { usuarioService } from "../../src/modules/usuario/usuario.service.js";
import { compraService } from "../../src/modules/compra/compra.service.js";
import resendEmailService from "../../src/utils/email/email.service.js";

export async function enviarEmailCompra(job: Job<DadosJob>) {
  const pagamento = await pagamentoService.findById(job.data.pagamentoId);

  if (!pagamento || pagamento.status !== StatusPagamento.PAID) {
    throw new UnrecoverableError(
      `Pagamento ${job.data.pagamentoId} não encontrado ou não pago.`,
    );
  }

  const [usuario, compras] = await Promise.all([
    usuarioService.findById(pagamento.usuarioId),
    compraService.getComprasByPagamentoId(pagamento.id),
  ]);

  if (!usuario) {
    throw new UnrecoverableError(
      `Usuário do pagamento ${pagamento.id} não encontrado.`,
    );
  }

  // Conta criada no checkout: sem senha e com o token gerado na criação.
  const tokenAtivacao =
    !usuario.password &&
    usuario.emailVerificationToken &&
    usuario.emailVerificationExpiresAt &&
    usuario.emailVerificationExpiresAt > new Date()
      ? usuario.emailVerificationToken
      : null;

  const { error } = await resendEmailService.enviarCompraConfirmada(
    usuario.email,
    {
      nome: usuario.nome,
      pedido: pagamento.id.slice(0, 8).toUpperCase(),
      itens: compras.map((compra) => ({
        nome: compra.produto.name,
        valor: compra.valor.minus(compra.discount),
      })),
      total: pagamento.value.minus(pagamento.discount),
    },
    tokenAtivacao,
    `compra-confirmada-${pagamento.id}`,
  );

  // O Resend devolve o erro em vez de lançar: sem o throw, o BullMQ daria o
  // job como concluído e não tentaria de novo.
  if (error) {
    throw new Error(
      `O Resend recusou o e-mail do pagamento ${pagamento.id} (${error.name}): ${error.message}`,
    );
  }
}
