// Códigos que o backend envia junto da mensagem quando a tela precisa reagir
// ao tipo de erro (ex.: oferecer um novo link em vez de só mostrar o alerta).
export type CodigoErro = "LINK_INVALIDO" | "LINK_EXPIRADO";

export interface ApiError {
  message: string;
  codigo?: CodigoErro;
}
