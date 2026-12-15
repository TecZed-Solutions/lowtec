import type { LucideIcon } from "lucide-react";
import { Car, House, MapPin } from "lucide-react";

function Parada({ Icon, label }: { Icon: LucideIcon; label: string }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <span className="bg-fundo/60 flex size-12 items-center justify-center rounded-md ring-1 ring-white/10">
        <Icon className="text-text2 size-5" />
      </span>
      <span className="text-text3 font-mono text-xs">{label}</span>
    </div>
  );
}

export default function Deslocamento() {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-x-6 top-6 flex flex-col gap-3"
    >
      <div className="flex items-start gap-3">
        <Parada Icon={House} label="casa" />
        <div className="border-marca/30 relative mt-6 flex-1 border-t-2 border-dashed">
          <Car className="text-marca bg-cartao absolute -top-3 left-1/3 size-5 px-0.5 motion-safe:animate-pulse" />
        </div>
        <Parada Icon={MapPin} label="estúdio" />
      </div>

      <p className="text-text3 text-center font-mono text-xs">
        trânsito · estacionamento · espera
      </p>
    </div>
  );
}
