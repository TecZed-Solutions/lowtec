import type { ConnectionOptions, DefaultJobOptions } from "bullmq";

// Sem REDIS_URL, o BullMQ conecta em redis://127.0.0.1:6379.
const url = process.env.REDIS_URL;

// A API só adiciona jobs. Com o Redis fora do ar, cada comando desiste depois
// de uma reconexão, em vez de esperar na fila offline do ioredis.
export const conexaoFila: ConnectionOptions = {
  url,
  maxRetriesPerRequest: 1,
};

// Os workers usam comandos bloqueantes: o BullMQ força
// maxRetriesPerRequest = null e reconecta sozinho quando o Redis volta.
export const conexaoWorker: ConnectionOptions = { url };

const DIA_EM_SEGUNDOS = 24 * 60 * 60;

// 8 tentativas com espera de 30 s, 1, 2, 4, 8, 16 e 32 min (cerca de 1 h).
export const opcoesJob: DefaultJobOptions = {
  attempts: 8,
  backoff: { type: "exponential", delay: 30_000 },
  removeOnComplete: { age: 3 * DIA_EM_SEGUNDOS },
  removeOnFail: { age: 30 * DIA_EM_SEGUNDOS },
};

const PRAZO_CONEXAO_MS = 10_000;

// Enquanto o Redis não responde, o BullMQ tenta reconectar para sempre. Na
// subida, o prazo transforma essa espera em erro.
export async function aguardarRedis(
  conexoes: { waitUntilReady(): Promise<void> }[],
) {
  let timer: NodeJS.Timeout | undefined;

  const prazo = new Promise<never>((_, rejeitar) => {
    timer = setTimeout(
      () =>
        rejeitar(
          new Error(
            `o Redis não respondeu em ${PRAZO_CONEXAO_MS / 1000} s (REDIS_URL).`,
          ),
        ),
      PRAZO_CONEXAO_MS,
    );
  });

  await Promise.race([
    Promise.all(conexoes.map((conexao) => conexao.waitUntilReady())),
    prazo,
  ]).finally(() => clearTimeout(timer));
}
