import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

const VALIDADE_DOWNLOAD_MS = 24 * 60 * 60 * 1000;
const TAMANHO_MAXIMO_CHAVE = 256;

export function hashChaveDownload(chave: string): string {
  return createHash("sha256").update(chave).digest("hex");
}

// A chave em texto puro só viaja na URL de retorno da InfinitePay; no banco
// fica apenas o hash, para que um vazamento dos metadados não libere downloads.
export function gerarChaveDownload() {
  const chave = randomBytes(32).toString("base64url");

  return {
    chave,
    keyHash: hashChaveDownload(chave),
    expiresAt: new Date(Date.now() + VALIDADE_DOWNLOAD_MS).toISOString(),
  };
}

function objeto(valor: unknown): Record<string, unknown> {
  return valor && typeof valor === "object" && !Array.isArray(valor)
    ? (valor as Record<string, unknown>)
    : {};
}

// Confere a chave recebida contra `metadata.download` do pagamento: precisa
// estar dentro da validade e ter o mesmo SHA-256 guardado na criação.
export function chaveDownloadValida(metadata: unknown, chave: string): boolean {
  const { keyHash, expiresAt } = objeto(objeto(metadata).download);

  if (typeof keyHash !== "string" || typeof expiresAt !== "string") {
    return false;
  }

  if (!chave || chave.length > TAMANHO_MAXIMO_CHAVE) {
    return false;
  }

  const expiraEm = Date.parse(expiresAt);

  if (!Number.isFinite(expiraEm) || expiraEm <= Date.now()) {
    return false;
  }

  const esperado = Buffer.from(keyHash, "hex");
  const recebido = createHash("sha256").update(chave).digest();

  return (
    esperado.length === recebido.length && timingSafeEqual(esperado, recebido)
  );
}
