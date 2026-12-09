import type { StaticImageData } from "next/image";

import { OFFER } from "@/constants/offer";
import type { Produto } from "@/types/produto";
import capaVoceEm100Versoes from "@public/Capa_Voce_Em_Cem_Versoes.png";
import capaMeuEnsaioDeNatal from "@public/meu-ensaio-de-natal/Capa_Meu_Ensaio_De_Natal.png";

interface ProdutoLoja extends Produto {
  landing: string;
  tema?: string;
  capa?: StaticImageData;
  inclusos?: readonly string[];
}

export const PRODUCTS: Record<string, ProdutoLoja> = {
  "voce-em-100-versoes": {
    id: "e5e5d512-25a3-4f25-8c8f-740aa800e2c7",
    name: "Você em 100 versões",
    valor: "49.99",
    discount: "22.00",
    landing: "/",
    capa: capaVoceEm100Versoes,
    inclusos: OFFER["voce-em-100-versoes"].includes,
  },
  "meu-ensaio-de-natal": {
    id: "e5e5d512-25a3-4f25-8c8f-740aa800e2c7",
    name: "Meu ensaio de Natal",
    valor: "32.50",
    discount: "15.60",
    landing: "/meu-ensaio-de-natal",
    capa: capaMeuEnsaioDeNatal,
    inclusos: OFFER["meu-ensaio-de-natal"].includes,
    tema: "tema-natal",
  },
};
