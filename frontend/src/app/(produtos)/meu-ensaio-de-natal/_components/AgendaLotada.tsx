import { X } from "lucide-react";

const DIAS = [16, 17, 18, 19, 20, 21, 22] as const;

export default function AgendaLotada() {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-x-6 top-6 flex flex-col gap-3"
    >
      <p className="flex items-center justify-between font-mono text-xs">
        <span className="text-text2">Dezembro</span>
        <span className="text-marca">nenhum horário livre</span>
      </p>

      <ul className="grid grid-cols-7 gap-2">
        {DIAS.map((dia) => (
          <li
            key={dia}
            className="bg-fundo/60 flex flex-col items-center gap-1 rounded-md py-2 ring-1 ring-white/10"
          >
            <span className="text-text3 font-mono text-sm line-through">
              {dia}
            </span>
            <X className="text-marca size-3" />
          </li>
        ))}
      </ul>
    </div>
  );
}
