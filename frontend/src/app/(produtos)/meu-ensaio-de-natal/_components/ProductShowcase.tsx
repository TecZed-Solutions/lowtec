"use client";

import Image from "next/image";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Pause, Play } from "lucide-react";
import Autoplay from "embla-carousel-autoplay";

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel";
import proof1 from "@public/meu-ensaio-de-natal/prompt-showcase/proof_1.png";
import proof2 from "@public/meu-ensaio-de-natal/prompt-showcase/proof_2.png";
import proof3 from "@public/meu-ensaio-de-natal/prompt-showcase/proof_3.png";
import proof4 from "@public/meu-ensaio-de-natal/prompt-showcase/proof_4.png";

const CATEGORIES = [
  {
    id: "individual",
    label: "Individual",
    image: proof1,
    position: "object-[center_15%]",
    prompt:
      "De gorro de Papai Noel e vestido vermelho, a pessoa ri enquanto cobre um dos olhos com uma bola brilhante, e a árvore ao fundo se desfaz em luzes douradas.",
  },
  {
    id: "casal",
    label: "Casal",
    image: proof2,
    position: "object-[center_30%]",
    prompt:
      "Com tiara de chifres de rena, uma pessoa forma um coração com bengalinhas doces enquanto a outra a abraça por trás, de rosto colado ao dela.",
  },
  {
    id: "familia",
    label: "Família",
    image: proof3,
    position: "object-center",
    prompt:
      "Reúna a família com pijamas vermelhos estampados com Papai Noel e renas, sentada no tapete diante da árvore iluminada.",
  },
  {
    id: "infantil",
    label: "Infantil",
    image: proof4,
    position: "object-center",
    prompt:
      "Coloque a criança montada num urso polar de pelúcia com cachecol de tricô, diante de uma lareira branca decorada com laços xadrez.",
  },
] as const;

const MENOS_MOVIMENTO = "(prefers-reduced-motion: reduce)";

function assinarMovimento(aviso: () => void) {
  const media = window.matchMedia(MENOS_MOVIMENTO);
  media.addEventListener("change", aviso);
  return () => media.removeEventListener("change", aviso);
}

export default function ProductShowcase() {
  const [api, setApi] = useState<CarouselApi>();
  const [activeIndex, setActiveIndex] = useState(0);
  const [escolha, setEscolha] = useState<boolean | null>(null);
  const menosMovimento = useSyncExternalStore(
    assinarMovimento,
    () => window.matchMedia(MENOS_MOVIMENTO).matches,
    () => false,
  );

  const [autoplay] = useState(() =>
    Autoplay({ delay: 5000, stopOnInteraction: false }),
  );

  const active = CATEGORIES[activeIndex];
  const playing = escolha ?? !menosMovimento;

  useEffect(() => {
    if (!api) return;

    const onSelect = () => setActiveIndex(api.selectedScrollSnap());

    api.on("select", onSelect);
    return () => {
      api.off("select", onSelect);
    };
  }, [api]);

  useEffect(() => {
    if (!api) return;

    if (playing) autoplay.play();
    else autoplay.stop();
  }, [api, autoplay, playing]);

  const togglePlay = () => setEscolha(!playing);

  return (
    <div className="relative isolate drop-shadow-[0_30px_60px_color-mix(in_oklab,var(--marca)_14%,transparent)]">
      <div
        aria-hidden="true"
        className="border-marca/40 absolute inset-0 -z-10 translate-x-3 translate-y-3 rounded-lg border border-dashed"
      />

      <div className="bg-cartao overflow-hidden rounded-lg ring-1 ring-white/10">
        <Carousel
          setApi={setApi}
          plugins={[autoplay]}
          opts={{ loop: true }}
          className="w-full"
        >
          <CarouselContent>
            {CATEGORIES.map((category, index) => (
              <CarouselItem key={category.id}>
                <div className="bg-fundo2 relative h-80 sm:h-96">
                  <Image
                    src={category.image}
                    alt={category.label}
                    fill
                    fetchPriority={index === 0 ? "auto" : "low"}
                    sizes="(min-width: 31rem) 28rem, calc(100vw - 3rem)"
                    className={`object-cover ${category.position}`}
                  />
                  <div
                    aria-hidden="true"
                    className="from-cartao/80 absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t to-transparent"
                  />
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>

          <CarouselPrevious className="bg-fundo/70 text-text1 hover:bg-fundo/90 left-4 border-white/10 backdrop-blur-sm" />
          <CarouselNext className="bg-fundo/70 text-text1 hover:bg-fundo/90 right-4 border-white/10 backdrop-blur-sm" />
        </Carousel>

        <div className="border-t border-dashed border-white/15 p-6">
          <h2 className="sr-only">Exemplos de prompts do e-book</h2>

          <div className="flex items-start justify-between gap-3">
            <div
              role="tablist"
              aria-label="Tema do prompt"
              className="flex flex-wrap gap-2"
            >
              {CATEGORIES.map((category, index) => {
                const isActive = index === activeIndex;

                return (
                  <button
                    key={category.id}
                    id={`tab-${category.id}`}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-controls="prompt-panel"
                    tabIndex={isActive ? 0 : -1}
                    onClick={() => api?.scrollTo(index)}
                    className={`font-ui focus-visible:outline-marca relative overflow-hidden rounded-sm px-3 py-1.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ${
                      isActive
                        ? "bg-marca text-fundo"
                        : "text-text2 hover:text-text1 bg-white/5"
                    }`}
                  >
                    {category.label}

                    {isActive && playing && (
                      <span
                        key={`${active.id}-${playing}`}
                        aria-hidden="true"
                        className="bg-fundo/40 absolute inset-x-0 bottom-0 h-0.5 origin-left animate-[progress_5s_linear_forwards]"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={togglePlay}
              aria-label={
                playing
                  ? "Pausar rotação automática"
                  : "Retomar rotação automática"
              }
              className="text-text2 hover:text-text1 focus-visible:outline-marca shrink-0 rounded-sm p-2 transition-colors focus-visible:outline-2"
            >
              {playing ? <Pause size={16} /> : <Play size={16} />}
            </button>
          </div>

          <div
            id="prompt-panel"
            role="tabpanel"
            aria-labelledby={`tab-${active.id}`}
            key={active.id}
            className="mt-5 motion-safe:animate-[prompt-in_.3s_ease-out]"
          >
            <div className="border-marca text-text1 min-h-24 border-l-2 pl-4 text-[0.95rem] leading-relaxed">
              {active.prompt}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
