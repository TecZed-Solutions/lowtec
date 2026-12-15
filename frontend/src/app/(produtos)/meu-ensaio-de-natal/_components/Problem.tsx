import { CalendarX, Camera, Hourglass, MapPin, Wallet } from "lucide-react";

import { BentoCard, BentoGrid } from "@/components/ui/bento-grid";

import AgendaLotada from "./AgendaLotada";
import Deslocamento from "./Deslocamento";
import FotoTremida from "./FotoTremida";
import NatalChegando from "./NatalChegando";
import Orcamento from "./Orcamento";

const PAINS = [
  {
    name: "Agenda lotada em dezembro",
    description:
      "Os fotógrafos fecham a agenda cedo, e os horários que sobram nunca batem com a rotina da família.",
    Icon: CalendarX,
    cta: "Sem agendamento",
    className: "lg:col-span-2",
    Visual: AgendaLotada,
  },
  {
    name: "Estúdio longe de casa",
    description:
      "Trânsito, estacionamento e todo mundo arrumado antes mesmo da primeira foto.",
    Icon: MapPin,
    cta: "Sem sair de casa",
    className: "lg:col-span-1",
    Visual: Deslocamento,
  },
  {
    name: "Mais uma conta no fim do ano",
    description:
      "Sessão, edição e fotos extras: o ensaio com fotógrafo pesa no orçamento das festas.",
    Icon: Wallet,
    cta: "Sem fotógrafo",
    className: "lg:col-span-1",
    Visual: Orcamento,
  },
  {
    name: "Criança que não para quieta",
    description:
      "Roupa combinando, sorriso na hora certa e ninguém de olho fechado. Difícil acertar tudo numa sessão só.",
    Icon: Camera,
    cta: "Sem pose forçada",
    className: "lg:col-span-1",
    Visual: FotoTremida,
  },
  {
    name: "O Natal passa sem a foto",
    description:
      "E a foto de todos juntos perto da árvore fica, mais uma vez, para o ano que vem.",
    Icon: Hourglass,
    cta: "Ainda dá tempo",
    className: "lg:col-span-1",
    Visual: NatalChegando,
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
            className="font-display text-text1 text-[clamp(2rem,4.5vw,3.25rem)] leading-none font-black tracking-tight text-balance italic"
          >
            Mais um Natal sem aquela foto em família?{" "}
            <span className="from-marca to-text1 block bg-linear-to-r bg-clip-text pr-2 text-transparent">
              Ainda dá tempo!
            </span>
          </h2>

          <p className="text-text2 text-lg leading-relaxed text-balance">
            Você queria aquela foto de todos juntos perto da árvore. Mas o
            ensaio tradicional pede fotógrafo, horário marcado e todo mundo
            arrumado fora de casa:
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
