import type { Metadata } from "next";

import Footer from "@/components/Footer";
import LembrarProduto from "@/components/LembrarProduto";
import { ScrollProgress } from "@/components/ui/scroll-progress";
import Faq from "./_components/Faq";
import Hero from "./_components/Hero";
import Offer from "./_components/Offer";
import Problem from "./_components/Problem";
import Proof from "./_components/Proof";
import Solution from "./_components/Solution";
import Testimonials from "./_components/Testimonials";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function Home() {
  return (
    <>
      <LembrarProduto slug="voce-em-100-versoes" />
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
      <Footer />
    </>
  );
}
