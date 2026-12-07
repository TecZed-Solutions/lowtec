import { Job, UnrecoverableError } from "bullmq";
import { StatusPagamento } from "@prisma/client";
import { DadosJob } from "../../src/types/fila.js";
import { pagamentoService } from "../../src/modules/pagamento/pagamento.service.js";
import {
  montarCompraMeta,
  postarEventoMeta,
} from "../../src/integration/meta/index.js";

export async function enviarCompraMeta(job: Job<DadosJob>) {
  const pagamento = await pagamentoService.findById(job.data.pagamentoId);

  if (!pagamento || pagamento.status !== StatusPagamento.PAID) {
    throw new UnrecoverableError(
      `Pagamento ${job.data.pagamentoId} não encontrado ou não pago.`,
    );
  }

  const evento = await montarCompraMeta(pagamento);

  if (!evento) {
    throw new UnrecoverableError(
      `Pagamento ${pagamento.id} sem pedido no gateway ou sem usuário.`,
    );
  }

  await postarEventoMeta(evento);
}
