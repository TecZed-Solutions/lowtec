import Link from "next/link";
import { ArrowDown } from "lucide-react";

import CtaButton from "@/components/CtaButton";
import EbookCover from "@/components/EbookCover";
import Header from "@/components/Header";
import { PRODUCTS } from "@/config/product";
import { cn } from "@/lib/utils";

const produtos = Object.entries(PRODUCTS);

export default function Hero() {
  return (
    <section
      id="hero"
      aria-labelledby="hero-title"
      className="bg-fundo relative isolate min-h-svh overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="text-marca/30 pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_1px_1px,currentColor_0.7px,transparent_1.7px)] mask-[radial-gradient(ellipse_at_center,#000_20%,transparent_75%)] bg-size-[24px_24px]"
      />

      <div
        aria-hidden="true"
        className="bg-marca/15 pointer-events-none absolute -top-48 -left-64 -z-10 hidden h-128 w-lg rounded-full blur-[120px] lg:block"
      />

      <div
        aria-hidden="true"
        className="bg-marca/15 pointer-events-none absolute top-1/2 right-0 -z-10 hidden h-128 w-lg translate-x-1/4 -translate-y-1/2 rounded-full blur-[120px] lg:block"
      />

      <div className="relative z-10 mx-auto flex min-h-svh max-w-7xl flex-col px-6 py-8">
        <Header />

        <div className="grid flex-1 items-center gap-16 py-12 lg:grid-cols-2">
          <div className="motion-safe:animate-fade-in-left flex flex-col items-center gap-7 text-center lg:items-start lg:text-left">
            <h1
              id="hero-title"
              className="font-display text-text1 text-[clamp(2.5rem,6.5vw,4.75rem)] leading-[0.95] font-black tracking-tight italic"
            >
              Sua foto, <br />
              <span className="from-marca to-text1 bg-linear-to-r bg-clip-text pr-2 text-transparent">
                do seu jeito.
              </span>
            </h1>

            <p className="text-text2 max-w-xl text-lg leading-relaxed">
              Os e-books da LowTec reúnem prompts prontos para criar fotos
              realistas com IA a partir de uma única foto sua. Escolha o tema,
              copie e cole.
            </p>

            <CtaButton href="#catalogo">
              Ver os e-books
              <ArrowDown className="transition-transform group-hover:translate-y-0.5" />
            </CtaButton>
          </div>

          <ul className="motion-safe:animate-fade-in-right -my-10 flex scale-75 items-center justify-center pb-8 sm:my-0 sm:scale-100">
            {produtos.map(([slug, produto], index) => (
              <li
                key={slug}
                data-tema={produto.tema}
                className={cn(
                  index > 0 && "-ml-22 sm:-ml-4",
                  index % 2 === 1 && "translate-y-8",
                )}
              >
                <Link
                  href={produto.landing}
                  aria-label={`Conhecer o e-book ${produto.name}`}
                  className="block rounded-md"
                >
                  <EbookCover titulo={produto.name} capa={produto.capa} />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
