"use client";

import Link from "next/link";
import Image from "next/image";
import { LayoutDashboard } from "lucide-react";

import AuthDialogLazy from "@/components/auth/AuthDialogLazy";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { UsuarioContext } from "@/contexts/UsuarioContext";
import { useAuth } from "@/hooks/useAuth";
import { iniciais } from "@/lib/utils";
import logoSubmark from "@public/logo_submark.svg";
import type { ProdutoLoja } from "@/types/produto";

export default function Header({ produto }: { produto?: ProdutoLoja }) {
  const { usuario } = useAuth(UsuarioContext);

  const marca = produto ?? { name: "LowTec", landing: "/", logo: logoSubmark };

  return (
    <header className="motion-safe:animate-fade-in-down mb-12 flex items-center justify-between">
      <Link
        href={marca.landing}
        aria-label={`${marca.name}, página inicial`}
        className="w-fit"
      >
        <Image
          src={marca.logo}
          alt=""
          loading="eager"
          className="h-14 w-auto"
        />
      </Link>

      {usuario ? (
        <div className="flex items-center gap-4">
          <Avatar className="size-14">
            <AvatarImage src={usuario.imageUrl ?? undefined} alt="" />
            <AvatarFallback
              aria-hidden="true"
              className="bg-fundo2 font-display text-marca text-lg font-black italic"
            >
              {iniciais(usuario.nome)}
            </AvatarFallback>
          </Avatar>

          <Link
            href="/perfil"
            className="group flex items-center gap-3 sm:gap-4"
          >
            <span className="bg-marca font-ui text-fundo group-hover:bg-marca/85 inline-flex -skew-x-12 items-center px-5 py-3 text-sm font-extrabold shadow-[0_10px_40px_-10px_color-mix(in_oklab,var(--marca)_60%,transparent)] transition-colors sm:px-8 sm:py-4 sm:text-base">
              <span className="inline-flex skew-x-12 items-center gap-2">
                <LayoutDashboard
                  className="hidden size-4.5 sm:block"
                  aria-hidden="true"
                />
                Área do Usuário
              </span>
            </span>
          </Link>
        </div>
      ) : (
        <AuthDialogLazy abrirPeloLink />
      )}
    </header>
  );
}
