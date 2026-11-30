# Bússola.dev

Sua trilha de carreira em tecnologia, conectada à sua região: roadmap de estudos com cursos, empresas, eventos e comunidades perto de você.

O app tem a landing page, cadastro e login (NextAuth), perfil e roadmaps com progresso por tópico e conteúdo regional. Os roadmaps e o perfil exigem login.

## Stack

- [Next.js 16](https://nextjs.org/) (App Router) + React 19 + TypeScript
- [Tailwind CSS 4](https://tailwindcss.com/)
- [PostgreSQL](https://www.postgresql.org/) com [Prisma 7](https://www.prisma.io/) (driver adapter `@prisma/adapter-pg`)
- [NextAuth.js v4](https://next-auth.js.org/) com login por e-mail e senha (hash com `bcryptjs`)
- [Upstash Redis](https://upstash.com/) para rate limit do cadastro
- [Zod](https://zod.dev/) para validação

## Pré-requisitos

- **Node.js 20.9 ou superior** (exigência do Next 16) e npm
- Um banco **PostgreSQL**, local ou na nuvem (Neon, Render, Railway…)
- Um banco **Upstash Redis**, que tem plano gratuito, para o rate limit do `POST /api/auth/register`

## Rodando localmente

### 1. Clonar

```bash
git clone https://github.com/joaorv/Bussola.dev.git
cd Bussola.dev
```

### 2. Criar o `.env`

Crie um arquivo `.env` na raiz do projeto. Ele está no `.gitignore` e **nunca deve ser commitado**.

```env
# PostgreSQL
DATABASE_URL="postgresql://usuario:senha@localhost:5432/bussola_dev"

# NextAuth
NEXTAUTH_SECRET="gere-uma-chave-aleatoria"
NEXTAUTH_URL="http://localhost:3000"

# Upstash Redis (rate limit do cadastro)
UPSTASH_REDIS_REST_URL="https://xxxx.upstash.io"
UPSTASH_REDIS_REST_TOKEN="xxxx"

# Opcional: data a partir da qual o cron envia o e-mail de lançamento
# NEXT_PUBLIC_LAUNCH_DATE="2026-11-30T00:00:00-03:00"

# E-mail de lançamento (Gmail + Vercel Cron)
GMAIL_USER="seuemail@gmail.com"
GMAIL_APP_PASSWORD="xxxx xxxx xxxx xxxx"
CRON_SECRET="gere-uma-chave-aleatoria"
```

| Variável | Obrigatória | Para que serve |
| --- | --- | --- |
| `DATABASE_URL` | Sim | Connection string do PostgreSQL. É usada pelo app e pelo Prisma CLI. |
| `NEXTAUTH_SECRET` | Sim | Chave que assina o JWT da sessão. Gere com `openssl rand -base64 32` ou `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`. |
| `NEXTAUTH_URL` | Sim | URL pública do app. Em dev, `http://localhost:3000`. |
| `UPSTASH_REDIS_REST_URL` | Sim | URL REST do Redis, no painel do Upstash. Sem ela, o `POST /api/auth/register` falha. |
| `UPSTASH_REDIS_REST_TOKEN` | Sim | Token REST do Redis, no mesmo painel. |
| `NEXT_PUBLIC_LAUNCH_DATE` | Não | Data do lançamento em ISO 8601 com fuso, usada pelo cron do e-mail de lançamento. O padrão fica em `src/lib/launch.ts`. |
| `GMAIL_USER` | Para o e-mail de lançamento | Conta Gmail que envia o e-mail de lançamento para a antiga lista de espera. |
| `GMAIL_APP_PASSWORD` | Para o e-mail de lançamento | [Senha de app](https://myaccount.google.com/apppasswords) dessa conta (exige verificação em duas etapas). Não é a senha normal do Gmail. |
| `CRON_SECRET` | Para o e-mail de lançamento | Protege `GET /api/cron/lancamento`. A Vercel envia esse valor automaticamente no cron; na mão, mande `Authorization: Bearer <CRON_SECRET>`. |

### E-mail de lançamento

O `vercel.json` agenda `GET /api/cron/lancamento` todo dia às 03:00 UTC (00:00 em Brasília). Antes da data de lançamento a rota não faz nada; a partir dela, envia o e-mail para cada lead da antiga lista de espera que ainda não recebeu e marca `emailLancamentoEnviadoEm`, então ninguém recebe duas vezes.

```bash
# E-mail de teste só para você (não mexe no banco)
curl -H "Authorization: Bearer $CRON_SECRET" "https://seu-site/api/cron/lancamento?para=voce@gmail.com"

# Disparo manual para a lista toda, mesmo antes da data
curl -H "Authorization: Bearer $CRON_SECRET" "https://seu-site/api/cron/lancamento?forcar=1"
```

### 3. Instalar as dependências

```bash
npm install
```

O `postinstall` roda `prisma generate`, que gera o client em `src/generated/prisma`, uma pasta que não é versionada.

### 4. Aplicar as migrations

```bash
npx prisma migrate deploy
```

Esse comando cria as tabelas `Lead`, `User`, `ProgressoTopico`, `Roadmap`, `Etapa`, `Topico` e `ConteudoRegional` no banco do `DATABASE_URL`. Na Vercel isso é automático: o script `vercel-build` roda `prisma migrate deploy` antes do `next build`, só nos deploys de produção. Se você for **alterar o schema**, use `npx prisma migrate dev --name descricao-da-mudanca`, que gera uma migration nova.

### 4.1. Popular os roadmaps

```bash
npx prisma db seed
```

Lê `src/data/roadmaps.json` e preenche as tabelas `Roadmap`, `Etapa` e `Topico`. Pode rodar quantas vezes quiser: os ids são os slugs do JSON, então o seed atualiza o que mudou e remove do banco o que saiu do arquivo. Para mudar o conteúdo de uma trilha, edite o JSON e rode o seed de novo.

### 5. Subir o servidor

```bash
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000).

## Scripts

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento com hot reload |
| `npm run build` | Build de produção |
| `npm run start` | Sobe o build de produção (rode `build` antes) |
| `npm run lint` | ESLint |
| `npx prisma studio` | Interface web para ver e editar o banco |

## Autenticação

A configuração fica em [`src/lib/auth.ts`](src/lib/auth.ts), e as rotas do NextAuth ficam em `/api/auth/*`.

- **Provider:** credenciais (e-mail e senha). O e-mail é normalizado para minúsculas, e a senha é conferida contra o `senhaHash` (bcrypt, custo `BCRYPT_COST`) da tabela `User`.
- **Sessão:** JWT em cookie, sem tabela de sessão. O `id` do usuário vai para `session.user.id`, com os tipos em [`src/types/next-auth.d.ts`](src/types/next-auth.d.ts).
- **Página de login:** `/login`.
- **Cadastro:** a tela fica em `/cadastro` e envia para `POST /api/auth/register`. O formulário valida nome, e-mail, senha (mínimo de 8 caracteres), confirmação de senha e aceite dos termos antes de enviar, mostra os erros embaixo de cada campo e, quando a conta é criada, já faz o login. As regras de senha ficam em `src/lib/user-validation.ts`, compartilhadas com a API. O hash usa o `BCRYPT_COST` exportado de `src/lib/auth.ts`.

### Perfil

`/perfil` (rota privada) mostra o nome, as áreas de interesse e o resumo do progresso: a trilha com atividade mais recente (ou, sem atividade, a sugerida pelas áreas), o percentual concluído, o próximo tópico e o progresso de cada etapa.

- As áreas ficam em `User.areasInteresse`. No cadastro, são copiadas da antiga lista de espera (`Lead`) quando o e-mail já estava lá.
- O progresso fica na tabela `ProgressoTopico`: uma linha por tópico concluído (`roadmapId` e `topicId` são os ids de `src/data/roadmaps.json`). O cálculo do resumo está em `src/lib/progresso.ts`.

### Rotas privadas

O [`src/proxy.ts`](src/proxy.ts) (o antigo `middleware.ts`, renomeado no Next 16) bloqueia quem não está logado em `/perfil` e `/roadmaps` (e nas subrotas delas). As páginas de roadmap também conferem a sessão no servidor com `exigirLogin()`, de `src/lib/auth.ts`. Quem chega sem sessão é redirecionado para `/login?callbackUrl=<página>`, e depois do login volta para a página que tentou abrir. Para proteger outra rota, adicione-a ao `matcher` do arquivo.

Essa checagem só confere o JWT do cookie. Páginas e APIs que leem dados do usuário devem continuar usando `getSession()`.

Para ler a sessão no servidor (Server Components, Route Handlers e Server Actions):

```ts
import { getSession } from "@/lib/auth";

const session = await getSession();
if (!session) {
  // não logado
}
session.user.id; // id do usuário
```

### Criando um usuário de teste

Também dá para criar um usuário direto no banco, sem passar pela tela de cadastro:

1. Gere o hash da senha:
   ```bash
   node -e "console.log(require('bcryptjs').hashSync('minha-senha', 10))"
   ```
2. Rode `npx prisma studio`, abra a tabela `User` e adicione um registro com `nome`, `email` (em minúsculas) e o hash no campo `senhaHash`.

Para testar o login sem interface, rode no console do navegador, com `http://localhost:3000` aberto (a página padrão `/api/auth/signin` redireciona para `/login`):

```js
const { csrfToken } = await (await fetch("/api/auth/csrf")).json();
await fetch("/api/auth/callback/credentials", {
  method: "POST",
  headers: { "Content-Type": "application/x-www-form-urlencoded" },
  body: new URLSearchParams({ csrfToken, email: "voce@exemplo.com", password: "minha-senha" }),
});
await (await fetch("/api/auth/session")).json(); // { user: { id, name, email }, expires }
```

Com credenciais erradas, a sessão volta vazia (`{}`).

## API

| Rota | Método | Descrição |
| --- | --- | --- |
| `/api/auth/register` | `POST` | Cria uma conta (`nome`, `email`, `password` e `aceiteTermos`, que precisa ser `true`). Tem rate limit de 5 requisições por minuto por IP. |
| `/api/auth/*` | `GET`/`POST` | Rotas do NextAuth (signin, callback, session, csrf, signout). |

## Estrutura

```
prisma/
  schema.prisma          # models (User, ProgressoTopico, Roadmap, Lead…)
  migrations/            # histórico de migrations (versionado)
src/
  app/
    api/auth/[...nextauth]/route.ts   # handler do NextAuth
    api/auth/register/route.ts        # cadastro
    privacidade/, termos/             # Política de Privacidade e Termos de Uso
    layout.tsx, page.tsx              # layout e landing page
  components/
    home/                # seções da landing (Hero, HowItWorks, ComecarAgora)
    layout/              # Header, Footer
    legal/               # layout compartilhado das páginas legais
  lib/
    auth.ts              # configuração do NextAuth + getSession()
    prisma.ts            # instância única do Prisma Client
    rate-limit.ts        # rate limit (Upstash)
    lead-validation.ts   # schemas Zod compartilhados
    legal.ts             # rotas, data de atualização e contato das páginas legais
    launch.ts            # data de lançamento (cron do e-mail)
  types/                 # augmentations de tipos (next-auth)
  generated/prisma/      # client gerado pelo Prisma (não versionado)
```

## Equipe

João Victor Aparecido · Fernando Dias · Gustavo André

## Licença

[MIT](LICENSE)
