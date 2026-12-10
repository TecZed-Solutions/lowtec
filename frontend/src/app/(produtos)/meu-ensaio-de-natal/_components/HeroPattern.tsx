const flocos = Array.from({ length: 40 }, (_, index) => ({
  x: (index * 37 + 11) % 100,
  tamanho: 2 + (index % 3),
  duracao: 12 + ((index * 7) % 11),
  atraso: -((index * 13) % 23),
  opacidade: 0.2 + (index % 4) * 0.12,
}));

export default function HeroPattern() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden motion-reduce:hidden"
    >
      {flocos.map((floco, index) => (
        <span
          key={index}
          className="absolute inset-y-0"
          style={{
            left: `${floco.x}%`,
            animation: `neve ${floco.duracao}s linear ${floco.atraso}s infinite`,
          }}
        >
          <span
            className="bg-text1 block rounded-full"
            style={{
              width: floco.tamanho,
              height: floco.tamanho,
              opacity: floco.opacidade,
            }}
          />
        </span>
      ))}
    </div>
  );
}
