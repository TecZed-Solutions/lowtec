import type { Metadata } from "next";

import AuthPageShell from "@/components/auth/AuthPageShell";

import CompraFinalizada from "./_components/CompraFinalizada";

export const metadata: Metadata = {
  title: "Compra finalizada | LowTec",
  robots: { index: false, follow: false },
};

const FORMATO_PAGAMENTO =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const FORMATO_CHAVE = /^[\w-]{32,128}$/;

function parametro(valor: unknown, formato: RegExp) {
  return typeof valor === "string" && formato.test(valor) ? valor : null;
}

function comprovanteSeguro(receiptUrl: unknown) {
  if (typeof receiptUrl !== "string") return null;

  try {
    const url = new URL(receiptUrl);
    const dominioInfinitePay =
      url.hostname === "infinitepay.io" ||
      url.hostname.endsWith(".infinitepay.io");
    return url.protocol === "https:" && dominioInfinitePay ? url.href : null;
  } catch {
    return null;
  }
}

// Página de retorno da InfinitePay (INFINITEPAY_REDIRECT_URL), igual para todos
// os produtos: o que foi comprado vem da API, pelo pagamento.
export default async function CompraFinalizadaPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { pagamento, chave, receipt_url } = await searchParams;

  return (
    <AuthPageShell>
      <CompraFinalizada
        pagamentoId={parametro(pagamento, FORMATO_PAGAMENTO)}
        chave={parametro(chave, FORMATO_CHAVE)}
        comprovante={comprovanteSeguro(receipt_url)}
      />
    </AuthPageShell>
  );
}
