import LembrarProduto from "@/components/LembrarProduto";

export default function VoceEm100VersoesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <LembrarProduto slug="voce-em-100-versoes" />
      {children}
    </>
  );
}
