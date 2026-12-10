import {
  Copy,
  MessageCircleQuestionMark,
  RefreshCcw,
  Repeat,
  Shuffle,
} from "lucide-react";

import Attempts from "@/components/problem/Attempts";
import CantRepeat from "@/components/problem/CantRepeat";
import GenericResults from "@/components/problem/GenericResults";
import { BentoCard, BentoGrid } from "@/components/ui/bento-grid";

import OneWord from "./OneWord";
import VaguePrompt from "./VaguePrompt";

const PAINS = [
  {
    name: "Você não sabe o que pedir",
    description:
      "Imagina a foto pronta, mas não consegue descrever detalhes técnicos para a IA.",
    Icon: MessageCircleQuestionMark,
    cta: "Quero acertar de primeira",
    className: "lg:col-span-2",
    Visual: VaguePrompt,
  },
  {
    name: "O resultado sai genérico",
    description:
      "A imagem fica sem personalidade, com aquela cara de foto feita por IA.",
    Icon: Copy,
    cta: "Quero um resultado único",
    className: "lg:col-span-1",
    Visual: GenericResults,
  },
  {
    name: "Dezenas de tentativas",
    description:
      "Gera, ajusta, gera de novo… e o tempo vai embora sem chegar lá.",
    Icon: RefreshCcw,
    cta: "Chega de tentativa e erro",
    className: "lg:col-span-1",
    Visual: Attempts,
  },
  {
    name: "Um detalhe muda tudo",
    description:
      "Uma palavra diferente no prompt altera completamente o resultado.",
    Icon: Shuffle,
    cta: "Quero previsibilidade",
    className: "lg:col-span-1",
    Visual: OneWord,
  },
  {
    name: "Estilo impossível de repetir",
    description: "Não consegue reproduzir o mesmo visual.",
    Icon: Repeat,
    cta: "Quero repetir o estilo",
    className: "lg:col-span-1",
    Visual: CantRepeat,
  },
] as const;

export default function Problem() {
  return (
    <section
      id="problema"
      aria-labelledby="problem-title"
      className="bg-fundo border-marca/15 relative isolate overflow-hidden border-t border-dashed"
    >
      <div className="mx-auto max-w-7xl px-6 py-20">
        <div className="mx-auto flex max-w-3xl flex-col items-center gap-4 text-center">
          <h2
            id="problem-title"
            className="font-display text-text1 text-[clamp(2rem,4.5vw,3.25rem)] leading-none font-black tracking-tight italic"
          >
            Você sabe o que quer criar.{" "}
            <span className="from-marca to-text1 block bg-linear-to-r bg-clip-text pr-2 text-transparent">
              A IA é que não entende.
            </span>
          </h2>

          <p className="text-text2 text-lg leading-relaxed text-balance">
            Sem o prompt certo, cada foto vira tentativa e erro. Se você já
            tentou, provavelmente passou por isso:
          </p>
        </div>

        <BentoGrid className="mt-12 auto-rows-96 lg:mt-16 lg:auto-rows-80">
          {PAINS.map(({ Visual, ...pain }) => (
            <BentoCard
              key={pain.name}
              href="#ebook"
              background={<Visual />}
              {...pain}
            />
          ))}
        </BentoGrid>
      </div>
    </section>
  );
}
