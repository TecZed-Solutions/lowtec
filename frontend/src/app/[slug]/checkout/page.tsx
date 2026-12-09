import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Check, LockKeyhole } from "lucide-react";

import "@/app/meu-ensaio-de-natal/tema.css";
import LembrarProduto from "@/components/LembrarProduto";
import { PRODUCTS } from "@/config/product";
import { TRUST } from "@/constants/offer";
import { cn, formatarMoeda } from "@/lib/utils";
import logoSubmark from "@public/logo_submark.svg";

import FinalizarCompra from "./_components/FinalizarCompra";

export const metadata: Metadata = {
  title: "Checkout | LowTec",
  robots: { index: false, follow: false },
};

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(PRODUCTS).map((slug) => ({ slug }));
}

export default async function CheckoutPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const produto = PRODUCTS[slug];
  const temDesconto = Number(produto.discount) > 0;

  const linhas = [
    { label: "Subtotal", value: formatarMoeda(produto.valor) },
    ...(temDesconto
      ? [{ label: "Desconto", value: `− ${formatarMoeda(produto.discount)}` }]
      : []),
  ];

  return (
    <div
      className={cn(
        "bg-fundo relative isolate flex-1 overflow-hidden",
        produto.tema,
      )}
    >
      <LembrarProduto slug={slug} />

      <div
        aria-hidden="true"
        className="bg-marca/10 absolute -top-40 left-1/2 -z-10 size-120 -translate-x-1/2 rounded-full blur-[120px]"
      />

      <header className="mx-auto flex max-w-5xl items-center justify-between px-6 pt-8">
        <Link href="/" aria-label="Lowtec, página inicial" className="w-fit">
          <Image
            src={logoSubmark}
            alt=""
            width={448}
            height={337}
            priority
            className="h-12 w-auto"
          />
        </Link>

        <p className="text-text3 flex items-center gap-1.5 text-sm">
          <LockKeyhole className="text-marca size-4" aria-hidden="true" />
          Checkout seguro
        </p>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-8 lg:py-14">
        <Link
          href={produto.landing}
          className="font-ui text-text2 hover:text-marca inline-flex items-center gap-1.5 text-sm font-bold transition-colors"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Voltar
        </Link>

        <h1 className="font-display text-text1 mt-4 text-[clamp(2rem,4vw,2.75rem)] leading-none font-black tracking-tight italic">
          Finalizar{" "}
          <span className="from-marca to-text1 bg-linear-to-r bg-clip-text pr-2 text-transparent">
            compra
          </span>
        </h1>
        <p className="text-text2 mt-3">
          Confira seu pedido e siga para o pagamento com Pix ou cartão.
        </p>

        <div className="mt-8 grid gap-6 lg:mt-10 lg:grid-cols-[minmax(0,1fr)_26rem] lg:gap-8">
          <section
            aria-labelledby="checkout-pedido"
            className="bg-cartao rounded-xl p-6 ring-1 ring-white/10 sm:p-8 lg:self-start"
          >
            <h2 id="checkout-pedido" className="sr-only">
              Seu pedido
            </h2>

            <div className="flex items-center gap-5">
              {produto.capa && (
                <div className="bg-fundo2 relative w-16 shrink-0 overflow-hidden rounded-r-md shadow-[10px_16px_40px_-16px_rgba(0,0,0,0.9)] ring-1 ring-white/10 sm:w-24">
                  <Image
                    src={produto.capa}
                    alt={`Capa do e-book ${produto.name}`}
                    sizes="6rem"
                    loading="eager"
                    className="h-auto w-full"
                  />
                </div>
              )}

              <div className="min-w-0">
                <p className="font-display text-text1 text-2xl leading-tight font-black tracking-tight italic sm:text-3xl">
                  {produto.name}
                </p>
                <p className="text-text3 mt-2 text-sm">
                  E-book digital · Acesso imediato
                </p>
              </div>
            </div>

            {produto.inclusos && (
              <div className="mt-8 hidden border-t border-dashed border-white/10 pt-6 lg:block">
                <h3 className="font-ui text-text1 text-sm font-bold">
                  O que está incluso
                </h3>
                <ul className="mt-4 flex flex-col gap-3">
                  {produto.inclusos.map((item) => (
                    <li
                      key={item}
                      className="text-text2 flex items-start gap-3 text-sm"
                    >
                      <span className="bg-marca/15 text-marca ring-marca/30 mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full ring-1">
                        <Check
                          className="size-3"
                          strokeWidth={3}
                          aria-hidden="true"
                        />
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <dl className="mt-6 grid gap-3 border-t border-dashed border-white/10 pt-6 text-sm lg:mt-8">
              {linhas.map(({ label, value }) => (
                <div key={label} className="flex items-center justify-between">
                  <dt className="text-text3">{label}</dt>
                  <dd className="text-text1 font-semibold">{value}</dd>
                </div>
              ))}
              <div className="mt-2 flex items-end justify-between border-t border-dashed border-white/10 pt-4">
                <dt className="font-ui text-text1 font-bold">
                  Total
                  <span className="text-text3 block text-xs font-normal">
                    Pagamento único
                  </span>
                </dt>
                <dd className="font-display text-marca text-4xl leading-none font-black tracking-tight italic">
                  {formatarMoeda(produto.valor, produto.discount)}
                </dd>
              </div>
            </dl>
          </section>

          <section
            aria-labelledby="checkout-dados"
            className="bg-cartao ring-marca/30 rounded-xl p-6 ring-1 sm:p-8"
          >
            <h2
              id="checkout-dados"
              className="font-display text-text1 text-2xl font-black tracking-tight italic"
            >
              Seus dados
            </h2>

            <div className="mt-5">
              <FinalizarCompra produto={produto} />
            </div>

            <ul className="text-text3 mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 border-t border-dashed border-white/10 pt-5 text-xs">
              {TRUST.map(({ icon: Icon, label }) => (
                <li key={label} className="flex items-center gap-1.5">
                  <Icon className="text-marca size-3.5" aria-hidden="true" />
                  {label}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </main>
    </div>
  );
}
