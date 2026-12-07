import { Worker } from "bullmq";
import { conexaoWorker } from "../../src/config/redis.js";
import { DadosJob } from "../../src/types/fila.js";
import { enviarCompraMeta } from "../jobs/meta.job.js";

export const metaWorker = new Worker<DadosJob>("meta", enviarCompraMeta, {
  connection: conexaoWorker,
});

metaWorker.on("failed", (job, erro) => {
  console.error(
    `Job ${job?.id} da fila meta falhou (tentativa ${job?.attemptsMade}):`,
    erro.message,
  );
});

// Sem este listener, um erro de conexão derruba o processo.
metaWorker.on("error", (erro) => {
  console.error("Erro de conexão no worker meta:", erro.message);
});
