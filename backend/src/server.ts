import "dotenv/config";
import app from "./app.js";
import { aguardarRedis } from "./config/redis.js";
import { emailQueue } from "./queues/email.queue.js";
import { metaQueue } from "./queues/meta.queue.js";

const PORT = process.env.PORT || 3000;

const server = app;

const queues = [emailQueue, metaQueue];

await aguardarRedis(queues).catch((erro: Error) => {
  console.error(`✖ API não iniciada: ${erro.message}`);
  process.exit(1);
});

server.listen(PORT, () => {
  console.log(`✈ API está online na porta ${PORT}`);
});
