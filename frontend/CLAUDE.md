@AGENTS.md

# LowTec — Frontend

Landings, checkout, compra finalizada, login/cadastro e Área do Usuário da LowTec. O contexto do negócio, do backend e dos fluxos de pagamento e conta está em `../CLAUDE.md`. Todas as chamadas vão para a API do `../backend`.

## Comandos

- `npm run dev` — servidor de desenvolvimento (http://localhost:3000)
- `npm run build` / `npm start` — build e execução de produção
- `npm run lint` — ESLint (`eslint-config-next` core-web-vitals + typescript)
- Não há testes. Valide com `npm run lint` e `npm run build` (o build roda o type-check).
- No Windows a cópia de trabalho está em CRLF: confira a formatação com `npx prettier --end-of-line auto --check <arquivos>`.
- Hoje o `npm run lint` já falha com 6 erros e 4 avisos que vêm de antes (ver Pendências). Compare com essa base antes de concluir que algo quebrou.

## Stack

Next.js **16.3** (App Router, `src/`), React **19.2** com **React Compiler ligado** (`reactCompiler: true`; não adicione `useMemo`/`useCallback` por reflexo), TypeScript strict, Tailwind **v4** (sem `tailwind.config`; tema em `globals.css`), `framer-motion`/`motion`, `lucide-react`, `embla-carousel`, `react-compare-slider`, `cobe`, `sonner`, shadcn (style `base-nova`, primitivos `@base-ui/react`, registry extra `@magicui`). Aliases `@/*` → `src/*` e `@public/*` → `public/*`. Prettier com `prettier-plugin-tailwindcss` (classes ordenadas automaticamente).

- **Sessão:** quem manda é o cookie `httpOnly` `JWT_USUARIO`, emitido pelo backend. O `next-auth` v4 serve só para o login com Google: a rota `app/api/auth/[...nextauth]` pega o `id_token` e o envia para `/usuario/login-google`.
- `jose` só decodifica o JWT no `proxy.ts` (sem validar a assinatura; a API valida).

## Next.js 16: atenção

Conforme o `AGENTS.md`, não confie na memória sobre o Next. Leia o guia relevante em `node_modules/next/dist/docs/01-app/` antes de escrever código. A convenção `middleware` virou `proxy` nesta versão (`src/proxy.ts`).

## Rotas

| Rota | O que é |
| --- | --- |
| `/` | Landing do "Você em 100 versões": Hero, Proof, Problem, Solution, Testimonials, Faq, Offer + Footer |
| `/meu-ensaio-de-natal` | Landing do Natal (em construção). O `layout.tsx` aplica o tema `tema-natal` (`tema.css`) e tem Header próprio |
| `/[slug]/checkout` | Checkout de qualquer produto de `PRODUCTS`. SSG com `generateStaticParams` e `dynamicParams = false`: slug fora do config dá 404. Não existe `/checkout` sozinho |
| `/compra-finalizada` | Retorno da InfinitePay (`?pagamento=<id>&chave=<chave>`). Página genérica para qualquer produto |
| `/confirmar-email` | Confirmação de cadastro; com `tipo=ativacao`, ativação da conta criada no checkout (define a senha) |
| `/entrar/google` | Conclui o login com Google e mostra os erros (ex.: `erro=email-nao-verificado`) |
| `/recuperar-senha` | Código por e-mail + nova senha |
| `/perfil` | Área do Usuário. Protegida pelo `proxy.ts`: sem sessão válida, redireciona para `/?entrar=1`, que abre o login |
| `/termos-e-privacidade` | Termos de uso e política de privacidade |

`robots.ts` bloqueia `/api/`, `/perfil`, `/*/checkout`, `/compra-finalizada`, `/entrar`, `/confirmar-email` e `/recuperar-senha`. O `sitemap.ts` lista `/` e os termos.

## Estrutura

```
src/
  app/                  # rotas (acima); seções e peças privadas de cada rota em `_components/`
  components/           # Header, Footer, CtaButton, Button, Input, EbookCover, BotaoDownload, MetaPixel, LembrarProduto…
    auth/               # AuthDialog (+ Lazy), troca de senha, edição de perfil, AuthPageShell
    hero/ problem/ testimonials/ faq/   # peças de uma seção da landing principal
    ui/                 # primitivos shadcn/magicui
  config/               # product.ts (PRODUCTS), site.ts, navigation.ts, contacts.ts, legal.ts
  constants/            # textos e dados das seções (offer, faq, problem, solution, testimonials, legal, pagamento)
  contexts/             # UsuarioContext (sessão, no layout raiz), DashboardContext (compras e pagamentos do /perfil)
  hooks/                # useAuth(contexto), useCheckoutRecente, useMask
  lib/                  # meta-pixel, produto-recente, motion, masks, utils (moeda, datas, senha)
  services/             # um service por módulo da API (classes exportadas como instância)
  types/                # tipos das respostas da API e do pixel
  mock/                 # dados de exemplo; sem uso no código
  proxy.ts
public/                 # capas, logos, imagens do Proof/showcase, `meu-ensaio-de-natal/`
```

- **Services:** usam `process.env.NEXT_PUBLIC_API_URL` como base e sempre `credentials: "include"`. Em erro, devolvem um `ApiError` (`types/error.ts`) em vez de lançar exceção.
- **Contexts:** consuma com `useAuth(UsuarioContext)` / `useAuth(DashboardContext)`. Não crie Context para estado do navegador que muda pouco (ex.: último produto visto): use um hook com `useSyncExternalStore`, como o `useCheckoutRecente`.
- Novas seções da landing: criar em `app/_components/<Secao>.tsx` com `<section id=… aria-labelledby=…>` e registrar em `app/page.tsx`. Peças usadas por uma única seção ficam em `components/<secao>/`.

## Produtos (`config/product.ts`)

`PRODUCTS` é a fonte única dos produtos no frontend, com a chave igual ao slug da URL. Cada produto tem `id` (o mesmo do banco), `name`, `valor` e `discount` (strings; precisam bater com o banco, que é quem cobra), `landing`, e os opcionais `tema`, `capa`, `descricao` e `inclusos`.

- `produtoPorId(id)` acha o produto (com o `slug`) a partir de um id da API. Use para capa, descrição e link do checkout em telas que recebem só o id (compra finalizada, Área do Usuário).
- Um produto que a API devolve e ainda não está no config precisa continuar funcionando: capa genérica (`EbookCover` sem `capa`), sem descrição, e "Tentar novamente" leva para `/`.
- Produto novo: adicionar em `PRODUCTS` com o id do banco e criar a landing. O checkout, o pixel (`PageView` na landing), a compra finalizada e o perfil passam a funcionar sem outras mudanças.
- Em dev, os dois produtos usam o mesmo id de propósito, até o Natal ser cadastrado no banco. Não "corrija" isso sem o dono pedir.

## Fluxos que dependem do navegador

- **Pixel da Meta** (`lib/meta-pixel.ts` + `components/MetaPixel.tsx`, no layout raiz):
  - `PageView` só nas landings (a lista sai do `landing` de cada produto);
  - `InitiateCheckout` e `InitiateRegistration` no checkout.
  - Esses eventos são **únicos por sessão**: ficam no `sessionStorage`, chave `lowtec:pixel:eventos`, separados **só pelo nome do evento**, de propósito. Quem abre dois checkouts gera um `InitiateCheckout` só.
  - O `Purchase` é enviado só pelo backend.
  - O `MetaPixel` também guarda o `fbclid` e as UTMs da URL de chegada, que o checkout envia junto ao criar o pagamento.
- **Último produto visto:**
  - `LembrarProduto` (nas duas landings e no checkout) grava o slug no `localStorage`, chave `lowtec:produto`.
  - O `useCheckoutRecente` devolve `/<slug>/checkout`, ou `/` se não houver produto salvo ou ele não estiver em `PRODUCTS`.
  - O `ConfirmarEmail` usa esse destino depois do login. A ativação de conta do checkout vai para `/perfil`.
- **Compra finalizada:**
  - guarda a `chave` no `sessionStorage` (`lowtec:pedido:<id>`) e a remove da URL;
  - consulta o pedido até 10 vezes, a cada 3 s;
  - mostra um botão de download por item do pedido.
  - Só o 404 da API (`codigo: "LINK_INVALIDO"`) invalida o link; outros erros contam como tentativa.

## Design system

Tema escuro. Use **os tokens do projeto**, não cores soltas:

| Token (Tailwind) | Valor padrão | Uso |
| --- | --- | --- |
| `marca` / `marca1` | `#49e510` / `#206607` | CTA, destaques, foco, brilhos |
| `fundo` / `fundo2` | `#050505` / `#0b0b0b` | fundo de seção |
| `cartao` | `#121212` | cards, terminal |
| `text1` / `text2` / `text3` | `#f5f5f5` / `#b8b8b8` / `#929292` | texto principal / secundário / apagado |

- Ex.: `bg-fundo text-text1`, `text-text2`, `bg-marca/15`, `border-marca/40`. Os tokens padrão do shadcn (`background`, `primary`, `muted`…) existem em `:root`/`.dark`, mas o site **não** usa `.dark`; ele pinta direto com os tokens acima.
- **Temas por produto:** o Natal sobrescreve as mesmas variáveis em `meu-ensaio-de-natal/tema.css` (`:root:has(.tema-natal)`; `marca` vermelho `#ff3b47`, `cartao` verde-escuro). Os componentes continuam usando `marca`, `cartao` etc.; não use cores fixas de um produto.
- **Fontes:** `font-display` e `font-sans` = Geist (títulos, geralmente `font-black italic tracking-tight`); `font-ui` = Chivo (botões), que também é a fonte do `body`. Títulos usam `clamp()` fluido.

Padrões recorrentes a manter:
- **CTA:** `components/CtaButton.tsx` (link verde inclinado, `-skew-x-12` com conteúdo `skew-x-12`, sombra neon). Os CTAs de compra apontam para `/<slug>/checkout` (`checkoutHref` em `constants/offer.ts`, `navigation.ts`).
- Seções: `mx-auto max-w-7xl px-6`, separador `border-t border-dashed border-marca/15`, decoração com `aria-hidden`.
- Animações via variants de `lib/motion.ts`; respeitar `prefers-reduced-motion` (como em `HeroPattern` e `ProductShowcase`).
- Server Component por padrão; `"use client"` só onde há estado, efeito, APIs do navegador ou framer-motion.
- Ler `localStorage`/`sessionStorage` na renderização: usar `useSyncExternalStore` com valor de servidor, não `useState` + `useEffect`.
- Acessibilidade: `aria-labelledby` nas seções, `alt` nas imagens de conteúdo, `focus-visible` já global (outline `marca`).
- Todo texto visível em **pt-BR**, tom direto e voltado à conversão.

## Conteúdo do produto

Todo prompt de exemplo começa com **"Mantenha o rosto da foto enviada."** e descreve câmera/lente, pose, luz, fundo e acabamento. Não invente números, depoimentos, preço ou garantias: peça os dados reais ao dono do produto.

## Variáveis de ambiente (ver `.env.example`)

- `NEXT_PUBLIC_API_URL`: URL da API, **sem** `/api` (o backend monta as rotas na raiz). O `.env.example` ainda traz `/api`.
- `NEXT_PUBLIC_META_PIXEL_ID`.
- `GOOGLE_CLIENT_ID` (o mesmo do backend) e `GOOGLE_CLIENT_SECRET`.
- O next-auth v4 também lê `NEXTAUTH_URL` e `NEXTAUTH_SECRET` do ambiente (o segredo é obrigatório em produção); não estão no `.env.example`.

## Pendências e problemas conhecidos

1. **Lint:**
   - 6 erros `react-hooks/set-state-in-effect`, em `components/hero/ProductShowcase.tsx` e em `components/ui/` (`animated-grid-pattern`, `carousel`, `light-rays`, `terminal`);
   - 4 imports sem uso (`Image`, `Link`) em `app/perfil/page.tsx` e `PerfilDashboard.tsx`.
2. **NextAuth:** o `maxAge` do cookie em `app/api/auth/[...nextauth]/route.ts` está em milissegundos (`7 * 24 * 60 * 60 * 1000`); a opção espera segundos.
3. **Landing do Natal incompleta:**
   - só tem o Hero;
   - o `ProductShowcase` dela usa as imagens de `public/prompt-showcase/` do outro e-book;
   - não está no `sitemap.ts`.
4. No checkout, o logo leva para `/` em qualquer produto, em vez da `landing` do produto.
5. No modo "Ativar minha conta" do `AuthDialog`, a tela seguinte diz "Enviado para {e-mail}" mesmo quando a API não envia nada (a resposta dessa rota é genérica de propósito).
6. `lib/utils.ts` reexporta `cn` do pacote `cn`, não do padrão `clsx` + `tailwind-merge` que os componentes shadcn assumem. Conflitos de classes Tailwind podem não ser resolvidos como esperado.

## Regras de trabalho

- Reutilize os componentes de `components/ui` antes de criar novos; para adicionar do shadcn/magicui use `npx shadcn@latest add <nome>` / `@magicui/<nome>` (config em `components.json`).
- Imagens de conteúdo com `next/image` e dimensões explícitas; novos assets em `public/`.
- Mantenha edições pequenas e no estilo existente (Prettier + Tailwind ordenado). Não reescreva arquivos inteiros por formatação (há aviso de CRLF/LF no Windows).
- Não mexa no bloco do `AGENTS.md`: o `next dev` o recria.
