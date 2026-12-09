import { ApiError } from "@/types/error";
import {
  AcessoPedido,
  DadosComprador,
  PagamentoComCompras,
  Pedido,
  RastreioPagamento,
} from "@/types/pagamento";

export class PagamentoService {
  private baseUrl = process.env.NEXT_PUBLIC_API_URL;

  async create(
    produtoId: string,
    rastreio?: RastreioPagamento,
  ): Promise<string | ApiError> {
    return this.criarCheckout("create", {
      produtoId: [produtoId],
      gateway: "INFINITEPAY",
      rastreio,
    });
  }

  async createWithoutUser(
    produtoId: string,
    comprador: DadosComprador,
    rastreio?: RastreioPagamento,
  ): Promise<string | ApiError> {
    return this.criarCheckout("create-without-user", {
      produtoId: [produtoId],
      gateway: "INFINITEPAY",
      rastreio,
      ...comprador,
    });
  }

  private async criarCheckout(
    rota: "create" | "create-without-user",
    corpo: object,
  ): Promise<string | ApiError> {
    try {
      const response = await fetch(`${this.baseUrl}/pagamento/${rota}`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(corpo),
      });

      const data = await response.json();

      if (!response.ok) {
        return { message: data?.message || "Erro ao fazer pagamento." };
      }

      return data.checkoutUrl;
    } catch (error) {
      console.error("Erro inesperado ao fazer pagamento:", error);
      return { message: "Não foi possível conectar ao servidor." };
    }
  }

  async consultarPedido({
    pagamentoId,
    chave,
  }: AcessoPedido): Promise<Pedido | ApiError> {
    try {
      const response = await fetch(
        `${this.baseUrl}/pagamento/${encodeURIComponent(pagamentoId)}/status`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ chave }),
        },
      );

      const data = await response.json();

      // 404: pedido inexistente ou chave inválida/vencida. Os demais erros
      // (rede, servidor, limite) são passageiros e não invalidam o link.
      if (!response.ok) {
        return {
          message: data?.message || "Erro ao consultar o pedido.",
          ...(response.status === 404 && { codigo: "LINK_INVALIDO" as const }),
        };
      }

      return {
        status: data.status,
        total: data.total,
        itens: Array.isArray(data.itens) ? data.itens : [],
      };
    } catch (error) {
      console.error("Erro inesperado ao consultar o pedido:", error);
      return { message: "Não foi possível conectar ao servidor." };
    }
  }

  async downloadPedido(
    { pagamentoId, chave }: AcessoPedido,
    produtoId: string,
  ): Promise<string | ApiError> {
    try {
      const response = await fetch(
        `${this.baseUrl}/pagamento/${encodeURIComponent(pagamentoId)}/download`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ chave, produtoId }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        return {
          message: data?.message || "Erro ao baixar o produto.",
        };
      }

      return data;
    } catch (error) {
      console.error("Erro inesperado ao baixar o produto:", error);
      return { message: "Não foi possível conectar ao servidor." };
    }
  }

  async buscarPagamentosUsuario(): Promise<PagamentoComCompras[] | ApiError> {
    try {
      const response = await fetch(`${this.baseUrl}/pagamento/todos`, {
        method: "GET",
        credentials: "include",
      });

      const data = await response.json();

      if (!response.ok) {
        return { message: data?.message || "Erro ao buscar pagamentos." };
      }

      return data.pagamentos;
    } catch (error) {
      console.error("Erro inesperado ao buscar pagamentos:", error);
      return { message: "Não foi possível conectar ao servidor." };
    }
  }
}

export const pagamentoService = new PagamentoService();
