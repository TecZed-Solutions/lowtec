import { Utm } from "./meta-pixel";
import type { Produto } from "./produto";

export type StatusPagamento =
  "PENDING" | "PAID" | "FAILED" | "CANCELLED" | "REFUNDED";
export type MetodoPagamento = "PIX" | "CREDIT_CARD" | "DEBIT_CARD";

export interface Pagamento {
  id: string;
  status: StatusPagamento;
  paidAt: string | null;
  value: string;
  discount: string;
  metodo: MetodoPagamento | null;
  createdAt: string;
}

export interface PagamentoComCompras extends Pagamento {
  compras: { produto: Pick<Produto, "id" | "name"> }[];
}

export interface DadosComprador {
  nome: string;
  email: string;
  phone: string;
}

export interface AcessoPedido {
  pagamentoId: string;
  chave: string;
}

// Valores já com desconto, como foram cobrados.
export interface ItemPedido {
  produtoId: string;
  nome: string;
  valor: string;
}

export interface Pedido {
  status: StatusPagamento;
  total: string;
  itens: ItemPedido[];
}

export interface RastreioPagamento {
  fbp?: string;
  fbc?: string;
  utm?: Utm;
}
