import { MetodoPagamento, Prisma } from "@prisma/client";

export function mapInfinitePayMethod(captureMethod: string): MetodoPagamento {
  switch (captureMethod.toLowerCase()) {
    case "pix":
      return MetodoPagamento.PIX;

    case "credit_card":
    case "credit":
      return MetodoPagamento.CREDIT_CARD;

    case "debit_card":
    case "debit":
      return MetodoPagamento.DEBIT_CARD;

    default:
      throw new Error(
        `Método de pagamento não suportado pela InfinitePay: ${captureMethod}`,
      );
  }
}

export function formatarReais(valor: Prisma.Decimal) {
  return Number(valor.toFixed(2)).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}
// Celular brasileiro só com dígitos: DDD + número (10 ou 11 dígitos), sem o 55.
export function telefoneNacional(phone: string | null | undefined) {
  let digitos = phone?.replace(/\D/g, "") ?? "";

  if (
    (digitos.length === 12 || digitos.length === 13) &&
    digitos.startsWith("55")
  ) {
    digitos = digitos.slice(2);
  }

  return digitos.length === 10 || digitos.length === 11 ? digitos : undefined;
}

// Mesmo número com o código do país na frente (55), só dígitos.
export function telefoneInternacional(phone: string | null | undefined) {
  const nacional = telefoneNacional(phone);
  return nacional ? `55${nacional}` : undefined;
}
