import { Queue } from "bullmq";
import { conexaoFila, opcoesJob } from "../config/redis.js";
import { DadosJob } from "../types/fila.js";

export const emailQueue = new Queue<DadosJob>("email", {
  connection: conexaoFila,
  defaultJobOptions: opcoesJob,
});

// Sem este listener, um erro de conexão derruba o processo.
emailQueue.on("error", (erro) => {
  console.error("Erro de conexão na fila email:", erro.message);
});
