const ITENS = ["Sessão e edição", "Fotos extras"] as const;

export default function Orcamento() {
  return (
    <div
      aria-hidden="true"
      className="bg-fundo/60 absolute inset-x-6 top-6 rounded-md p-3 font-mono text-xs ring-1 ring-white/10"
    >
      {ITENS.map((item) => (
        <p
          key={item}
          className="text-text3 flex items-center justify-between py-1"
        >
          {item}
          <span className="h-2 w-12 rounded-full bg-white/10" />
        </p>
      ))}

      <p className="text-text1 mt-1 flex items-center justify-between border-t border-dashed border-white/15 pt-2">
        Total
        <span className="bg-marca/60 h-2 w-16 rounded-full" />
      </p>
    </div>
  );
}
