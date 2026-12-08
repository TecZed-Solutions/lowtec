import { resend } from "../../config/resend.js";
import {
  CompraEmail,
  templateAtivacaoConta,
  templateCodigoSenha,
  templateCompraConfirmada,
  templateConfirmacaoEmail,
} from "./emailTemplates.js";

// Mesma página da confirmação de e-mail: `tipo=ativacao` faz o frontend pedir
// a senha e chamar a rota de ativação. Usada pelo e-mail de compra e pelo reenvio.
function urlAtivacao(token: string) {
  return `${process.env.FRONTEND_URL}/confirmar-email?token=${token}&tipo=ativacao`;
}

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

  async enviarAtivacaoConta(email: string, activationToken: string) {
    const { html, text } = templateAtivacaoConta(urlAtivacao(activationToken));

    return resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL!,
      to: email,
      subject: "Ative sua conta na LowTec",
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
      ? urlAtivacao(tokenAtivacao)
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
