import Link from "next/link";
import { ArrowRight, ShoppingCart } from "lucide-react";

import CtaButton from "@/components/CtaButton";
import EbookCover from "@/components/EbookCover";
import { PRODUCTS } from "@/config/product";
import { formatarMoeda } from "@/lib/utils";

const produtos = Object.entries(PRODUCTS);

export default function Catalogo() {
  return (
    <section
      id="catalogo"
      aria-labelledby="catalogo-title"
      className="bg-fundo border-marca/15 relative isolate overflow-hidden border-t border-dashed"
    >
      <div className="mx-auto max-w-7xl px-6 py-20">
        <div className="mx-auto flex max-w-2xl flex-col items-center gap-4 text-center">
          <h2
            id="catalogo-title"
            className="font-display text-text1 text-[clamp(2rem,4.5vw,3.25rem)] leading-none font-black tracking-tight italic"
          >
            Escolha o tema{" "}
            <span className="from-marca to-text1 block bg-linear-to-r bg-clip-text pr-2 text-transparent">
              da sua próxima foto.
            </span>
          </h2>

          <p className="text-text2 text-lg leading-relaxed text-balance">
            Pague uma vez e receba o e-book na hora, direto na sua Área do
            Usuário.
          </p>
        </div>

        <ul className="mx-auto mt-12 grid max-w-5xl gap-6 md:grid-cols-2 lg:mt-16">
          {produtos.map(([slug, produto]) => {
            const temDesconto = Number(produto.discount) > 0;

            return (
              <li
                key={slug}
                className="bg-cartao flex flex-col overflow-hidden rounded-xl ring-1 ring-white/10"
              >
                <div
                  data-tema={produto.tema}
                  className="bg-fundo2 relative isolate flex items-center justify-center overflow-hidden px-6 pt-12 pb-16"
                >
                  <div
                    aria-hidden="true"
                    className="bg-marca/25 absolute top-1/2 left-1/2 -z-10 size-56 -translate-1/2 rounded-full blur-[80px]"
                  />
                  <EbookCover titulo={produto.name} capa={produto.capa} />
                </div>

                <div className="flex flex-1 flex-col gap-6 p-6 sm:p-8">
                  <div>
                    <h3 className="font-display text-text1 text-3xl leading-none font-black tracking-tight italic">
                      {produto.name}
                    </h3>
                    <p className="text-text2 mt-3 leading-relaxed">
                      {produto.descricao}
                    </p>
                  </div>

                  <div className="mt-auto flex flex-wrap items-center justify-between gap-4 border-t border-dashed border-white/10 pt-6">
                    <p className="text-text3 flex flex-col gap-1 text-sm">
                      {temDesconto && (
                        <span>
                          De <s>{formatarMoeda(produto.valor)}</s> por
                        </span>
                      )}
                      <span className="font-display text-marca text-3xl leading-none font-black tracking-tight italic">
                        {formatarMoeda(produto.valor, produto.discount)}
                      </span>
                    </p>

                    <div className="flex flex-col items-center gap-3">
                      <CtaButton href={`/${slug}/checkout`}>
                        <ShoppingCart aria-hidden="true" />
                        Comprar agora
                        <span className="sr-only">o e-book {produto.name}</span>
                      </CtaButton>

                      <Link
                        href={produto.landing}
                        className="group font-ui text-text2 hover:text-marca inline-flex items-center gap-1.5 text-sm font-bold transition-colors"
                      >
                        Conhecer
                        <span className="sr-only">o e-book {produto.name}</span>
                        <ArrowRight
                          className="size-4 transition-transform group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </Link>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
