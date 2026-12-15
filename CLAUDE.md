# LowTec

Plataforma de vendas de produtos **low ticket**: e-books com prompts prontos para gerar imagens realistas com IA (a pessoa envia a própria foto e aplica o prompt). Desenvolvido pela **TecZed** (repo `TecZed-Solutions/lowtec`).

Produtos atuais, configurados em `frontend/src/config/product.ts` (`PRODUCTS`, chave = slug):

| Slug | Produto | Landing | Situação |
| --- | --- | --- | --- |
| `voce-em-100-versoes` | Você em 100 versões | `/` | No ar |
| `meu-ensaio-de-natal` | Meu ensaio de Natal | `/meu-ensaio-de-natal` | Em construção; ainda não cadastrado no banco |

Fluxo de negócio: **landing do produto** → **checkout próprio** `/<slug>/checkout` (logado ou como convidado) → pagamento na **InfinitePay** → **webhook** confirma na API → **`/compra-finalizada`** consulta o pedido e libera o download → **e-mail de compra** → **Área do Usuário** (`/perfil`) com os e-books comprados.

## Estrutura do monorepo

| Pasta | O que é | Stack |
| --- | --- | --- |
| `frontend/` | Landings, checkout, compra finalizada, login/cadastro, área do usuário | Next.js 16.3 (App Router), React 19, Tailwind v4, next-auth v4 (só para o Google) |
| `backend/` | API REST + worker de filas | Express 5, TypeScript (ESM), Prisma 7 + PostgreSQL, BullMQ + Redis |
| `lowtec.excalidraw` | Diagrama de arquitetura/fluxo (arquivo grande, não abrir inteiro) | — |

Cada pasta tem seu próprio `package.json` e `node_modules`; rode comandos dentro da pasta correspondente. O `frontend/CLAUDE.md` traz as regras específicas do frontend.

## Idioma e convenções gerais

- Interface, mensagens de erro da API, nomes de domínio e comentários em **português (pt-BR)**: `Usuario`, `Compra`, `Pagamento`, `Produto`. Código de infraestrutura segue inglês (`controller`, `service`, `middleware`).
- TypeScript `strict` nas duas pastas. Sem testes automatizados configurados.
- Commits curtos em português, descrevendo a etapa (ex.: "Proof Section", "Pixel e checkout de acordo com o produto").
- Nunca commitar `.env*` (só os `.env.example`). Não abrir os `.env` reais.

## Backend (`backend/`)

### Comandos

- `npm run dev` — API com `tsx watch src/server.ts`.
- `npm run worker` — worker das filas com `tsx watch worker/index.ts`. Rode junto com a API: sem ele, nenhum e-mail de compra nem evento da Meta é enviado.
- `npm run build` (tsc → `dist/`), `npm start` (`node dist/src/server.js`), `npm run start:worker` (`node dist/worker/index.js`).
- `postinstall` roda `npx prisma generate`. Depois de alterar o schema: `npx prisma generate` e `npx prisma migrate dev --name <nome>` (pasta `prisma/migrations`).
- O `seed` está comentado em `prisma.config.ts`.
- Não há ESLint nem Prettier instalados no backend. Valide com `npx tsc --noEmit`.

### Arquitetura

- ESM com `module: NodeNext`: **imports relativos precisam terminar em `.js`** (`import x from "./x.js"`), mesmo em arquivos `.ts`.
- `src/server.ts` espera o Redis ficar pronto (`aguardarRedis`, 10 s) e sobe o `src/app.ts`. O worker faz a mesma espera.
- `src/app.ts`: CORS restrito a `FRONTEND_URL` com `credentials: true`, morgan, `express.json`, `cookie-parser`, `trust proxy 1` (proxy reverso da Railway), `globalRateLimit`, rotas **na raiz, sem prefixo `/api`**, health check em `GET /`.
- **Rotas são autocarregadas** por `src/routes/index.ts`: para cada pasta em `src/modules/<nome>/` ele importa `<nome>.routes.ts` e monta o `default export` `{ path, router }`. Para criar um módulo novo, basta criar a pasta com `<nome>.routes.ts` exportando `{ path: "/<nome>", router }`; não edite `routes/index.ts`.
- Padrão por módulo: `*.routes.ts` → `*.controller.ts` (valida entrada, HTTP) → `*.service.ts` (regra de negócio e Prisma). Controllers e services são classes exportadas como instância (`export const xService = new XService()`). Funções auxiliares usadas pelos métodos ficam fora da classe, porque o Express chama os métodos sem `this`.
- Outras pastas:
  - `src/config/`: clientes externos (Prisma com adapter `pg`, Cloudflare R2 via S3 client, Redis/ioredis, Resend).
  - `src/integration/`: InfinitePay (link de pagamento e `payment_check`) e Meta (API de Conversões).
  - `src/middleware/`: `usuarioMiddleware`, `adminMiddleware`, upload (multer).
  - `src/queues/`: filas BullMQ `email` e `meta`.
  - `src/utils/`: `chaveDownload`, R2, cookie, e-mail (serviço + templates), rate limits, regex.
  - `src/types/`: DTOs e tipos de request autenticado.
  - `worker/`: processo separado (`index.ts`, `workers/`, `jobs/`) que consome as filas.
- Jobs: 8 tentativas com backoff exponencial a partir de 30 s; concluídos ficam 3 dias no Redis, falhos 30 dias.

### Módulos e rotas

| Módulo | Rotas |
| --- | --- |
| `usuario` | `GET /me` · `POST /registro` · `POST /verificar-email` · `PATCH /ativar-conta` · `POST /reenviar-ativacao` · `POST /login-local` · `POST /login-google` · `POST /logout` · `POST /enviar-reset-token` · `POST /verificar-reset-token` · `PATCH /atualizar-senha-token` · `PATCH /atualizar-senha` · `PATCH /atualizar-foto` · `PATCH /atualizar-perfil` |
| `pagamento` | `GET /todos` (logado) · `POST /create` (logado) · `POST /create-without-user` (convidado) · `POST /:id/status` · `POST /:id/download` |
| `compra` | `GET /todas` (logado; só pagamentos `PAID`) |
| `produto` | `POST /create` (admin) · `GET /:produtoId/download` (logado, exige compra paga) |
| `webhook` | `POST /infinitepay` |
| `admin` | `POST /verificar-factor` · `POST /login` · `POST /logout` · `GET /faturamento` · `GET /usuarios` · `GET /compras`. O `POST /create` está comentado (não reativar em produção). |

### Pagamento e entrega

1. **Criação:** `POST /pagamento/create` (logado) ou `/create-without-user` (convidado: usa a conta do e-mail informado, se existir, sem alterá-la; senão, cria uma conta sem senha). O backend cobra o preço do **banco** (`valor - discount`, enviado em **centavos** com `.mul(100)`), nunca o do frontend.
2. **Chave de download** (`utils/chaveDownload.ts`): chave aleatória base64url gerada na criação. Só o SHA-256 fica em `Pagamento.metadata.download`, com validade de 24 h. A chave em texto puro só viaja na URL de retorno: `INFINITEPAY_REDIRECT_URL` = `<frontend>/compra-finalizada`, com os parâmetros `pagamento` e `chave`.
3. **Webhook** (`POST /webhook/infinitepay`): confirma o pagamento na InfinitePay (`payment_check`) e confere o valor antes de marcar como `PAID`. A atualização é idempotente (só altera o que ainda não está `PAID`). Os jobs têm `jobId` fixo (`compra-confirmada-<id>` e `purchase-<id>`), então um webhook repetido não duplica e-mail nem evento.
4. **`/compra-finalizada`** (frontend) consulta `POST /pagamento/:id/status` com a chave. A resposta traz `status`, `total` e `itens` (`produtoId`, `nome`, `valor`); um pedido pode ter vários produtos. O download vem de `POST /pagamento/:id/download` (chave + `produtoId`) e só sai para pedido `PAID` que contenha o produto.
5. **Área do Usuário:** `GET /produto/:produtoId/download` para quem tem compra paga.
6. Os arquivos ficam no bucket **privado** do R2 (`R2_BUCKET_PRIVATE_NAME`). O download é uma URL assinada de 60 s com `Content-Disposition: attachment`. `Produto.downloadUrl` nunca vai para o cliente.

### Contas e autenticação

- Usuário: JWT no cookie `JWT_USUARIO` (7 dias, `httpOnly`, `sameSite: strict`, domínio `.lowtec.com.br` em produção, `secure` só com `NODE_ENV=production`). Login local + Google (`google-auth-library`; o frontend obtém o `id_token` com o next-auth e o backend emite o cookie).
- **Cadastro local:** exige confirmar o e-mail (`/confirmar-email?token=…` → `POST /usuario/verificar-email`). Login ou novo cadastro de uma conta não confirmada reenvia o link.
- **Conta criada no checkout** (convidado): não tem senha. O e-mail de compra leva o link de ativação (`/confirmar-email?token=…&tipo=ativacao` → `PATCH /usuario/ativar-conta`), onde a pessoa define a senha. A geração desse token no job do e-mail de compra deve ficar como está (decisão do dono do projeto).
- Links inválidos ou vencidos respondem com `codigo: "LINK_INVALIDO"` ou `"LINK_EXPIRADO"`, que o frontend usa para oferecer reenvio.
- **Google:** recusa e-mail não verificado no Google (403). Uma conta local **sem senha** (criada no checkout) é vinculada ao Google; uma conta com senha responde 409.
- **Redefinir senha:** código de 6 dígitos por e-mail; redefinir também confirma o e-mail da conta.
- Senha: mínimo 8 caracteres com maiúscula, minúscula e número (`utils/regex.ts`).
- Admin: JWT de 1 h no cookie `JWT_ADMIN` (cookie de 24 h) **mais** header `twoFactor` (6 dígitos, comparado com bcrypt). Um 2º fator errado **desativa a conta** do admin (`active: false`).

### Rate limits (`utils/rateLimit.service.ts`)

| Limite | Janela | Onde |
| --- | --- | --- |
| `globalRateLimit` 100 | 30 min | Todas as rotas |
| `loginRateLimit` 10 | 15 min | `login-local` |
| `restrictRateLimit` 10 | 1 h | Cadastro, confirmação/ativação, reenvio, reset de senha, troca de senha, rotas de login do admin |
| `pedidoRateLimit` 60 | 15 min | `/pagamento/:id/status` e `/:id/download` (o polling da compra finalizada) |
| `createPaymentRateLimit` 3 | 1 h | `/pagamento/create` e `/create-without-user` |

### Meta (API de Conversões)

O evento `Purchase` é enviado **só pelo servidor**, pelo worker, depois do webhook (`event_source_url` em `/compra-finalizada`). O frontend guarda o `fbclid` e as UTMs da URL de chegada e, ao criar o pagamento, envia esses dados (o `fbclid` já no formato `fbc`) junto com o cookie `_fbp`. Não há evento de cadastro (`CompleteRegistration` foi removido). Os eventos do navegador estão no `frontend/CLAUDE.md`.

### Modelo de dados (`prisma/models/*.prisma`, um arquivo por entidade)

`Usuario` (login LOCAL ou GOOGLE, verificação de e-mail, token de ativação/reset, avatar no R2) · `Produto` (`name`, `valor`, `discount`, `downloadUrl`) · `Pagamento` (`StatusPagamento` PENDING/PAID/FAILED/CANCELLED/REFUNDED, `MetodoPagamento` PIX/CREDIT_CARD/DEBIT_CARD, `GatewayPagamento` INFINITEPAY, `checkoutUrl`, `metadata` JSON) · `Compra` (item de um pagamento: usuário + produto + valor/desconto) · `Admin` (login + 2º fator).

Valores monetários são `Decimal(10,2)`: nunca converter para `number` antes da hora.

### Variáveis de ambiente (ver `backend/.env.example`)

- Geral: `PORT`, `NODE_ENV`, `DATABASE_URL`, `REDIS_URL`, `FRONTEND_URL` (CORS e links dos e-mails).
- Auth: `JWT_USUARIO`, `JWT_ADMIN`, `GOOGLE_CLIENT_ID`.
- E-mail: `RESEND_API_KEY`, `RESEND_FROM_EMAIL`.
- R2: `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_PUBLIC_NAME` (avatares), `R2_BUCKET_PRIVATE_NAME` (e-books), `R2_PUBLIC_URL`.
- InfinitePay: `INFINITEPAY_API_URL`, `INFINITEPAY_HANDLE`, `INFINITEPAY_API_KEY`, `INFINITEPAY_REDIRECT_URL` (`<frontend>/compra-finalizada`), `INFINITEPAY_WEBHOOK_URL` (`<api>/webhook/infinitepay`).
- Meta: `META_PIXEL_ID`, `META_CAPI_TOKEN`, `META_TEST_EVENT_CODE`.

## Pendências e problemas conhecidos

Verificados no código; trate antes de ir para produção ou ao mexer na área:

1. **Recuperação de senha:**
   - `/usuario/verificar-reset-token` não tem rate limit nem limite de tentativas por código;
   - `resetPasswordToken` é `@unique`: dois usuários com o mesmo código ao mesmo tempo geram erro 500;
   - um novo pedido de código fica bloqueado enquanto o código atual vale.
2. **Sessões abertas continuam válidas** depois de redefinir a senha (o JWT de 7 dias não é revogado).
3. `PATCH /usuario/atualizar-senha` não pede a senha atual.
4. `/usuario/login-google` não tem rate limit específico.
5. `restrictRateLimit` usa um contador só para todas as rotas em que está: 10 ações sensíveis por hora, somadas.
6. **Produtos em dev:** os dois produtos de `PRODUCTS` usam o mesmo id (intencional até o Natal ser cadastrado no banco). Por isso, uma compra do Natal aparece com a capa e a descrição do "Você em 100 versões". Ao cadastrar, atualizar o id e conferir que `valor`/`discount` do config batem com o banco.
7. Links de pagamento criados antes da troca de `/checkout/sucesso` para `/compra-finalizada` ainda devolvem para a rota antiga (404). O comprador recebe o e-mail de compra normalmente.
8. O `frontend/.env.example` traz `NEXT_PUBLIC_API_URL=…/api`, mas a API não tem prefixo `/api`.

## Como trabalhar neste repo

- Antes de mexer em Next.js, siga o aviso do `frontend/AGENTS.md`: esta versão tem breaking changes; consulte `frontend/node_modules/next/dist/docs/`.
- Mudanças de schema Prisma exigem `prisma generate` (e migration) antes de rodar o backend.
- Ao tocar em pagamento/auth, preserve as validações existentes e as mensagens em pt-BR; não afrouxe rate limits nem checagens de admin.
- Não rode migrations nem scripts contra um banco real sem confirmar qual `DATABASE_URL` está carregado. Para testar a API, prefira simular o Prisma/R2 em memória.
- Commit só quando o dono pedir.
