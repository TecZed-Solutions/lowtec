import "dotenv/config";
import { aguardarRedis } from "../src/config/redis.js";
import { emailWorker } from "./workers/email.worker.js";
import { metaWorker } from "./workers/meta.worker.js";

const workers = [emailWorker, metaWorker];

await aguardarRedis(workers).catch((erro: Error) => {
  console.error(`✖ Workers não iniciados: ${erro.message}`);
  process.exit(1);
});

console.log("⚙ Workers online: email, meta");

// close() espera os jobs em andamento terminarem antes de desligar.
async function encerrar() {
  await Promise.all(workers.map((worker) => worker.close()));
  process.exit(0);
}

process.on("SIGINT", encerrar);
process.on("SIGTERM", encerrar);
