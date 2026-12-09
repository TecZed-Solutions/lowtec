import LembrarProduto from "@/components/LembrarProduto";

import "./tema.css";

export default function MeuEnsaioDeNatalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="tema-natal contents">
      <LembrarProduto slug="meu-ensaio-de-natal" />
      {children}
    </div>
  );
}
