import { UserRound } from "lucide-react";

const CANTOS = [
  "top-2 left-2 border-t-2 border-l-2",
  "top-2 right-2 border-t-2 border-r-2",
  "bottom-2 left-2 border-b-2 border-l-2",
  "bottom-2 right-2 border-r-2 border-b-2",
] as const;

export default function FotoTremida() {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-x-6 top-6 flex items-center justify-center gap-4"
    >
      <div className="bg-fundo/60 relative flex h-24 w-32 items-center justify-center rounded-md ring-1 ring-white/10">
        {CANTOS.map((canto) => (
          <span
            key={canto}
            className={`border-marca/60 absolute size-3 ${canto}`}
          />
        ))}
        <UserRound className="text-text3 absolute size-10 translate-x-1.5 opacity-40" />
        <UserRound className="text-text2 size-10 -translate-x-1" />
      </div>

      <p className="text-text3 flex flex-col gap-1 font-mono text-xs">
        <span>olho fechado ✕</span>
        <span>foto tremida ✕</span>
        <span className="text-marca">de novo…</span>
      </p>
    </div>
  );
}
