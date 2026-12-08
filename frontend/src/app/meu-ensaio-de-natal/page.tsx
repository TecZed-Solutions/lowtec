import type { Metadata } from "next";

import { ScrollProgress } from "@/components/ui/scroll-progress";

import Hero from "./_components/Hero";

export const metadata: Metadata = {
  title: "Meu Ensaio de Natal | LowTec",
  description:
    "Prompts prontos para transformar uma foto sua em um ensaio de Natal com cara de estúdio, preservando o seu rosto.",
  alternates: { canonical: "/meu-ensaio-de-natal" },
};

export default function MeuEnsaioDeNatal() {
  return (
    <>
      <ScrollProgress className="bg-marca" />
      <main>
        <Hero />
      </main>
    </>
  );
}
