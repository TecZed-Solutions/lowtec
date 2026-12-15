const DIAS = [
  { dia: 24, destaque: false },
  { dia: 25, destaque: true },
] as const;

export default function NatalChegando() {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-x-6 top-6 flex items-center justify-center gap-3"
    >
      {DIAS.map(({ dia, destaque }) => (
        <div
          key={dia}
          className={`flex w-16 flex-col items-center overflow-hidden rounded-md ring-1 ${
            destaque ? "bg-marca/10 ring-marca/50" : "bg-fundo/60 ring-white/10"
          }`}
        >
          <span
            className={`font-ui w-full py-0.5 text-center text-[0.625rem] font-bold uppercase ${
              destaque ? "bg-marca text-fundo" : "text-text3 bg-white/10"
            }`}
          >
            dez
          </span>
          <span
            className={`font-display py-2 text-3xl font-black italic ${
              destaque ? "text-text1" : "text-text3"
            }`}
          >
            {dia}
          </span>
        </div>
      ))}

      <p className="text-text3 flex flex-col gap-1 font-mono text-xs">
        <span>foto da família</span>
        <span className="text-marca">pendente</span>
      </p>
    </div>
  );
}
