"use client";

import { useEffect, useRef, useState, type ComponentProps } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  LoaderCircle,
  Mail,
  Smartphone,
  UserRound,
} from "lucide-react";

import AuthDialogLazy from "@/components/auth/AuthDialogLazy";
import Button from "@/components/Button";
import CtaButton from "@/components/CtaButton";
import FormAlert from "@/components/FormAlert";
import Input from "@/components/Input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { LEGAL_ROTA } from "@/config/legal";
import { UsuarioContext } from "@/contexts/UsuarioContext";
import { useAuth } from "@/hooks/useAuth";
import { useMask } from "@/hooks/useMask";
import {
  dadosRastreio,
  parametrosMeta,
  rastrear,
  rastrearPersonalizado,
} from "@/lib/meta-pixel";
import { iniciais } from "@/lib/utils";
import { compraService } from "@/services/compra.service";
import { pagamentoService } from "@/services/pagamento.service";
import type { DadosComprador } from "@/types/pagamento";
import type { Produto } from "@/types/produto";

function Verificando({ texto }: { texto: string }) {
  return (
    <p
      role="status"
      className="text-text2 flex items-center justify-center gap-2 py-4 text-sm"
    >
      <LoaderCircle
        className="text-marca size-4 animate-spin"
        aria-hidden="true"
      />
      {texto}
    </p>
  );
}

function BotaoPagamento({
  enviando,
  ...props
}: { enviando: boolean } & ComponentProps<"button">) {
  return (
    <Button isLoading={enviando} className="w-full py-3.5" {...props}>
      {enviando ? "Gerando pagamento…" : "Ir para o pagamento"}
      {!enviando && (
        <ArrowRight
          className="size-4 transition-transform group-hover:translate-x-1"
          aria-hidden="true"
        />
      )}
    </Button>
  );
}

function AvisoPagamento() {
  return (
    <>
      <p className="text-text3 text-center text-xs leading-relaxed">
        Ao continuar, você concorda com os{" "}
        <Link
          href={`${LEGAL_ROTA}#termos`}
          target="_blank"
          className="text-text2 hover:text-marca underline underline-offset-4"
        >
          Termos de Uso
        </Link>{" "}
        e declara ter lido a{" "}
        <Link
          href={`${LEGAL_ROTA}#privacidade`}
          target="_blank"
          className="text-text2 hover:text-marca underline underline-offset-4"
        >
          Política de Privacidade
        </Link>
        .
      </p>
    </>
  );
}

export default function FinalizarCompra({ produto }: { produto: Produto }) {
  const { usuario, carregando } = useAuth(UsuarioContext);
  const { phone: mascararTelefone } = useMask();
  const usuarioId = usuario?.id;
  const [jaComprou, setJaComprou] = useState<boolean | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const cadastroRastreado = useRef(false);
  const parametros = parametrosMeta(produto);

  useEffect(() => {
    rastrear("InitiateCheckout", parametrosMeta(produto), { unico: true });
  }, [produto]);

  useEffect(() => {
    if (!usuarioId) return;

    let ativo = true;

    compraService.getComprasUsuario().then((compras) => {
      if (!ativo) return;
      setJaComprou(
        Array.isArray(compras) &&
          compras.some((compra) => compra.produtoId === produto.id),
      );
    });

    return () => {
      ativo = false;
    };
  }, [usuarioId, produto.id]);

  useEffect(() => {
    const restaurar = (event: PageTransitionEvent) => {
      if (event.persisted) setEnviando(false);
    };

    window.addEventListener("pageshow", restaurar);
    return () => window.removeEventListener("pageshow", restaurar);
  }, []);

  const handleInicioDados = () => {
    if (cadastroRastreado.current) return;
    cadastroRastreado.current = true;
    rastrearPersonalizado("InitiateRegistration", parametros, {
      unico: true,
    });
  };

  const handlePagar = async (comprador?: DadosComprador) => {
    setErro(null);
    setEnviando(true);
    rastrear("AddPaymentInfo", parametros);

    const rastreio = dadosRastreio();
    const resultado =
      !usuario && comprador
        ? await pagamentoService.createWithoutUser(
            produto.id,
            comprador,
            rastreio,
          )
        : await pagamentoService.create(produto.id, rastreio);

    if (typeof resultado !== "string") {
      setEnviando(false);
      setErro(resultado.message);
      return;
    }

    window.location.assign(resultado);
  };

  const handleContinuar = async (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    const dados = new FormData(event.currentTarget);
    const nome = String(dados.get("nome")).trim();
    const email = String(dados.get("email")).trim();
    const celular = String(dados.get("celular")).replace(/\D/g, "");

    if (!nome) {
      setErro("Informe o seu nome.");
      return;
    }

    if (celular.length < 10) {
      setErro("Informe o celular completo, com DDD.");
      return;
    }

    await handlePagar({ nome, email, phone: celular });
  };

  if (carregando) {
    return <Verificando texto="Verificando sua sessão…" />;
  }

  if (!usuario) {
    return (
      <div className="grid gap-6">
        <form
          onSubmit={handleContinuar}
          onInput={handleInicioDados}
          className="grid gap-4"
        >
          <Input
            id="checkout-nome"
            label="Nome completo"
            icon={UserRound}
            type="text"
            name="nome"
            autoComplete="name"
            placeholder="Seu nome"
            required
          />
          <Input
            id="checkout-email"
            label="E-mail"
            icon={Mail}
            type="email"
            name="email"
            autoComplete="email"
            placeholder="voce@email.com"
            hint="O acesso ao e-book fica vinculado a este e-mail."
            required
          />
          <Input
            id="checkout-celular"
            label="Celular"
            icon={Smartphone}
            type="tel"
            inputMode="tel"
            name="celular"
            autoComplete="tel-national"
            onChange={(event) => {
              event.currentTarget.value = mascararTelefone(
                event.currentTarget.value,
              );
            }}
            placeholder="(11) 91234-5678"
            required
          />

          {erro && <FormAlert>{erro}</FormAlert>}

          <BotaoPagamento type="submit" enviando={enviando} className="mt-2" />
          <AvisoPagamento />
        </form>

        <p className="text-text3 text-center text-sm">
          Já tem conta?{" "}
          <AuthDialogLazy
            redirecionarPara={null}
            trigger={
              <button
                type="button"
                className="font-ui text-marca cursor-pointer font-bold underline-offset-4 hover:underline"
              >
                Entrar
              </button>
            }
          />
        </p>
      </div>
    );
  }

  if (jaComprou === null) {
    return <Verificando texto="Verificando suas compras…" />;
  }

  if (jaComprou) {
    return (
      <div className="grid gap-4">
        <p className="bg-marca/10 text-text1 ring-marca/30 flex items-start gap-3 rounded-lg p-4 text-sm ring-1">
          <BadgeCheck
            className="text-marca mt-0.5 size-4.5 shrink-0"
            aria-hidden="true"
          />
          Você já tem este e-book. Ele está disponível na sua Área do Usuário.
        </p>
        <CtaButton href="/perfil" className="w-full justify-center py-3.5">
          Ir para a Área do Usuário
          <ArrowRight
            className="size-4 transition-transform group-hover:translate-x-1"
            aria-hidden="true"
          />
        </CtaButton>
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      <div className="bg-fundo2 flex items-center gap-3 rounded-lg p-3 ring-1 ring-white/10">
        <Avatar className="ring-marca/40 ring-offset-fundo2 size-11 ring-2 ring-offset-2 after:border-white/10">
          <AvatarImage src={usuario.imageUrl ?? undefined} alt="" />
          <AvatarFallback
            aria-hidden="true"
            className="bg-cartao font-display text-marca text-base font-black italic"
          >
            {iniciais(usuario.nome)}
          </AvatarFallback>
        </Avatar>

        <div className="min-w-0">
          <p className="text-text3 text-xs">Comprando como</p>
          <p className="text-text1 text-sm font-semibold break-words">
            {usuario.nome}
          </p>
          <p className="text-text3 text-xs break-all">{usuario.email}</p>
        </div>
      </div>

      {erro && <FormAlert>{erro}</FormAlert>}

      <BotaoPagamento onClick={() => handlePagar()} enviando={enviando} />
      <AvisoPagamento />
    </div>
  );
}
