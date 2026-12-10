import { ArrowRight, MoveHorizontal } from "lucide-react";

import Comparison from "@/components/Comparison";
import CtaButton from "@/components/CtaButton";
import {
  AnimatedSpan,
  Terminal,
  TypingAnimation,
} from "@/components/ui/terminal";
import proofAfter from "@public/voce-em-100-versoes/proof/after.png";
import proofBefore from "@public/voce-em-100-versoes/proof/before.png";

const EXAMPLE = {
  before: proofBefore,
  after: proofAfter,
  fileName: "foto-original.png",
  prompt:
    "Retrato de inverno em formato horizontal, com a pessoa sentada numa pedra coberta de neve, no alto da montanha, ao lado de uma prancha de snowboard fincada na neve. Ela veste roupa de esqui toda preta e óculos escuros esportivos, com uma postura tranquila. À direita, pinheiros cobertos de gelo descem pelas encostas, sob um céu azul intenso e sem nuvens.",
} as const;

const ESCALA_COVER_MOBILE =
  ((5 / 4) * EXAMPLE.after.width) / EXAMPLE.after.height;

const COMPARISON_SIZES = [
  "(min-width: 80rem) 77rem",
  "(min-width: 40rem) calc(100vw - 3rem)",
  `calc((100vw - 3rem) * ${ESCALA_COVER_MOBILE.toFixed(2)})`,
].join(", ");

export default function Proof() {
  return (
    <section
      id="proof"
      aria-labelledby="results-title"
      className="bg-fundo border-marca/15 relative isolate overflow-hidden border-t border-dashed"
    >
      <div
        aria-hidden="true"
        className="text-marca/30 pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_1px_1px,currentColor_0.7px,transparent_1.7px)] bg-size-[24px_24px] mask-[radial-gradient(ellipse_at_center,#000_30%,transparent_80%)]"
      />

      <div className="mx-auto max-w-7xl px-6 py-20">
        <div className="mx-auto flex max-w-2xl flex-col items-center gap-4 text-center">
          <h2
            id="results-title"
            className="font-display text-text1 text-[clamp(2rem,4.5vw,3.25rem)] leading-none font-black tracking-tight italic"
          >
            A mesma foto, agora com{" "}
            <span className="from-marca to-text1 bg-linear-to-r bg-clip-text pr-2 text-transparent">
              cara de estúdio.
            </span>
          </h2>

          <p className="text-text2 text-lg leading-relaxed text-balance">
            Compare a foto original com o resultado e veja o prompt exato que
            fez a diferença.
          </p>
        </div>

        <div className="relative isolate mt-12 lg:mt-16">
          <div
            aria-hidden="true"
            className="bg-marca/15 pointer-events-none absolute inset-x-12 inset-y-8 -z-20 rounded-full blur-[100px]"
          />

          <figure>
            <div className="relative">
              {/* Moldura deslocada para dar profundidade */}
              <div
                aria-hidden="true"
                className="border-marca/40 absolute inset-0 -z-10 -translate-x-3 -translate-y-3 rounded-lg border border-dashed"
              />

              <div className="relative aspect-4/5 overflow-hidden rounded-lg ring-1 ring-white/10 sm:aspect-video">
                <Comparison
                  imageOne={EXAMPLE.before}
                  imageTwo={EXAMPLE.after}
                  sizes={COMPARISON_SIZES}
                />
              </div>
            </div>

            <figcaption className="text-text3 mt-4 flex items-center justify-center gap-2 text-sm lg:justify-start">
              <MoveHorizontal
                className="text-marca size-4"
                aria-hidden="true"
              />
              Passe o mouse ou arraste para comparar
            </figcaption>
          </figure>

          {/* No desktop o terminal sobrepõe o canto inferior direito da imagem */}
          <div
            className="relative z-20 mx-auto mt-8 w-full max-w-xl select-none lg:absolute lg:-right-24 lg:-bottom-24 lg:mt-0 lg:w-md xl:w-lg"
            role="group"
            aria-label="Prompt usado para gerar a imagem"
          >
            <Terminal className="bg-cartao border-marca/25 max-h-none max-w-none">
              <TypingAnimation duration={25} className="text-text2 min-h-lh">
                {`$ anexar ${EXAMPLE.fileName}`}
              </TypingAnimation>

              <AnimatedSpan className="text-marca">
                ✔ Foto anexada.
              </AnimatedSpan>

              {/* Cópia invisível reserva a altura final e evita salto durante a digitação */}
              <div className="grid">
                <span
                  aria-hidden="true"
                  className="invisible col-start-1 row-start-1 text-sm tracking-tight whitespace-pre-wrap"
                >
                  {EXAMPLE.prompt}
                </span>
                <TypingAnimation
                  duration={18}
                  className="text-text1 col-start-1 row-start-1 whitespace-pre-wrap"
                >
                  {EXAMPLE.prompt}
                </TypingAnimation>
              </div>

              <AnimatedSpan className="text-marca">
                ✔ Capa de estúdio gerada.
              </AnimatedSpan>
            </Terminal>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center gap-3 lg:mt-28">
          <CtaButton href="/voce-em-100-versoes/checkout">
            Quero esse resultado
            <ArrowRight className="transition-transform group-hover:translate-x-1" />
          </CtaButton>
          <p className="text-text3 text-sm">
            Acesso imediato ao e-book após a compra.
          </p>
        </div>
      </div>
    </section>
  );
}
