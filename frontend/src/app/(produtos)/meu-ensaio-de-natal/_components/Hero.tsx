import {
  ArrowRight,
  DollarSign,
  LockKeyhole,
  MessageCircle,
  Zap,
} from "lucide-react";

import CtaButton from "@/components/CtaButton";
import Header from "@/components/Header";
import { PRODUCTS } from "@/config/product";
import { formatarMoeda } from "@/lib/utils";

import HeroPattern from "./HeroPattern";
import ProductShowcase from "./ProductShowcase";

const produto = PRODUCTS["meu-ensaio-de-natal"];
const temDesconto = Number(produto.discount) > 0;

const items = [
  {
    icon: DollarSign,
    title: "Pagamento único",
    description: "Pague uma vez e tenha acesso vitalício",
  },
  {
    icon: LockKeyhole,
    title: "Compra segura",
    description: "Pagamento protegido",
  },
  {
    icon: Zap,
    title: "Acesso imediato",
    description: "Receba após a compra",
  },
  {
    icon: MessageCircle,
    title: "Suporte direto",
    description: "Fale com a nossa equipe",
  },
];

export default function Hero() {
  return (
    <section
      id="hero"
      aria-labelledby="hero-title"
      className="bg-fundo relative isolate min-h-svh overflow-hidden"
    >
      <HeroPattern />

      <div
        aria-hidden="true"
        className="bg-marca/15 pointer-events-none absolute -top-48 -left-64 -z-10 hidden h-128 w-lg rounded-full blur-[120px] lg:block"
      />

      <div
        aria-hidden="true"
        className="bg-marca/15 pointer-events-none absolute top-1/2 right-0 -z-10 hidden h-128 w-lg translate-x-1/4 -translate-y-1/2 rounded-full blur-[120px] lg:block"
      />

      <div className="relative z-10 mx-auto flex min-h-svh max-w-7xl flex-col px-6 py-8">
        <Header produto={produto} />

        <div className="grid flex-1 items-center gap-14 py-12 lg:grid-cols-2 lg:gap-16">
          <div className="motion-safe:animate-fade-in-left flex flex-col items-center gap-7 lg:items-start">
            <h1
              id="hero-title"
              className="font-display text-text1 text-center text-[clamp(2.5rem,6.5vw,4.75rem)] leading-[0.95] font-black tracking-tight italic lg:text-left"
            >
              Ensaio de Natal <br />
              <span className="from-marca to-text1 bg-linear-to-r bg-clip-text pr-2 text-transparent">
                com as suas fotos.
              </span>
            </h1>

            <p className="text-text2 max-w-xl text-center text-lg leading-relaxed lg:text-left">
              Com prompts prontos, uma foto de cada pessoa vira um ensaio
              natalino com cara de estúdio, pronto para postar e enviar para
              quem você ama, preservando cada rosto. É só escolher, copiar e
              colar na IA.
            </p>

            <div className="motion-safe:animate-fade-in-up flex flex-col items-center gap-7 lg:items-start">
              <div className="flex w-full flex-col items-center justify-between gap-4 sm:flex-row">
                <p className="text-text3 flex flex-wrap items-baseline justify-center gap-x-2 text-sm lg:justify-start">
                  {temDesconto && (
                    <span>
                      De <s>{formatarMoeda(produto.valor)}</s> por
                    </span>
                  )}
                  <span className="font-display text-marca text-3xl leading-none font-black tracking-tight italic">
                    {formatarMoeda(produto.valor, produto.discount)}
                  </span>
                </p>

                <CtaButton href="/meu-ensaio-de-natal/checkout">
                  Quero meu ensaio
                  <ArrowRight className="transition-transform group-hover:translate-x-1" />
                </CtaButton>
              </div>

              <div className="grid w-full max-w-lg grid-cols-2 gap-3">
                {items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.title} className="flex items-center gap-3">
                      <div className="bg-marca/10 text-marca flex size-9 shrink-0 items-center justify-center rounded-full">
                        <Icon className="size-4" />
                      </div>
                      <div>
                        <p className="text-text1 text-sm font-bold">
                          {item.title}
                        </p>
                        <p className="text-text2 text-xs">{item.description}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="motion-safe:animate-fade-in-right mx-auto w-full max-w-md lg:mr-0 lg:ml-auto">
            <ProductShowcase />
          </div>
        </div>
      </div>
    </section>
  );
}
