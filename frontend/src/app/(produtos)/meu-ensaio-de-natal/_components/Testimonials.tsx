import { ArrowRight } from "lucide-react";

import CtaButton from "@/components/CtaButton";
import PrintCard from "@/components/testimonials/PrintCard";
import TestimonialCard from "@/components/testimonials/TestimonialCard";
import { Marquee } from "@/components/ui/marquee";
import resultsAfter from "@public/voce-em-100-versoes/results/after.png";
import resultsBefore from "@public/voce-em-100-versoes/results/before.jpg";

const TESTIMONIALS = [
  {
    name: "Mariana S.",
    text: "Sempre quis fazer um ensaio de Natal, mas achava muito caro contratar um fotógrafo. Com os prompts, consegui criar fotos lindas em casa e fiquei encantada com o resultado!",
  },
  {
    name: "Rafael M.",
    text: "Achei que seria complicado usar IA, mas foi muito mais fácil do que imaginava. Só precisei enviar minha foto, copiar o prompt e pronto! Parecia um ensaio profissional.",
  },
  {
    name: "Fernanda C.",
    text: "Fiz meu ensaio de Natal com meu marido e amamos o resultado! As fotos ficaram super-realistas, com decoração natalina e aquele clima aconchegante de Natal.",
  },
  {
    name: "Patrícia A.",
    text: "O que mais gostei foi poder criar várias fotos sem sair de casa. Fiz versões diferentes para guardar de recordação e compartilhar com a família. Valeu muito a pena!",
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
            O mesmo método que já funciona{" "}
            <span className="from-marca to-text1 bg-linear-to-r bg-clip-text pr-2 text-transparent">
              para os clientes da LowTec.
            </span>
          </h2>

          <p className="text-text2 text-lg leading-relaxed text-balance">
            Fotos e comentários de quem já usa o Meu Ensaio de Natal, feito com
            os mesmos prompts prontos do e-book.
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
          <CtaButton href="/meu-ensaio-de-natal/checkout">
            Quero o meu resultado
            <ArrowRight className="transition-transform group-hover:translate-x-1" />
          </CtaButton>
          <p className="text-text3 text-sm">Acesso imediato após a compra.</p>
        </div>
      </div>
    </section>
  );
}
