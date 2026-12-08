import { Request, Response } from "express";
import type { Usuario } from "@prisma/client";
import bcrypt from "bcrypt";
import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import { OAuth2Client } from "google-auth-library";
import { usuarioService } from "./usuario.service.js";
import resendEmailService from "../../utils/email/email.service.js";
import { AuthRequest } from "../../types/auth.js";
import sharp from "sharp";
import { r2Service } from "../../utils/cloudflareR2.service.js";
import { R2_PUBLIC_URL } from "../../config/r2.js";
import { isValidEmail, isValidPassword, slugify } from "../../utils/regex.js";
import {
  clearSessionCookie,
  sessionUserCookieOptions,
} from "../../utils/cookie.js";
import {
  montarRastreio,
  notificarCadastroMeta,
} from "../../integration/meta/index.js";

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// Envia o link certo para a conta: ativação (criar senha) para a conta do
// checkout, que não tem senha, e confirmação de e-mail para o cadastro normal.
// Se o token atual ainda vale, reenvia o mesmo link: um pedido repetido, ou
// feito por outra pessoa com o mesmo e-mail (ex.: tentativa de login), não
// invalida o link que já está na caixa de entrada. Sem token válido, gera um
// novo de 24 h e só o salva depois do envio: se o Resend falhar, nada muda no
// banco e o pedido pode ser repetido.
// Fica fora da classe porque o Express chama os métodos do controller sem `this`.
async function enviarNovoLink(usuario: Usuario): Promise<boolean> {
  const tokenAtual =
    usuario.emailVerificationToken &&
    usuario.emailVerificationExpiresAt &&
    usuario.emailVerificationExpiresAt > new Date()
      ? usuario.emailVerificationToken
      : null;

  const emailVerificationToken =
    tokenAtual ?? crypto.randomBytes(32).toString("hex");

  // O Resend devolve o erro em vez de lançar exceção.
  const { error } = usuario.password
    ? await resendEmailService.enviarConfirmacaoEmail(
        usuario.email,
        emailVerificationToken,
      )
    : await resendEmailService.enviarAtivacaoConta(
        usuario.email,
        emailVerificationToken,
      );

  if (error) {
    console.error(
      `O Resend recusou o novo link do usuário ${usuario.id} (${error.name}): ${error.message}`,
    );
    return false;
  }

  if (!tokenAtual) {
    await usuarioService.updateToken(usuario.id, {
      emailVerificationToken,
      emailVerificationExpiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24),
    });
  }

  return true;
}

export class UsuarioController {
  async getInfoUsuario(req: AuthRequest, res: Response) {
    try {
      res.setHeader("Cache-Control", "private, no-store");

      if (!req.usuario?.id) {
        return res.status(401).json({
          message: "Usuário não autenticado.",
        });
      }

      const usuario = await usuarioService.getInfoUsuario(req.usuario.id);

      if (!usuario) {
        return res.status(404).json({
          message: "Usuário não encontrado.",
        });
      }

      return res.status(200).json({
        usuario,
      });
    } catch (error) {
      console.error("Erro ao buscar informações do usuário:", error);

      return res.status(500).json({
        message: "Erro interno ao buscar informações do usuário.",
      });
    }
  }

  async registroLocal(req: Request, res: Response) {
    try {
      const { nome, email, password, confirmPassword, rastreio } = req.body;
      if (!email || !password || !nome) {
        return res
          .status(400)
          .json({ message: "E-mail, nome e senha são obrigatórios." });
      }

      const emailLowerCase = email.toLowerCase();

      if (!isValidEmail(emailLowerCase)) {
        return res.status(400).json({
          message: "E-mail inválido.",
        });
      }

      if (!password || !confirmPassword) {
        return res.status(400).json({
          message: "Senha e confirmação de senha são obrigatórias.",
        });
      }

      if (!isValidPassword(password)) {
        return res.status(400).json({
          message:
            "A senha deve ter no mínimo 8 caracteres, incluindo letra maiúscula, minúscula e número.",
        });
      }

      if (password !== confirmPassword) {
        return res.status(400).json({
          message: "As senhas não coincidem.",
        });
      }

      const usuarioExistente = await usuarioService.findByEmail(emailLowerCase);

      // Usuário já existe
      if (usuarioExistente) {
        // E-mail já confirmado
        if (usuarioExistente.emailVerified) {
          return res
            .status(409)
            .json({ message: "Falha na tentativa de cadastro!" });
        }
        // Conta criada no checkout (sem senha): a senha digitada aqui não é
        // gravada, porque o cadastro não prova a posse do e-mail. Envia o link
        // de ativação, onde a pessoa cria a senha a partir do próprio e-mail.
        if (
          usuarioExistente.provider === "LOCAL" &&
          !usuarioExistente.password
        ) {
          if (!(await enviarNovoLink(usuarioExistente))) {
            return res.status(500).json({
              message:
                "Não foi possível enviar o e-mail de ativação. Tente novamente em instantes.",
            });
          }

          return res.status(200).json({
            message:
              "Este e-mail já tem uma conta aguardando ativação. Enviamos um link para você criar sua senha.",
          });
        }

        // Cadastro normal ainda não confirmado: reenvia o link (o mesmo enquanto
        // vale, um novo se venceu). A senha digitada agora não substitui a do
        // primeiro cadastro, pelo mesmo motivo da conta do checkout.
        if (!(await enviarNovoLink(usuarioExistente))) {
          return res.status(500).json({
            message:
              "Não foi possível enviar o e-mail de confirmação. Tente novamente em instantes.",
          });
        }

        return res.status(200).json({
          message:
            "Este e-mail já tem um cadastro aguardando confirmação. Enviamos o link para o seu e-mail; depois de confirmar, entre com a senha do primeiro cadastro.",
        });
      }
      const passwordHash = await bcrypt.hash(password, 10);
      const emailVerificationToken = crypto.randomBytes(32).toString("hex");
      const emailVerificationExpiresAt = new Date(
        Date.now() + 1000 * 60 * 60 * 24,
      );
      const usuario = await usuarioService.createLocal({
        nome,
        email: emailLowerCase,
        password: passwordHash,
        emailVerified: false,
        emailVerificationToken,
        emailVerificationExpiresAt,
      });
      const { error } = await resendEmailService.enviarConfirmacaoEmail(
        usuario.email,
        emailVerificationToken,
      );

      void notificarCadastroMeta(
        usuario,
        montarRastreio(rastreio, req.ip, req.get("user-agent")),
      );

      // A conta já existe: entrar com e-mail e senha (ou cadastrar de novo)
      // reenvia o link, então é isso que a pessoa precisa saber.
      if (error) {
        console.error(
          `O Resend recusou a confirmação do usuário ${usuario.id} (${error.name}): ${error.message}`,
        );

        return res.status(500).json({
          message:
            "Sua conta foi criada, mas não conseguimos enviar o e-mail de confirmação. Em instantes, entre com seu e-mail e senha para receber o link.",
        });
      }

      return res.status(201).json({
        message:
          "Cadastro realizado. Verifique seu e-mail para confirmar sua conta.",
      });
    } catch (error) {
      console.error(error);

      return res.status(500).json({
        message: "Erro ao realizar cadastro.",
      });
    }
  }

  async verificarEmailLocal(req: Request, res: Response) {
    try {
      const { token } = req.body;

      if (!token) {
        return res.status(400).json({
          message: "Token de confirmação não fornecido.",
        });
      }

      const usuario = await usuarioService.findByEmailVerificationToken(token);

      if (!usuario) {
        return res.status(400).json({
          message: "Token de confirmação inválido.",
          codigo: "LINK_INVALIDO",
        });
      }

      if (usuario.emailVerified) {
        return res.status(400).json({
          message: "Este e-mail já foi confirmado.",
          codigo: "LINK_INVALIDO",
        });
      }

      // Conta criada no checkout: só é confirmada junto com a criação da senha,
      // pela rota de ativação. Confirmar aqui deixaria a conta sem senha.
      if (!usuario.password) {
        return res.status(400).json({
          message:
            "Esta conta precisa de uma senha. Use o link de ativação enviado para o seu e-mail.",
          codigo: "LINK_INVALIDO",
        });
      }

      if (
        !usuario.emailVerificationExpiresAt ||
        usuario.emailVerificationExpiresAt <= new Date()
      ) {
        if (!(await enviarNovoLink(usuario))) {
          return res.status(500).json({
            message:
              "Este link expirou e não conseguimos enviar um novo agora. Abra o link de novo em instantes.",
          });
        }

        return res.status(400).json({
          message:
            "Este link expirou. Enviamos um novo link de confirmação para o seu e-mail.",
          codigo: "LINK_EXPIRADO",
        });
      }

      await usuarioService.updateToken(usuario.id, {
        emailVerified: true,
        emailVerificationToken: null,
        emailVerificationExpiresAt: null,
      });

      return res.status(200).json({
        message: "E-mail confirmado com sucesso.",
      });
    } catch (error) {
      console.error(error);

      return res.status(500).json({
        message: "Erro ao confirmar e-mail.",
      });
    }
  }

  async ativarConta(req: Request, res: Response) {
    try {
      const { token, password, confirmPassword } = req.body ?? {};

      if (typeof token !== "string" || !token.trim()) {
        return res.status(400).json({
          message: "Token de ativação não fornecido.",
        });
      }

      if (
        typeof password !== "string" ||
        typeof confirmPassword !== "string" ||
        !password ||
        !confirmPassword
      ) {
        return res.status(400).json({
          message: "Senha e confirmação de senha são obrigatórias.",
        });
      }

      if (!isValidPassword(password)) {
        return res.status(400).json({
          message:
            "A senha deve ter no mínimo 8 caracteres, incluindo letra maiúscula, minúscula e número.",
        });
      }

      if (password !== confirmPassword) {
        return res.status(400).json({
          message: "As senhas não coincidem.",
        });
      }

      const usuario = await usuarioService.findByEmailVerificationToken(token);

      // A ativação é só para a conta criada no checkout, que não tem senha:
      // uma senha existente nunca é sobrescrita por aqui.
      if (!usuario || usuario.provider !== "LOCAL" || usuario.password) {
        return res.status(400).json({
          message: "Link de ativação inválido.",
          codigo: "LINK_INVALIDO",
        });
      }

      if (usuario.emailVerified) {
        return res.status(400).json({
          message: "Esta conta já está ativa.",
          codigo: "LINK_INVALIDO",
        });
      }

      if (
        !usuario.emailVerificationExpiresAt ||
        usuario.emailVerificationExpiresAt <= new Date()
      ) {
        if (!(await enviarNovoLink(usuario))) {
          return res.status(500).json({
            message:
              "Este link expirou e não conseguimos enviar um novo agora. Tente novamente em instantes.",
          });
        }

        return res.status(400).json({
          message:
            "Este link expirou. Enviamos um novo link de ativação para o seu e-mail.",
          codigo: "LINK_EXPIRADO",
        });
      }

      const passwordHash = await bcrypt.hash(password, 10);

      await usuarioService.ativarConta(usuario.id, passwordHash);

      return res.status(200).json({
        message: "Conta ativada com sucesso. Entre com seu e-mail e a nova senha.",
      });
    } catch (error) {
      console.error("Erro ao ativar conta:", error);

      return res.status(500).json({
        message: "Erro interno ao ativar conta.",
      });
    }
  }

  async reenviarAtivacao(req: Request, res: Response) {
    const respostaPadrao = {
      message:
        "Se houver uma conta aguardando ativação para este e-mail, enviaremos um novo link.",
    };

    try {
      const { email } = req.body ?? {};

      if (typeof email !== "string" || !email.trim()) {
        return res.status(400).json({
          message: "E-mail é obrigatório.",
        });
      }

      const emailLowerCase = email.trim().toLowerCase();

      if (!isValidEmail(emailLowerCase)) {
        return res.status(400).json({
          message: "E-mail inválido.",
        });
      }

      const usuario = await usuarioService.findByEmail(emailLowerCase);

      // Só a conta criada no checkout (LOCAL, sem senha e não verificada) é
      // ativada por aqui; o cadastro normal usa a confirmação de e-mail.
      if (
        !usuario ||
        usuario.provider !== "LOCAL" ||
        usuario.password ||
        usuario.emailVerified
      ) {
        return res.status(200).json(respostaPadrao);
      }

      if (!(await enviarNovoLink(usuario))) {
        return res.status(500).json({
          message:
            "Não foi possível enviar o e-mail de ativação. Tente novamente em instantes.",
        });
      }

      return res.status(200).json(respostaPadrao);
    } catch (error) {
      console.error("Erro ao reenviar e-mail de ativação:", error);

      return res.status(500).json({
        message: "Erro interno ao reenviar e-mail de ativação.",
      });
    }
  }

  async loginLocal(req: Request, res: Response) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({
          message: "E-mail e senha são obrigatórios.",
        });
      }

      const emailLowerCase = email.toLowerCase();

      const usuario = await usuarioService.findByEmail(emailLowerCase);

      if (!usuario) {
        return res.status(401).json({
          message: "E-mail ou senha inválidos.",
        });
      }

      if (usuario.provider !== "LOCAL") {
        return res.status(401).json({
          message: "Esta conta utiliza outro método de autenticação.",
        });
      }

      // Conta criada no checkout: ainda não tem senha para comparar. Envia o
      // link de ativação e avisa a pessoa para criar a senha por ele.
      if (!usuario.emailVerified && !usuario.password) {
        if (!(await enviarNovoLink(usuario))) {
          return res.status(500).json({
            message:
              "Sua conta ainda não foi ativada e não conseguimos enviar o link agora. Tente novamente em instantes.",
          });
        }

        return res.status(403).json({
          message:
            "Sua conta ainda não foi ativada. Enviamos um link para o seu e-mail para você criar sua senha.",
        });
      }

      if (!usuario.password) {
        return res.status(401).json({
          message: "E-mail ou senha inválidos.",
        });
      }

      const passwordValid = await bcrypt.compare(password, usuario.password);

      if (!passwordValid) {
        return res.status(401).json({
          message: "E-mail ou senha inválidos.",
        });
      }

      // Cadastro normal ainda não confirmado: com a senha certa, reenvia o link
      // (o mesmo, enquanto vale) para quem perdeu ou não recebeu o primeiro e-mail.
      if (!usuario.emailVerified) {
        if (!(await enviarNovoLink(usuario))) {
          return res.status(500).json({
            message:
              "Seu e-mail ainda não foi confirmado e não conseguimos enviar o link agora. Tente novamente em instantes.",
          });
        }

        return res.status(403).json({
          message:
            "Seu e-mail ainda não foi confirmado. Enviamos um link de confirmação para o seu e-mail.",
        });
      }

      const accessToken = jwt.sign(
        {
          id: usuario.id,
          email: usuario.email,
        },
        process.env.JWT_USUARIO!,
        {
          expiresIn: "7d",
        },
      );

      res.cookie("JWT_USUARIO", accessToken, sessionUserCookieOptions);

      return res.status(200).json({
        message: "Login realizado com sucesso.",
      });
    } catch (error) {
      console.error(error);

      return res.status(500).json({
        message: "Erro ao realizar login.",
      });
    }
  }

  async loginGoogle(req: Request, res: Response) {
    try {
      const { credential, rastreio } = req.body;

      if (!credential) {
        return res.status(400).json({
          message: "Credencial do Google não fornecida.",
        });
      }

      const ticket = await googleClient.verifyIdToken({
        idToken: credential,
        audience: process.env.GOOGLE_CLIENT_ID,
      });

      const payload = ticket.getPayload();

      if (!payload || !payload.email || !payload.name) {
        return res.status(401).json({
          message: "Credencial do Google inválida.",
        });
      }

      // Sem a confirmação do Google, o e-mail não prova nada: daria para criar
      // conta ou assumir a conta do checkout com um e-mail que não é seu.
      if (payload.email_verified !== true) {
        return res.status(403).json({
          message: "O e-mail desta conta Google ainda não foi verificado.",
        });
      }

      const nome = payload.name;
      const email = payload.email.toLowerCase();
      const imageUrl = payload.picture ?? null;

      let usuario = await usuarioService.findByEmail(email);

      // Conta criada no checkout (sem senha): o Google confirmou o e-mail, o que
      // vale tanto quanto o link de ativação. Vincula a conta e entra.
      if (usuario && usuario.provider === "LOCAL" && !usuario.password) {
        usuario = await usuarioService.vincularGoogle(
          usuario.id,
          usuario.imageUrl ?? imageUrl,
        );
      }

      if (!usuario) {
        const novoUsuario = await usuarioService.createGoogle({
          nome,
          email,
          imageUrl,
          emailVerified: true,
          provider: "GOOGLE",
        });

        const accessToken = jwt.sign(
          {
            id: novoUsuario.id,
            email: novoUsuario.email,
          },
          process.env.JWT_USUARIO!,
          {
            expiresIn: "7d",
          },
        );

        res.cookie("JWT_USUARIO", accessToken, sessionUserCookieOptions);

        // Esta rota é chamada pelo servidor do Next (next-auth): o IP e o
        // navegador do usuário chegam no corpo, não na requisição.
        void notificarCadastroMeta(
          novoUsuario,
          montarRastreio(rastreio, rastreio?.ip, rastreio?.userAgent),
        );

        return res.status(201).json({
          message: "Conta criada e login realizado com sucesso.",
        });
      }

      if (usuario.provider !== "GOOGLE") {
        return res.status(409).json({
          message:
            "Este e-mail já está cadastrado utilizando outro método de autenticação.",
        });
      }

      const accessToken = jwt.sign(
        {
          id: usuario.id,
          email: usuario.email,
        },
        process.env.JWT_USUARIO!,
        {
          expiresIn: "7d",
        },
      );
      res.cookie("JWT_USUARIO", accessToken, sessionUserCookieOptions);

      return res.status(200).json({
        message: "Login realizado com sucesso.",
      });
    } catch (error) {
      console.error(error);

      return res.status(401).json({
        message: "Não foi possível autenticar com o Google.",
      });
    }
  }

  async logout(_req: Request, res: Response) {
    try {
      clearSessionCookie(res, "JWT_USUARIO", sessionUserCookieOptions);

      return res.status(200).json({
        message: "Logout realizado com sucesso.",
      });
    } catch (error) {
      console.error("Erro ao realizar logout:", error);

      return res.status(500).json({
        message: "Erro ao realizar logout.",
      });
    }
  }

  async sendTokenPassword(req: Request, res: Response) {
    try {
      const { email } = req.body;

      if (!email) {
        return res.status(400).json({
          message: "E-mail é obrigatório.",
        });
      }

      const emailLowerCase = email.toLowerCase();

      if (!isValidEmail(emailLowerCase)) {
        return res.status(400).json({
          message: "E-mail inválido.",
        });
      }

      const usuario = await usuarioService.findByEmail(emailLowerCase);

      if (!usuario) {
        return res.status(404).json({
          message: "Erro interno ao enviar código de recuperação.",
        });
      }

      if (usuario.provider !== "LOCAL") {
        return res.status(400).json({
          message: "Este usuário não pode redefinir a senha.",
        });
      }

      // Verifica se já existe um código válido
      if (
        usuario.resetPasswordToken !== null &&
        usuario.resetTokenExpiresAt !== null &&
        usuario.resetTokenExpiresAt > new Date()
      ) {
        return res.status(400).json({
          message:
            "Já existe um código de recuperação válido. Verifique seu e-mail.",
        });
      }

      // Gera um novo código de 6 dígitos
      const resetToken = crypto.randomInt(100000, 1000000);

      // Expira em 30 minutos
      const resetTokenExpiresAt = new Date(Date.now() + 30 * 60 * 1000);

      await usuarioService.updateToken(usuario.id, {
        resetPasswordToken: resetToken,
        resetTokenExpiresAt,
      });

      const { error } = await resendEmailService.enviarTokenPassword(
        usuario.email,
        resetToken,
      );

      // Sem e-mail, o código não serve: apaga para a pessoa poder pedir outro
      // na hora, em vez de ficar 30 minutos bloqueada por um código que não chegou.
      if (error) {
        console.error(
          `O Resend recusou o código de recuperação do usuário ${usuario.id} (${error.name}): ${error.message}`,
        );
        await usuarioService.updateToken(usuario.id, {
          resetPasswordToken: null,
          resetTokenExpiresAt: null,
        });

        return res.status(500).json({
          message:
            "Não foi possível enviar o código agora. Tente novamente em instantes.",
        });
      }

      return res.status(200).json({
        message: "Código de recuperação enviado para o e-mail.",
      });
    } catch (error) {
      console.error("Erro ao enviar código de recuperação:", error);

      return res.status(500).json({
        message: "Erro interno ao solicitar recuperação de senha.",
      });
    }
  }

  async verificarTokenPassword(req: Request, res: Response) {
    try {
      const { email, resetToken } = req.body;

      if (!email || resetToken === undefined) {
        return res.status(400).json({
          message: "E-mail e código são obrigatórios.",
        });
      }

      const emailLowerCase = email.toLowerCase();

      const usuario = await usuarioService.findByEmail(emailLowerCase);

      if (!usuario) {
        return res.status(400).json({
          message: "Código inválido ou expirado.",
        });
      }

      if (!usuario.resetPasswordToken) {
        return res.status(400).json({
          message: "Código inválido ou expirado.",
        });
      }

      if (!usuario.resetTokenExpiresAt) {
        return res.status(400).json({
          message: "Código inválido ou expirado.",
        });
      }

      if (usuario.resetPasswordToken !== Number(resetToken)) {
        return res.status(400).json({
          message: "Código inválido ou expirado.",
        });
      }

      if (new Date() > usuario.resetTokenExpiresAt) {
        return res.status(400).json({
          message: "Código inválido ou expirado.",
        });
      }

      return res.status(200).json({
        message: "Código verificado com sucesso.",
      });
    } catch (error) {
      console.error("Erro ao verificar código de recuperação:", error);

      return res.status(500).json({
        message: "Erro interno ao verificar código.",
      });
    }
  }

  async redefinirSenhaToken(req: Request, res: Response) {
    try {
      const { email, password, confirmPassword, resetToken } = req.body;

      if (!email || !password || !confirmPassword || !resetToken) {
        return res.status(400).json({
          message: "E-mail, senha e confirmação de senha são obrigatórios.",
        });
      }

      const emailLowerCase = email.toLowerCase();

      if (!isValidPassword(password)) {
        return res.status(400).json({
          message:
            "A senha deve ter no mínimo 8 caracteres, incluindo letra maiúscula, minúscula e número.",
        });
      }

      if (password !== confirmPassword) {
        return res.status(400).json({
          message: "As senhas não coincidem.",
        });
      }

      const usuario = await usuarioService.findByEmail(emailLowerCase);

      if (!usuario) {
        return res.status(404).json({
          message: "Usuário não encontrado.",
        });
      }

      if (usuario.provider !== "LOCAL") {
        return res.status(400).json({
          message: "Este usuário não pode redefinir a senha.",
        });
      }

      if (
        usuario.resetPasswordToken === null ||
        usuario.resetTokenExpiresAt === null ||
        usuario.resetPasswordToken !== Number(resetToken)
      ) {
        return res.status(400).json({
          message: "Código de recuperação inválido ou expirado.",
        });
      }

      if (usuario.resetTokenExpiresAt <= new Date()) {
        return res.status(400).json({
          message: "Código de recuperação expirado.",
        });
      }
      const hashedPassword = await bcrypt.hash(password, 10);

      await usuarioService.redefinirSenhaPorCodigo(usuario.id, hashedPassword);

      return res.status(200).json({
        message: "Senha redefinida com sucesso.",
      });
    } catch (error) {
      console.error("Erro ao redefinir senha:", error);

      return res.status(500).json({
        message: "Erro interno ao redefinir senha.",
      });
    }
  }

  async redefinirSenha(req: AuthRequest, res: Response) {
    try {
      if (!req.usuario) {
        return res.status(401).json({
          message: "Usuário não autenticado.",
        });
      }
      const usuarioId = req.usuario.id;
      const { password, confirmPassword } = req.body;

      if (!password || !confirmPassword) {
        return res.status(400).json({
          message: "Senha e confirmação de senha são obrigatórios.",
        });
      }
      if (!isValidPassword(password)) {
        return res.status(400).json({
          message:
            "A senha deve ter no mínimo 8 caracteres, incluindo letra maiúscula, minúscula e número.",
        });
      }

      if (password !== confirmPassword) {
        return res.status(400).json({
          message: "As senhas não coincidem.",
        });
      }

      const usuario = await usuarioService.findById(usuarioId);

      if (!usuario) {
        return res.status(404).json({
          message: "Usuário não encontrado.",
        });
      }

      if (usuario.provider !== "LOCAL") {
        return res.status(400).json({
          message: "Este usuário não pode redefinir a senha.",
        });
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      await usuarioService.updateSenha(usuario.email, hashedPassword);

      return res.status(200).json({
        message: "Senha redefinida com sucesso.",
      });
    } catch (error) {
      console.error("Erro ao redefinir senha:", error);

      return res.status(500).json({
        message: "Erro interno ao redefinir senha.",
      });
    }
  }

  async updatePerfil(req: AuthRequest, res: Response) {
    try {
      if (!req.usuario) {
        return res.status(401).json({
          message: "Usuário não autenticado.",
        });
      }

      const usuarioId = req.usuario.id;
      const { nome, phone } = req.body;

      if (nome === undefined && phone === undefined) {
        return res.status(400).json({
          message: "Nenhum dado foi informado para atualização.",
        });
      }
      const usuario = await usuarioService.updatePerfil(usuarioId, {
        nome,
        phone,
      });
      return res
        .status(200)
        .json({ message: "Usuário atualizado com sucesso.", usuario });
    } catch (error) {
      console.error("Erro ao atualizar usuário:", error);
      return res.status(500).json({ message: "Erro ao atualizar usuário." });
    }
  }

  async updateFoto(req: AuthRequest, res: Response) {
    try {
      if (!req.usuario) {
        return res.status(401).json({
          message: "Usuário não autenticado.",
        });
      }
      const usuarioId = req.usuario.id;

      const usuario = await usuarioService.findById(usuarioId);

      if (!usuario) {
        return res.status(404).json({
          message: "Usuário não encontrado.",
        });
      }

      if (usuario.provider !== "LOCAL") {
        return res.status(403).json({
          message: "Atualização de imagem não permitida.",
        });
      }

      if (!req.file) {
        return res.status(400).json({
          message: "Nenhuma imagem foi enviada.",
        });
      }

      // Trata e normaliza a imagem
      const processedImage = await sharp(req.file.buffer)
        .rotate()
        .resize(512, 512, {
          fit: "cover",
        })
        .webp({
          quality: 85,
        })
        .toBuffer();

      const nomeFormatado = slugify(usuario.nome);

      // Gera uma nova Key para o arquivo
      const imageKey = `avatars/${nomeFormatado}/${crypto.randomUUID()}.webp`;

      // Envia a imagem processada para o R2
      await r2Service.upload({
        key: imageKey,
        buffer: processedImage,
        contentType: "image/webp",
      });

      // URL pública da imagem
      const imageUrl = `${R2_PUBLIC_URL}/${imageKey}`;

      // Persiste somente os dados no banco
      const updatedUsuario = await usuarioService.updateFotoPerfil(usuarioId, {
        imageUrl,
        imageKey,
      });

      // Se existia uma imagem anterior, remove do R2
      if (usuario.imageKey) {
        try {
          await r2Service.delete(usuario.imageKey);
        } catch (error) {
          console.error("Erro ao excluir avatar anterior do R2:", error);
        }
      }

      return res.status(200).json({
        message: "Avatar atualizado com sucesso.",
        usuario: updatedUsuario,
      });
    } catch (error) {
      console.error("Erro ao atualizar avatar:", error);

      return res.status(500).json({
        message: "Erro interno ao atualizar avatar.",
      });
    }
  }
}

export const usuarioController = new UsuarioController();
