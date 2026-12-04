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
