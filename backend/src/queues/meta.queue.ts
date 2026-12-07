import { Queue } from "bullmq";
import { conexaoFila, opcoesJob } from "../config/redis.js";
import { DadosJob } from "../types/fila.js";

export const metaQueue = new Queue<DadosJob>("meta", {
  connection: conexaoFila,
  defaultJobOptions: opcoesJob,
});

// Sem este listener, um erro de conexão derruba o processo.
metaQueue.on("error", (erro) => {
  console.error("Erro de conexão na fila meta:", erro.message);
});
