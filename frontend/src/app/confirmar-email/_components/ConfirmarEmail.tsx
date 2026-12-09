"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowRight,
  CircleAlert,
  CircleCheck,
  DoorOpen,
  KeyRound,
  LoaderCircle,
  Mail,
  MailCheck,
} from "lucide-react";

import AuthDialog from "@/components/auth/AuthDialog";
import Button from "@/components/Button";
import FormAlert from "@/components/FormAlert";
import Input from "@/components/Input";
import { useCheckoutRecente } from "@/hooks/useCheckoutRecente";
import { MENSAGEM_SENHA, senhaValida } from "@/lib/utils";
import { usuarioService } from "@/services/usuario.service";
import type { ApiError } from "@/types/error";

type Estado =
  | { tipo: "carregando" }
  | { tipo: "formulario" }
  | { tipo: "sucesso" }
  | { tipo: "reenviado"; mensagem: string }
  | { tipo: "erro"; mensagem: string };

// Erros do link viram uma tela própria. O link expirado já foi reenviado pelo
// backend. Os demais erros (rede, servidor) retornam null e ficam como alerta
// no formulário, para a pessoa tentar de novo sem perder o que digitou.
function estadoDoErro(erro: ApiError): Estado | null {
  if (erro.codigo === "LINK_EXPIRADO") {
    return { tipo: "reenviado", mensagem: erro.message };
  }

  if (erro.codigo === "LINK_INVALIDO") {
    return { tipo: "erro", mensagem: erro.message };
  }

  return null;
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

export default function ConfirmarEmail({
  token,
  ativacao,
}: {
  token: string | null;
  ativacao: boolean;
}) {
  const [estado, setEstado] = useState<Estado>(() => {
    if (!token) {
      return {
        tipo: "erro",
        mensagem: ativacao
          ? "Link de ativação inválido ou incompleto."
          : "Link de confirmação inválido ou incompleto.",
      };
    }

    return ativacao ? { tipo: "formulario" } : { tipo: "carregando" };
  });
  const [erroFormulario, setErroFormulario] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const checkout = useCheckoutRecente();

  const confirmacaoEnviada = useRef(false);

  // Cadastro normal: confirma assim que a página abre. A ativação espera a senha.
  useEffect(() => {
    if (!token || ativacao || confirmacaoEnviada.current) return;
    confirmacaoEnviada.current = true;

    usuarioService.verificarEmail(token).then((resultado) => {
      setEstado(
        typeof resultado === "string"
          ? { tipo: "sucesso" }
          : (estadoDoErro(resultado) ?? {
              tipo: "erro",
              mensagem: resultado.message,
            }),
      );
    });
  }, [token, ativacao]);

  const handleAtivar = async (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!token) return;

    const dados = new FormData(event.currentTarget);
    const senha = String(dados.get("senha"));
    const confirmarSenha = String(dados.get("confirmarSenha"));

    if (!senhaValida(senha)) {
      setErroFormulario(MENSAGEM_SENHA);
      return;
    }

    if (senha !== confirmarSenha) {
      setErroFormulario("As senhas não coincidem.");
      return;
    }

    setErroFormulario(null);
    setEnviando(true);
    const resultado = await usuarioService.ativarConta(
      token,
      senha,
      confirmarSenha,
    );
    setEnviando(false);

    if (typeof resultado === "string") {
      setEstado({ tipo: "sucesso" });
      return;
    }

    const proximoEstado = estadoDoErro(resultado);

    if (proximoEstado) {
      setEstado(proximoEstado);
      return;
    }

    setErroFormulario(resultado.message);
  };

  const handleReenviar = async (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    const email = String(new FormData(event.currentTarget).get("email")).trim();

    setErroFormulario(null);
    setEnviando(true);
    const resultado = await usuarioService.reenviarAtivacao(email);
    setEnviando(false);

    if (typeof resultado !== "string") {
      setErroFormulario(resultado.message);
      return;
    }

    setEstado({ tipo: "reenviado", mensagem: resultado });
  };

  if (estado.tipo === "formulario") {
    return (
      <div className="grid gap-6">
        <header className="text-center">
          <h1 className="font-display text-text1 text-3xl leading-none font-black tracking-tight italic">
            Ative sua conta
          </h1>
          <p className="text-text2 mt-3 text-sm">
            Crie uma senha para acessar a Área do Usuário e o seu e-book quando
            quiser.
          </p>
        </header>

        <form onSubmit={handleAtivar} className="grid gap-4">
          <Input
            id="ativar-senha"
            label="Senha"
            icon={KeyRound}
            isPassword
            name="senha"
            autoComplete="new-password"
            placeholder="Crie uma senha"
            minLength={8}
            hint="Mínimo de 8 caracteres, com letra maiúscula, minúscula e número."
            autoFocus
            required
          />
          <Input
            id="ativar-confirmar-senha"
            label="Confirmar senha"
            icon={KeyRound}
            isPassword
            name="confirmarSenha"
            autoComplete="new-password"
            placeholder="Repita a senha"
            minLength={8}
            required
          />
          {erroFormulario && <FormAlert>{erroFormulario}</FormAlert>}
          <Button
            type="submit"
            isLoading={enviando}
            className="mt-2 w-full py-3.5"
          >
            Ativar minha conta
            <ArrowRight
              className="size-4 transition-transform group-hover:translate-x-1"
              aria-hidden="true"
            />
          </Button>
        </form>
      </div>
    );
  }

  return (
    <div aria-live="polite" className="flex flex-col items-center text-center">
      {estado.tipo === "carregando" && (
        <>
          <LoaderCircle
            className="text-marca size-10 animate-spin"
            aria-hidden="true"
          />
          <Titulo>Confirmando seu e-mail</Titulo>
          <Descricao>Só um instante…</Descricao>
        </>
      )}

      {estado.tipo === "sucesso" && (
        <>
          <span className="bg-marca/10 text-marca flex size-14 items-center justify-center rounded-full">
            {ativacao ? (
              <CircleCheck className="size-7" aria-hidden="true" />
            ) : (
              <MailCheck className="size-7" aria-hidden="true" />
            )}
          </span>
          <Titulo>{ativacao ? "Conta ativada" : "E-mail confirmado"}</Titulo>
          <Descricao>
            {ativacao
              ? "Sua senha foi criada. Entre com seu e-mail e a nova senha para acessar o seu e-book."
              : "Sua conta está ativa. Entre para finalizar a compra do seu e-book."}
          </Descricao>
          <div className="mt-8 w-full">
            <AuthDialog redirecionarPara={ativacao ? "/perfil" : checkout} />
          </div>
        </>
      )}

      {estado.tipo === "reenviado" && (
        <>
          <span className="bg-marca/10 text-marca flex size-14 items-center justify-center rounded-full">
            <Mail className="size-7" aria-hidden="true" />
          </span>
          <Titulo>Confira seu e-mail</Titulo>
          <Descricao>{estado.mensagem}</Descricao>
          <p className="text-text3 mt-2 text-sm">
            O novo link vale por 24 horas. Se não encontrar o e-mail, confira
            também a caixa de spam.
          </p>
        </>
      )}

      {estado.tipo === "erro" && (
        <>
          <span className="flex size-14 items-center justify-center rounded-full bg-red-500/10 text-red-400">
            <CircleAlert className="size-7" aria-hidden="true" />
          </span>
          <Titulo>
            {ativacao
              ? "Não foi possível ativar"
              : "Não foi possível confirmar"}
          </Titulo>
          <Descricao>{estado.mensagem}</Descricao>

          {ativacao ? (
            <>
              <form
                onSubmit={handleReenviar}
                className="mt-8 grid w-full gap-4 text-left"
              >
                <p className="text-text3 text-center text-sm">
                  Informe o e-mail usado na compra para receber um novo link de
                  ativação.
                </p>
                <Input
                  id="reenviar-email"
                  label="E-mail"
                  icon={Mail}
                  type="email"
                  name="email"
                  autoComplete="email"
                  placeholder="voce@email.com"
                  required
                />
                {erroFormulario && <FormAlert>{erroFormulario}</FormAlert>}
                <Button
                  type="submit"
                  isLoading={enviando}
                  className="mt-2 w-full py-3.5"
                >
                  Enviar novo link
                </Button>
              </form>

              <div className="mt-6 w-full">
                <AuthDialog
                  trigger={
                    <Button
                      variant="secondary"
                      icon={DoorOpen}
                      className="w-full"
                    >
                      Já ativei minha conta
                    </Button>
                  }
                />
              </div>
            </>
          ) : (
            <>
              <p className="text-text3 mt-2 text-sm">
                Se você já confirmou seu e-mail, é só entrar. Se pediu um novo
                link, use o do e-mail mais recente.
              </p>
              <div className="mt-8">
                <AuthDialog redirecionarPara={checkout} />
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
