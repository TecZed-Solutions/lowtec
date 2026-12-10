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

const titulo = "Meu Ensaio de Natal";

const descricao =
  "Prompts prontos para transformar uma foto sua em um ensaio de Natal com cara de estúdio, preservando o seu rosto.";

export const metadata: Metadata = {
  title: `${titulo} | ${siteName}`,
  description: descricao,
  alternates: { canonical: "/meu-ensaio-de-natal" },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName,
    url: "/meu-ensaio-de-natal",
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
  { name: "Comprar", href: "/meu-ensaio-de-natal/checkout" },
] as const;

export default function MeuEnsaioDeNatal() {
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
      <Footer
        links={LINKS}
        descricao="Prompts prontos para transformar a sua foto em um ensaio de Natal com IA."
      />
    </>
  );
}
