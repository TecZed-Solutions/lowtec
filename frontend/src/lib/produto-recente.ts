// Último produto que a pessoa viu neste navegador (landing ou checkout). Quem
// se cadastra e confirma o e-mail depois volta para o checkout desse produto.
const CHAVE_PRODUTO = "lowtec:produto";

export function lembrarProduto(slug: string) {
  try {
    localStorage.setItem(CHAVE_PRODUTO, slug);
  } catch {}
}

export function produtoLembrado(): string | null {
  try {
    return localStorage.getItem(CHAVE_PRODUTO);
  } catch {
    return null;
  }
}
