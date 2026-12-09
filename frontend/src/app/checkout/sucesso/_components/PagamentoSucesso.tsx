"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import {
  ArrowRight,
  CircleAlert,
  CircleCheck,
  Clock,
  ExternalLink,
  LoaderCircle,
  Mail,
  RotateCw,
  UserRound,
} from "lucide-react";

import BotaoDownload from "@/components/BotaoDownload";
import Button from "@/components/Button";
import CtaButton from "@/components/CtaButton";
import { PRODUCTS } from "@/config/product";
import { UsuarioContext } from "@/contexts/UsuarioContext";
import { useAuth } from "@/hooks/useAuth";
import { formatarMoeda } from "@/lib/utils";
import { pagamentoService } from "@/services/pagamento.service";
import capaEbook from "@public/Capa_Voce_Em_Cem_Versoes.png";

const PRODUCT = PRODUCTS["voce-em-100-versoes"];

type Status =
  "verificando" | "confirmado" | "pendente" | "encerrado" | "invalido";

const MAX_TENTATIVAS = 10;
const INTERVALO_MS = 3000;
const PREFIXO_CHAVE = "lowtec:pedido:";

function lerChaveSalva(pagamentoId: string | null) {
  if (!pagamentoId || typeof window === "undefined") return null;

  try {
    return sessionStorage.getItem(`${PREFIXO_CHAVE}${pagamentoId}`);
  } catch {
    return null;
  }
}

function salvarChave(pagamentoId: string, chave: string) {
  try {
    sessionStorage.setItem(`${PREFIXO_CHAVE}${pagamentoId}`, chave);
  } catch {}
}

function Titulo({ children }: { children: ReactNode }) {
  return (
    <h1 className="font-display text-text1 mt-6 text-3xl leading-none font-black tracking-tight italic">
      {children}
    </h1>
  );
}

function Descricao({ children }: { children: ReactNode }) {
  return <p className="text-text2 mt-3 text-sm">{children}</p>;
}

function ResumoPedido({
  pedido,
  comprovante,
}: {
  pedido: string | null;
  comprovante: string | null;
}) {
  return (
    <div className="bg-fundo2 mt-8 flex w-full items-center gap-4 rounded-lg p-4 text-left ring-1 ring-white/10">
      <Image
        src={capaEbook}
        alt=""
        width={1055}
        height={1491}
        sizes="3rem"
        className="h-auto w-12 shrink-0 rounded-r-sm ring-1 ring-white/10"
      />

      <div className="min-w-0 flex-1">
        <p className="text-text1 font-semibold">{PRODUCT.name}</p>
        <p className="text-text3 mt-0.5 text-xs">
          {pedido ? `Pedido #${pedido} · ` : ""}
          {formatarMoeda(PRODUCT.valor, PRODUCT.discount)}
        </p>
        {comprovante && (
          <a
            href={comprovante}
            target="_blank"
            rel="noopener noreferrer"
            className="font-ui text-marca mt-1.5 inline-flex items-center gap-1 text-xs font-bold underline-offset-4 hover:underline"
          >
            Ver comprovante
            <ExternalLink className="size-3" aria-hidden="true" />
            <span className="sr-only">(abre em nova aba)</span>
          </a>
        )}
      </div>
    </div>
  );
}

function LinkPerfil() {
  return (
    <Link
      href="/perfil"
      className="text-text1 inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/5 px-5 text-sm font-bold transition-colors hover:bg-white/10"
    >
      <UserRound className="size-4.5" aria-hidden="true" />
      Ir para a Área do Usuário
    </Link>
  );
}

function AvisoEmail() {
  return (
    <div className="bg-fundo2 flex w-full items-start gap-3 rounded-lg p-4 text-left ring-1 ring-white/10">
      <Mail
        className="text-marca mt-0.5 size-4.5 shrink-0"
        aria-hidden="true"
      />
      <div>
        <p className="text-text1 text-sm font-semibold">
          Para acessar depois, confira seu e-mail
        </p>
        <p className="text-text3 mt-1 text-xs leading-relaxed">
          Com o pagamento confirmado, você recebe no e-mail informado na compra
          um link para ativar sua conta e encontrar o e-book na Área do Usuário
          sempre que quiser.
        </p>
      </div>
    </div>
  );
}

export default function PagamentoSucesso({
  pagamentoId,
  chave: chaveUrl,
  comprovante,
}: {
  pagamentoId: string | null;
  chave: string | null;
  comprovante: string | null;
}) {
  const { usuario, carregando } = useAuth(UsuarioContext);
  const [chave] = useState(() => chaveUrl ?? lerChaveSalva(pagamentoId));
  const [status, setStatus] = useState<Status>(
    pagamentoId ? "verificando" : "invalido",
  );
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    if (!pagamentoId || !chaveUrl) return;

    salvarChave(pagamentoId, chaveUrl);

    const url = new URL(window.location.href);
    url.searchParams.delete("chave");
    window.history.replaceState(null, "", url);
  }, [pagamentoId, chaveUrl]);

  useEffect(() => {
    if (!pagamentoId || status !== "verificando") return;

    let ativo = true;

    const timer = setTimeout(
      async () => {
        if (!chave) {
          setStatus("invalido");
          return;
        }

        const resultado = await pagamentoService.consultarStatusPagamento({
          pagamentoId,
          chave,
        });
        if (!ativo) return;

        if (typeof resultado !== "string") {
          if (resultado.message) {
            setStatus("invalido");
            return;
          }
        } else if (resultado === "PAID") {
          setStatus("confirmado");
          return;
        } else if (["FAILED", "CANCELLED", "REFUNDED"].includes(resultado)) {
          setStatus("encerrado");
          return;
        }

        if (tentativa + 1 >= MAX_TENTATIVAS) {
          setStatus("pendente");
        } else {
          setTentativa(tentativa + 1);
        }
      },
      tentativa === 0 ? 0 : INTERVALO_MS,
    );

    return () => {
      ativo = false;
      clearTimeout(timer);
    };
  }, [pagamentoId, chave, status, tentativa]);

  const verificarNovamente = () => {
    setTentativa(0);
    setStatus("verificando");
  };

  const resumo = (
    <ResumoPedido
      pedido={pagamentoId?.slice(0, 8).toUpperCase() ?? null}
      comprovante={comprovante}
    />
  );

  const acessoPosterior = carregando ? null : usuario ? (
    <LinkPerfil />
  ) : (
    <AvisoEmail />
  );

  if (status === "verificando") {
    return (
      <div role="status" className="flex flex-col items-center text-center">
        <LoaderCircle
          className="text-marca size-10 animate-spin"
          aria-hidden="true"
        />
        <Titulo>Confirmando seu pagamento</Titulo>
        <Descricao>
          A InfinitePay está nos avisando sobre a sua compra. Isso costuma levar
          poucos segundos.
        </Descricao>
        {resumo}
      </div>
    );
  }

  if (status === "invalido") {
    return (
      <div
        aria-live="polite"
        className="flex flex-col items-center text-center"
      >
        <span className="flex size-14 items-center justify-center rounded-full bg-amber-400/10 text-amber-300">
          <CircleAlert className="size-7" aria-hidden="true" />
        </span>
        <Titulo>Link inválido ou expirado</Titulo>
        <Descricao>
          Não conseguimos abrir este pedido por aqui. Se você concluiu o
          pagamento, o acesso ao e-book está no e-mail informado na compra.
        </Descricao>
        {usuario && (
          <div className="mt-8 w-full">
            <LinkPerfil />
          </div>
        )}
      </div>
    );
  }

  if (status === "encerrado") {
    return (
      <div
        aria-live="polite"
        className="flex flex-col items-center text-center"
      >
        <span className="flex size-14 items-center justify-center rounded-full bg-amber-400/10 text-amber-300">
          <CircleAlert className="size-7" aria-hidden="true" />
        </span>
        <Titulo>Pedido não concluído</Titulo>
        <Descricao>
          A InfinitePay não aprovou este pagamento ou ele foi cancelado. Se
          quiser, você pode fazer uma nova compra.
        </Descricao>
        {resumo}
        <CtaButton
          href="/voce-em-100-versoes/checkout"
          className="mt-8 w-full justify-center py-3.5"
        >
          Tentar novamente
          <ArrowRight
            className="size-4 transition-transform group-hover:translate-x-1"
            aria-hidden="true"
          />
        </CtaButton>
      </div>
    );
  }

  if (status === "pendente") {
    return (
      <div
        aria-live="polite"
        className="flex flex-col items-center text-center"
      >
        <span className="flex size-14 items-center justify-center rounded-full bg-amber-400/10 text-amber-300">
          <Clock className="size-7" aria-hidden="true" />
        </span>
        <Titulo>Pagamento em confirmação</Titulo>
        <Descricao>
          Ainda não recebemos a confirmação da InfinitePay. Isso pode levar
          alguns minutos. Mantenha esta página aberta e verifique novamente.
        </Descricao>
        {resumo}
        <div className="mt-8 grid w-full gap-3">
          <Button
            variant="secondary"
            icon={RotateCw}
            onClick={verificarNovamente}
            className="w-full"
          >
            Verificar novamente
          </Button>
          {acessoPosterior}
        </div>
      </div>
    );
  }

  return (
    <div aria-live="polite" className="flex flex-col items-center text-center">
      <span className="bg-marca/10 text-marca ring-marca/30 flex size-14 items-center justify-center rounded-full ring-1">
        <CircleCheck className="size-7" aria-hidden="true" />
      </span>
      <Titulo>
        Pagamento{" "}
        <span className="from-marca to-text1 bg-linear-to-r bg-clip-text pr-1 text-transparent">
          confirmado!
        </span>
      </Titulo>
      <Descricao>Seu e-book já está liberado. Baixe agora mesmo.</Descricao>
      {resumo}
      <div className="mt-8 grid w-full gap-3">
        {pagamentoId && chave && (
          <BotaoDownload
            produtoId={PRODUCT.id}
            acesso={{ pagamentoId, chave }}
          />
        )}
        {acessoPosterior}
      </div>
    </div>
  );
}
