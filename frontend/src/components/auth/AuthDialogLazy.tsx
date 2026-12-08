"use client";

import { lazy, Suspense, useEffect, useState } from "react";
import { DoorOpen } from "lucide-react";

import Button from "@/components/Button";
import type { AuthDialogProps } from "@/components/auth/AuthDialog";

const carregarAuthDialog = () => import("@/components/auth/AuthDialog");
const AuthDialog = lazy(carregarAuthDialog);

interface AuthDialogLazyProps extends Omit<AuthDialogProps, "defaultOpen"> {
  // Abre sozinho quando a URL tem `?entrar=1` (o proxy manda para cá quem
  // abriu /perfil sem sessão). Lido no cliente para a página continuar estática.
  abrirPeloLink?: boolean;
}

export default function AuthDialogLazy({
  trigger = <Button icon={DoorOpen}>Fazer login</Button>,
  abrirPeloLink = false,
  ...props
}: AuthDialogLazyProps) {
  const [ativo, setAtivo] = useState(false);

  useEffect(() => {
    if (!abrirPeloLink) return;

    const url = new URL(window.location.href);
    if (url.searchParams.get("entrar") !== "1") return;

    url.searchParams.delete("entrar");
    window.history.replaceState(null, "", url);
    void carregarAuthDialog().then(() => setAtivo(true));
  }, [abrirPeloLink]);

  if (ativo) {
    return (
      <Suspense fallback={trigger}>
        <AuthDialog {...props} trigger={trigger} defaultOpen />
      </Suspense>
    );
  }

  return (
    <span
      className="contents"
      onPointerEnter={carregarAuthDialog}
      onFocus={carregarAuthDialog}
      onClick={() => setAtivo(true)}
    >
      {trigger}
    </span>
  );
}
