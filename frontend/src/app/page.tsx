import type { Metadata } from "next";

import Footer from "@/components/Footer";
import { PRODUCTS } from "@/config/product";
import { siteName } from "@/config/site";

import Catalogo from "./_components/Catalogo";
import Hero from "./_components/Hero";

const titulo = "Prompts prontos para transformar a sua foto com IA";

const descricao =
  "E-books com prompts prontos para criar fotos realistas com IA a partir de uma única foto sua. É só copiar e colar no ChatGPT ou Gemini.";

export const metadata: Metadata = {
  title: `${siteName} | ${titulo}`,
  description: descricao,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName,
    title: titulo,
    description: descricao,
  },
  twitter: {
    card: "summary_large_image",
    title: titulo,
    description: descricao,
  },
};

const LINKS = [
  { name: "Início", href: "/" },
  { name: "Catálogo", href: "#catalogo" },
  ...Object.values(PRODUCTS).map((produto) => ({
    name: produto.name,
    href: produto.landing,
  })),
];

export default function Home() {
  return (
    <>
      <main>
        <Hero />
        <Catalogo />
      </main>
      <Footer
        links={LINKS}
        descricao="E-books com prompts prontos para criar fotos realistas com IA a partir de uma única foto sua."
      />
    </>
  );
}
