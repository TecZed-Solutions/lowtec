import { Worker } from "bullmq";
import { conexaoWorker } from "../../src/config/redis.js";
import { DadosJob } from "../../src/types/fila.js";
import { enviarEmailCompra } from "../jobs/email.job.js";

export const emailWorker = new Worker<DadosJob>("email", enviarEmailCompra, {
  connection: conexaoWorker,
  // O Resend limita envios por segundo, e a API também envia e-mails
  // (confirmação de cadastro e código de senha).
  limiter: { max: 1, duration: 1000 },
});

emailWorker.on("failed", (job, erro) => {
  console.error(
    `Job ${job?.id} da fila email falhou (tentativa ${job?.attemptsMade}):`,
    erro.message,
  );
});

// Sem este listener, um erro de conexão derruba o processo.
emailWorker.on("error", (erro) => {
  console.error("Erro de conexão no worker email:", erro.message);
});
