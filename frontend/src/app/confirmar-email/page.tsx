import type { Metadata } from "next";

import AuthPageShell from "@/components/auth/AuthPageShell";

import ConfirmarEmail from "./_components/ConfirmarEmail";

export const metadata: Metadata = {
  title: "Confirmar e-mail | LowTec",
  robots: { index: false, follow: false },
};

export default async function ConfirmarEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { token, tipo } = await searchParams;

  // `tipo=ativacao` vem do link enviado à conta criada no checkout, que ainda
  // precisa criar a senha. Sem ele, é a confirmação do cadastro normal.
  return (
    <AuthPageShell>
      <ConfirmarEmail
        token={typeof token === "string" ? token : null}
        ativacao={tipo === "ativacao"}
      />
    </AuthPageShell>
  );
}
