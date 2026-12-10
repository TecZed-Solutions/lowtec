import type { Metadata } from "next";

import Footer from "@/components/Footer";
import { ScrollProgress } from "@/components/ui/scroll-progress";
import { siteName } from "@/config/site";

import Faq from "./_components/Faq";
import Hero from "./_components/Hero";
import Offer from "./_components/Offer";
import Problem from "./_components/Problem";
import Proof from "./_components/Proof";
import Solution from "./_components/Solution";
import Testimonials from "./_components/Testimonials";

const titulo = "Você em 100 versões";

const descricao =
  "100 prompts prontos para transformar a sua foto em retrato profissional, viagem, ensaio de luxo ou cena de filme. É só copiar e colar no ChatGPT ou Gemini.";

export const metadata: Metadata = {
  title: `${titulo} | ${siteName}`,
  description: descricao,
  alternates: { canonical: "/voce-em-100-versoes" },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName,
    url: "/voce-em-100-versoes",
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
  { name: "Início", href: "#hero" },
  { name: "Resultados", href: "#proof" },
  { name: "O e-book", href: "#ebook" },
  { name: "Depoimentos", href: "#depoimentos" },
  { name: "Dúvidas", href: "#faq" },
  { name: "Comprar", href: "/voce-em-100-versoes/checkout" },
] as const;

export default function VoceEm100Versoes() {
  return (
    <>
      <ScrollProgress className="bg-marca" />
      <main>
        <Hero />
        <Proof />
        <Problem />
        <Solution />
        <Testimonials />
        <Faq />
        <Offer />
      </main>
      <Footer links={LINKS} />
    </>
  );
}
