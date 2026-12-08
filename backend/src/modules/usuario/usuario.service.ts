import { Provider, Usuario } from "@prisma/client";
import prisma from "../../config/prisma.js";
import {
  AtualizarFotoUsuarioDTO,
  AtualizarPerfilUsuarioDTO,
  AtualizarTokenUsuarioDTO,
  CriarUsuarioCheckoutDTO,
  CriarUsuarioGoogleDTO,
  CriarUsuarioLocalDTO,
} from "../../types/usuario.js";

export class UsuarioService {
  //BUSCAR USUÁRIO
  async findById(id: string): Promise<Usuario | null> {
    return prisma.usuario.findUnique({
      where: { id },
    });
  }

  async findByEmail(email: string): Promise<Usuario | null> {
    return prisma.usuario.findUnique({
      where: { email },
    });
  }

  async getInfoUsuario(
    id: string,
  ): Promise<Pick<
    Usuario,
    "id" | "nome" | "email" | "imageUrl" | "phone" | "provider"
  > | null> {
    return prisma.usuario.findUnique({
      where: { id },
      select: {
        id: true,
        nome: true,
        email: true,
        imageUrl: true,
        phone: true,
        provider: true,
      },
    });
  }

  async findByEmailVerificationToken(token: string): Promise<Usuario | null> {
    return prisma.usuario.findFirst({
      where: {
        emailVerificationToken: token,
      },
    });
  }

  // CRIAR USUÁRIO
  async createLocal(data: CriarUsuarioLocalDTO): Promise<Usuario> {
    const usuarioExistente = await prisma.usuario.findUnique({
      where: {
        email: data.email,
      },
    });

    if (usuarioExistente) {
      throw new Error("E-mail já cadastrado.");
    }

    return prisma.usuario.create({
      data,
    });
  }

  // Conta criada pelo checkout sem login: local, sem senha e com e-mail não
  // verificado. Não gera sessão nem token de confirmação.
  async createCheckout(
    data: CriarUsuarioCheckoutDTO,
    tokenEmail: {
      value: string;
      expiresAt: Date;
    },
  ): Promise<Usuario> {
    return prisma.usuario.create({
      data: {
        ...data,
        password: null,
        provider: Provider.LOCAL,
        emailVerified: false,
        emailVerificationToken: tokenEmail.value,
        emailVerificationExpiresAt: tokenEmail.expiresAt,
      },
    });
  }

  async createGoogle(data: CriarUsuarioGoogleDTO): Promise<Usuario> {
    const usuarioExistente = await prisma.usuario.findUnique({
      where: {
        email: data.email,
      },
    });

    if (usuarioExistente) {
      throw new Error("E-mail já cadastrado.");
    }

    return prisma.usuario.create({
      data,
    });
  }
  //ATUALIZAR APENAS A SENHA
  async updateSenha(email: string, password: string): Promise<Usuario> {
    return prisma.usuario.update({
      where: { email },
      data: { password },
    });
  }

  // ATIVAR CONTA: grava a senha e confirma o e-mail numa única escrita,
  // invalidando o token de ativação para que o link não seja usado de novo.
  async ativarConta(id: string, password: string): Promise<Usuario> {
    return prisma.usuario.update({
      where: { id },
      data: {
        password,
        emailVerified: true,
        emailVerificationToken: null,
        emailVerificationExpiresAt: null,
      },
    });
  }

  // REDEFINIR SENHA PELO CÓDIGO: o código chegou no e-mail da pessoa, então
  // também confirma o e-mail. Uma conta do checkout sai daqui pronta para entrar.
  async redefinirSenhaPorCodigo(id: string, password: string): Promise<Usuario> {
    return prisma.usuario.update({
      where: { id },
      data: {
        password,
        resetPasswordToken: null,
        resetTokenExpiresAt: null,
        emailVerified: true,
        emailVerificationToken: null,
        emailVerificationExpiresAt: null,
      },
    });
  }

  // VINCULAR GOOGLE: conta do checkout (sem senha) que entrou pelo Google. O
  // Google já confirmou o e-mail; a conta passa a ser GOOGLE e mantém as compras.
  async vincularGoogle(id: string, imageUrl: string | null): Promise<Usuario> {
    return prisma.usuario.update({
      where: { id },
      data: {
        provider: Provider.GOOGLE,
        emailVerified: true,
        emailVerificationToken: null,
        emailVerificationExpiresAt: null,
        imageUrl,
      },
    });
  }

  //ATUALIZAR USUÁRIO
  async updatePerfil(
    id: string,
    data: AtualizarPerfilUsuarioDTO,
  ): Promise<
    Omit<
      Usuario,
      | "password"
      | "imageKey"
      | "emailVerificationToken"
      | "emailVerificationExpiresAt"
      | "resetTokenExpiresAt"
      | "resetPasswordToken"
    >
  > {
    return prisma.usuario.update({
      where: { id },
      data: {
        ...(data.nome !== undefined && { nome: data.nome }),
        ...(data.phone !== undefined && { phone: data.phone }),
      },
      select: {
        id: true,
        nome: true,
        email: true,
        imageUrl: true,
        phone: true,
        provider: true,
        emailVerified: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async updateFotoPerfil(
    id: string,
    data: AtualizarFotoUsuarioDTO,
  ): Promise<{ imageUrl: string | null }> {
    const usuario = await prisma.usuario.findUniqueOrThrow({
      where: {
        id,
      },
    });

    if (usuario.provider !== "LOCAL") {
      throw new Error("Atualizar foto de perfil inválido.");
    }

    return prisma.usuario.update({
      where: { id },
      data,
      select: {
        imageUrl: true,
      },
    });
  }

  async updateToken(
    id: string,
    data: Partial<AtualizarTokenUsuarioDTO>,
  ): Promise<Usuario> {
    return prisma.usuario.update({
      where: { id },
      data,
    });
  }

  // DELETAR USUÁRIO
  async delete(id: string): Promise<Usuario> {
    return prisma.usuario.delete({
      where: { id },
    });
  }
}

//EXPORT INSTÂNCIA PARA USO NA CONTROLLER
export const usuarioService = new UsuarioService();
