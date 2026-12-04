import { Provider } from "@prisma/client";

export interface CriarUsuarioLocalDTO {
  nome: string;
  email: string;
  password: string;
  emailVerified: boolean;
  emailVerificationToken: string;
  emailVerificationExpiresAt: Date;
}

export interface CriarUsuarioCheckoutDTO {
  nome: string;
  email: string;
  phone: string;
}

export interface CriarUsuarioGoogleDTO {
  nome: string;
  email: string;
  imageUrl: string | null;
  emailVerified: boolean;
  provider: Provider;
}

export interface AtualizarTokenUsuarioDTO {
  emailVerified: boolean;
  emailVerificationToken: string | null;
  emailVerificationExpiresAt: Date | null;
  resetPasswordToken: number | null;
  resetTokenExpiresAt: Date | null;
}

export interface AtualizarPerfilUsuarioDTO {
  nome?: string;
  phone?: string;
}

export interface AtualizarFotoUsuarioDTO {
  imageUrl: string | null;
  imageKey: string | null;
}
