import { StaticImageData } from "next/image";

export interface Produto {
  id: string;
  name: string;
  valor: string;
  discount: string;
}

export interface ProdutoLoja extends Produto {
  tema?: string;
  landing: string;
  logo: StaticImageData;
  capa: StaticImageData;
  descricao: string;
  inclusos: readonly string[];
}
