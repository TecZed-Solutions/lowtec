import "./tema.css";

export default function MeuEnsaioDeNatalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="tema-natal contents">{children}</div>;
}
