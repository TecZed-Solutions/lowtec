import { OFFER } from "@/constants/offer";
import capaVoceEm100Versoes from "@public/voce-em-100-versoes/Capa_Voce_Em_Cem_Versoes.png";
import capaMeuEnsaioDeNatal from "@public/meu-ensaio-de-natal/Capa_Meu_Ensaio_De_Natal.png";
import logoMeuEnsaioDeNatal from "@public/meu-ensaio-de-natal/LowTec_Natal.png";
import logoSubmark from "@public/logo_submark.svg";
import type { ProdutoLoja } from "@/types/produto";

export const PRODUCTS: Record<string, ProdutoLoja> = {
  "voce-em-100-versoes": {
    id: "e5e5d512-25a3-4f25-8c8f-740aa800e2c7",
    name: "Você em 100 versões",
    valor: "49.99",
    discount: "22.00",
    landing: "/voce-em-100-versoes",
    logo: logoSubmark,
    capa: capaVoceEm100Versoes,
    descricao:
      "100 prompts organizados por categoria para transformar você em 100 versões diferentes.",
    inclusos: OFFER["voce-em-100-versoes"].includes,
  },
  "meu-ensaio-de-natal": {
    id: "7f3a9c21-6b84-4e2d-a510-8c7f2b9d634e",
    name: "Meu Ensaio de Natal",
    valor: "32.50",
    discount: "15.60",
    landing: "/meu-ensaio-de-natal",
    logo: logoMeuEnsaioDeNatal,
    capa: capaMeuEnsaioDeNatal,
    descricao:
      "Prompts prontos para transformar uma foto sua em um ensaio de Natal com cara de estúdio, preservando o seu rosto.",
    inclusos: OFFER["meu-ensaio-de-natal"].includes,
    tema: "tema-natal",
  },
};

// Produto do config pelo id do banco, para capa e links. Um produto que existe
// no banco mas ainda não está aqui devolve undefined e usa o visual genérico.
export function produtoPorId(id: string) {
  const encontrado = Object.entries(PRODUCTS).find(
    ([, produto]) => produto.id === id,
  );

  return encontrado && { slug: encontrado[0], ...encontrado[1] };
}
