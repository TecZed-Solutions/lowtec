import { resend } from "../config/resend.js";
import {
  CompraEmail,
  templateCodigoSenha,
  templateCompraConfirmada,
  templateConfirmacaoEmail,
} from "./emailTemplates.js";

class ResendEmailService {
  async enviarConfirmacaoEmail(email: string, verificationToken: string) {
    const verificationUrl = `${process.env.FRONTEND_URL}/confirmar-email?token=${verificationToken}`;
    const { html, text } = templateConfirmacaoEmail(verificationUrl);

    return resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL!,
      to: email,
      subject: "Confirme seu e-mail",
      html,
      text,
    });
  }

  // Com token, o botão leva à ativação da conta; sem token, à Área do Usuário.
  // A chave de idempotência evita um segundo envio quando o job é repetido.
  async enviarCompraConfirmada(
    email: string,
    compra: CompraEmail,
    tokenAtivacao: string | null,
    idempotencyKey: string,
  ) {
    const url = tokenAtivacao
      ? `${process.env.FRONTEND_URL}/ativar-conta?token=${tokenAtivacao}`
      : `${process.env.FRONTEND_URL}/perfil`;
    const { assunto, html, text } = templateCompraConfirmada(
      compra,
      url,
      tokenAtivacao !== null,
    );

    return resend.emails.send(
      {
        from: process.env.RESEND_FROM_EMAIL!,
        to: email,
        subject: assunto,
        html,
        text,
      },
      { idempotencyKey },
    );
  }

  async enviarTokenPassword(email: string, resetToken: number) {
    const { html, text } = templateCodigoSenha(
      resetToken.toString().padStart(6, "0"),
    );

    return resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL!,
      to: email,
      subject: "Código para redefinir sua senha",
      html,
      text,
    });
  }
}

const resendEmailService = new ResendEmailService();

export default resendEmailService;
