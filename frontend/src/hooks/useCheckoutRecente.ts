import { useSyncExternalStore } from "react";

import { PRODUCTS } from "@/config/product";
import { produtoLembrado } from "@/lib/produto-recente";

const PAGINA_INICIAL = "/";

function checkoutLembrado() {
  const slug = produtoLembrado();
  return slug && Object.hasOwn(PRODUCTS, slug)
    ? `/${slug}/checkout`
    : PAGINA_INICIAL;
}

// O produto salvo só muda em outra página: não há o que observar aqui.
const semAssinatura = () => () => {};

// Checkout do último produto visto neste navegador. Sem produto salvo (ou com
// um slug que não existe mais) e no servidor, devolve a página inicial.
export function useCheckoutRecente(): string {
  return useSyncExternalStore(
    semAssinatura,
    checkoutLembrado,
    () => PAGINA_INICIAL,
  );
}
