import { ArrowRight } from "lucide-react";

import CtaButton from "@/components/CtaButton";
import PrintCard from "@/components/testimonials/PrintCard";
import TestimonialCard from "@/components/testimonials/TestimonialCard";
import { Marquee } from "@/components/ui/marquee";
import resultsAfter from "@public/voce-em-100-versoes/results/after.png";
import resultsBefore from "@public/voce-em-100-versoes/results/before.jpg";

const TESTIMONIALS = [
  {
    name: "Camila R.",
    text: "Nunca tinha usado IA pra foto. Colei o prompt com uma selfie e em dois minutos tinha uma foto nova pro LinkedIn. Ficou muito mais parecida comigo do que eu esperava.",
  },
  {
    name: "Lucas A.",
    text: "Os prompts são em inglês, mas não precisei entender nada: é só copiar e colar. Já fiz umas 15 versões, e a do dragão virou minha foto de perfil.",
  },
  {
    name: "Juliana S.",
    text: "Com uma foto só fiz as de viagem e as de lifestyle pro meu Instagram. Gostei que cada prompt já vem no formato certo, do feed aos stories.",
  },
  {
    name: "Diego F.",
    text: "Em um ou outro o rosto não saiu perfeito de primeira, mas foi só gerar de novo. A de terror em preto e branco ficou de cinema.",
  },
] as const;

const BEFORE_AFTER = [
  {
    src: resultsBefore,
    alt: "Foto original: selfie simples, de frente, tirada em casa",
    badge: "Antes",
    highlight: false,
  },
  {
    src: resultsAfter,
    alt: "Resultado: a mesma pessoa como sobrevivente em uma cena de terror em preto e branco, diante de uma janela de vidro fosco marcada por mãos",
    badge: "Depois",
    highlight: true,
  },
] as const;

const PRINT_TILT = ["-rotate-3 lg:translate-y-6", "rotate-3 -ml-6"] as const;

export default function Testimonials() {
  return (
    <section
      id="depoimentos"
      aria-labelledby="testimonials-title"
      className="bg-fundo border-marca/15 relative isolate overflow-hidden border-t border-dashed"
    >
      <div className="mx-auto max-w-7xl px-6 py-20">
        <div className="mx-auto flex max-w-3xl flex-col items-center gap-4 text-center">
          <h2
            id="testimonials-title"
            className="font-display text-text1 text-[clamp(2rem,4.5vw,3.25rem)] leading-none font-black tracking-tight text-balance italic"
          >
            Resultados reais de{" "}
            <span className="from-marca to-text1 bg-linear-to-r bg-clip-text pr-2 text-transparent">
              quem já comprou.
            </span>
          </h2>

          <p className="text-text2 text-lg leading-relaxed text-balance">
            Fotos e comentários enviados por clientes que já estão usando os
            prompts do e-book.
          </p>
        </div>

        <div className="mt-12 grid items-center gap-12 lg:mt-16 lg:grid-cols-[minmax(0,28rem)_minmax(0,1fr)] lg:gap-16">
          <div className="relative isolate mx-auto flex w-full max-w-md justify-center lg:pb-6">
            <div
              aria-hidden="true"
              className="bg-marca/15 pointer-events-none absolute inset-10 -z-10 rounded-full blur-[90px]"
            />

            {BEFORE_AFTER.map((image, index) => (
              <PrintCard
                key={image.badge}
                image={image}
                className={`w-1/2 max-w-56 ${PRINT_TILT[index]}`}
              />
            ))}
          </div>

          <div className="min-w-0">
            <div
              aria-hidden="true"
              className="-mx-6 flex flex-col mask-[linear-gradient(to_right,transparent,#000_10%,#000_90%,transparent)] sm:mx-0"
            >
              <Marquee pauseOnHover className="[--duration:45s]">
                {TESTIMONIALS.map((testimonial) => (
                  <TestimonialCard
                    key={testimonial.name}
                    className="w-72 sm:w-80"
                    {...testimonial}
                  />
                ))}
              </Marquee>
              <Marquee pauseOnHover reverse className="[--duration:45s]">
                {[...TESTIMONIALS].reverse().map((testimonial) => (
                  <TestimonialCard
                    key={testimonial.name}
                    className="w-72 sm:w-80"
                    {...testimonial}
                  />
                ))}
              </Marquee>
            </div>

            <ul className="sr-only">
              {TESTIMONIALS.map(({ name, text }) => (
                <li key={name}>
                  {name}: {text}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center gap-3 lg:mt-16">
          <CtaButton href="/voce-em-100-versoes/checkout">
            Quero o meu resultado
            <ArrowRight className="transition-transform group-hover:translate-x-1" />
          </CtaButton>
          <p className="text-text3 text-sm">Acesso imediato após a compra.</p>
        </div>
      </div>
    </section>
  );
}
