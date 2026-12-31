# Site da ITEP Jr.

Site institucional da ITEP Jr. (empresa júnior de consultoria da UFSM), feito pela CompAct Jr.

| Fase | Prazo      | O que entra                                                                                    |
| ---- | ---------- | ---------------------------------------------------------------------------------------------- |
| 1    | 11/01/2027 | Site estático. Todo o conteúdo fica em arquivos JSON em `content/`.                            |
| 2    | 02/04/2027 | Painel administrativo com login. O conteúdo passa a vir do MongoDB Atlas, sem refazer páginas. |

**Stack:** Next.js 16 (App Router) · TypeScript estrito · Tailwind CSS 4 · zod · driver oficial `mongodb` (sem
Mongoose) · Framer Motion · ESLint · Prettier. Node 20.9 ou mais novo (o CI usa a versão do `.nvmrc`), npm.

---

## Como rodar

```bash
git clone https://github.com/Lenno-R/website-itep.git
cd website-itep
npm ci                       # instala exatamente as versões do package-lock.json
cp .env.example .env.local   # no Windows (PowerShell): Copy-Item .env.example .env.local
npm run dev                  # http://localhost:3000
```

Na Fase 1 o `.env.local` precisa de `CONTENT_SOURCE=json` (já vem assim) e, para o formulário de contato enviar, das
variáveis de e-mail (ver "Formulários"). As variáveis do MongoDB ficam vazias.

| Comando                 | O que faz                                                                        |
| ----------------------- | -------------------------------------------------------------------------------- |
| `npm run dev`           | Servidor de desenvolvimento, recarrega a cada alteração                          |
| `npm run build`         | Build de produção (é o que o CI e a hospedagem rodam)                            |
| `npm run start`         | Serve o build de produção (rode `npm run build` antes)                           |
| `npm run lint`          | ESLint                                                                           |
| `npm run typecheck`     | Checagem de tipos do TypeScript                                                  |
| `npm run content:check` | Valida todo o `content/` com os schemas zod e confere as referências entre slugs |
| `npm run format`        | Formata o código com o Prettier (rode antes de abrir o PR)                       |
| `npm run seed`          | Envia o conteúdo de `content/` para o MongoDB (Fase 2, ver abaixo)               |

---

## Estrutura de pastas

```
app/                    Rotas do App Router (uma pasta por página)
  layout.tsx            Layout raiz: fontes, Header, Footer, metadados, runtime Node
  page.tsx              Home
  solucoes/page.tsx     Índice das 5 soluções (primeiro nível do catálogo)
  solucoes/[slug]/      Página de cada solução, com os serviços em blocos expansíveis (segundo nível)
  servicos/             Só redirecionamentos 301 dos endereços antigos (/servicos e /servicos/<serviço>)
  quem-somos/  portfolio/  contato/  processo-seletivo/  materiais/  politica-de-privacidade/
  not-found.tsx         Página não encontrada (404)
  api/contato/          Recebe o formulário de contato e envia por e-mail (ver "Formulários")
  api/materiais/        Recebe o pedido de material gratuito (só valida)
  globals.css           Tema da ITEP: cores, fontes e utilitários viram tokens do Tailwind
components/
  layout/               Header, Footer, PageHero (abertura das páginas), CtaBand (fechamento), ações flutuantes
  brand/                Logo, símbolo, rabiscos, ícones das soluções, moldura de foto
  ui/                   Botões, alternador de resumo, texto com negrito, selo de provisório
  blocos/               Peças usadas por 2 ou mais páginas (ver "Quem mexe onde")
    gargalos/           Seletor e painel Antes/Depois dos gargalos, com os desenhos (Home, soluções e serviços)
    ContactForm.tsx     Formulário de diagnóstico (Home e Contato)
    RecruitmentCard.tsx Convite do Processo Seletivo (Quem somos e Processo Seletivo)
    MarkMedallion.tsx  TextSections.tsx   Abertura e texto corrido das páginas institucionais
  home/                 Seções que só a Home usa (hero, números, gargalos, como funciona, cases, formulário)
  catalogo/             Catálogo: indice/ (/solucoes), solucao/ (/solucoes/[slug], com os blocos de serviço)
                        e, na raiz, o que as duas dividem (medalhão, atalho do diagnóstico, pílulas de gargalo)
  materiais/            Materiais gratuitos (lista, seção da Home, página /materiais e formulário de pedido)
  quem-somos/  portfolio/  nao-encontrada/   Peças de cada uma dessas páginas
  providers/            Dados globais do site e o gargalo escolhido (componentes de cliente)
content/                TODO o texto do site, um arquivo JSON por tipo (ver abaixo)
lib/
  content/schemas/      Schemas zod, um arquivo por área (catalogo.ts, home.ts, contato.ts...); importe sempre
                        de `@/lib/content/schemas`. tipos.ts diz onde cada tipo mora (arquivo e coleção)
  content/index.ts      Funções de leitura (getServicos, getServicoBySlug, getSolucoes...)
  content/fonte-json.ts Fonte "json": lê content/
  content/fonte-mongo.ts Fonte "mongo": lê o banco
  mongodb.ts            MongoClient reaproveitado (cache global no desenvolvimento)
  email.ts              Envio do pedido de contato pelo Resend
  limite.ts             Limite de envios por IP (contra spam)
  formularios.ts        Schemas dos formulários (usados no navegador e na API)
  rotas.ts  text.ts  metricas.ts  catalogo.ts  seo.ts   Utilitários
scripts/
  seed.ts               npm run seed: valida e grava o conteúdo no MongoDB
  check-content.ts      npm run content:check
public/images/          Imagens da Fase 1 (clientes, fotos, equipe)
.github/                CI (ci.yml) e modelo de pull request
```

### Regras da casa

1. **Nada de texto fixo nos componentes.** Todo texto e toda lista vem de `content/*.json`. Rótulos de botão,
   `aria-label`, mensagens de erro e textos alternativos também. A única exceção são os rótulos curtos _dentro_
   dos desenhos dos gargalos (`components/blocos/gargalos/visuals/`), que fazem parte da ilustração como o
   texto de uma imagem; a descrição acessível de cada desenho vem de `gargalos.json` (`visual`).
2. **Páginas nunca leem JSON nem banco direto.** Sempre pelas funções de `lib/content`.
3. **Toda rota que lê conteúdo roda no Node** (`export const runtime = 'nodejs'`), nunca no Edge: na Fase 2 ela
   acessa o MongoDB, e o driver oficial não funciona no Edge.
4. **Cores, fontes e espaçamentos da marca** mudam em `app/globals.css` (bloco `@theme`), nunca com valores soltos
   espalhados pelos componentes.
5. **Acessibilidade básica:** HTML semântico (`header`, `nav`, `main`, `section` com título), `alt` em toda
   imagem (vazio só em imagem decorativa), foco visível (já vem do tema, não remova o `outline`) e contraste AA.
6. **Uma pasta por página.** O que só uma página usa fica em `components/<pasta da página>` e a página em `app/`
   só busca os dados e monta as seções (sem seções inteiras escritas dentro do `page.tsx`). Peça usada por duas
   ou mais páginas vai para `components/blocos/`, e quem mudar um bloco avisa no PR os donos das páginas que o usam.
7. **Componentes recebem dados por props**, nunca chamam `lib/content` (exceto o `CtaBand`, que é igual em todas as
   páginas). Assim, quando o conteúdo vier do MongoDB, só `lib/content` muda.

### Quem mexe onde (S2)

Cada pessoa trabalha nas suas pastas. Mexer na pasta de outra pessoa é combinado antes, para não dar conflito.

| Quem      | Pastas e arquivos                                                                                                                                                                                                                 |
| --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Luis      | `app/globals.css`, `components/ui`, `brand`, `layout`, `home`, `quem-somos`, `portfolio`; `app/page.tsx`, `app/quem-somos`, `app/portfolio`; schemas `home.ts`, `quem-somos.ts`, `portfolio.ts`                                   |
| Guilherme | `app/api/`, `lib/formularios.ts`, `components/blocos/ContactForm.tsx`, `app/contato`; schema `contato.ts`; hospedagem e variáveis de ambiente                                                                                     |
| Lenno     | `components/catalogo`, `materiais`, `app/solucoes`, `app/servicos` (redirecionamentos), `app/processo-seletivo`, `app/materiais`; schemas `catalogo.ts`, `materiais.ts`, `processo-seletivo.ts`; `lib/content` (leitura e fontes) |

Arquivos de todos (mudança pequena e avisada no PR): `content/site.json`, `lib/content/schemas/comum.ts`,
`lib/content/schemas/tipos.ts`, `lib/rotas.ts` e `components/blocos/`.

---

## Editar conteúdo na Fase 1

Todo o conteúdo está em `content/`. Para mudar um texto: edite o JSON, rode `npm run content:check` e confira
no `npm run dev`. Se o arquivo quebrar alguma regra, o check (e o build) dizem qual arquivo, qual campo e por quê.

| Arquivo                                           | O que tem                                                                        | Onde aparece                                  |
| ------------------------------------------------- | -------------------------------------------------------------------------------- | --------------------------------------------- |
| `site.json`                                       | Nome, contato, endereço, redes, menu, rodapé, chamada final, textos de interface | Todas as páginas                              |
| `home.json`                                       | Textos de cada seção da Home e as métricas                                       | Home (e números no Quem somos e Portfólio)    |
| `solucoes.json`                                   | As 5 soluções: nome, ícone, resumo, dores                                        | Índice das soluções, páginas de solução, Home |
| `servicos.json`                                   | Os 19 serviços: nome, solução, resumo, ferramentas, descrição                    | Índice e blocos na página da solução          |
| `catalogo.json`                                   | Textos fixos do índice, da página de solução e do bloco de serviço               | Índice e páginas de solução                   |
| `gargalos.json`                                   | Os 7 gargalos da Home: antes, depois, entregáveis                                | Home (painel); pílulas no catálogo            |
| `quem-somos.json`                                 | Introdução, fotos, diferenciais, valores, convite do Processo Seletivo           | Quem somos                                    |
| `portfolio.json`                                  | Textos da página Portfólio                                                       | Portfólio                                     |
| `cases.json`, `depoimentos.json`, `clientes.json` | Cases, depoimentos e clientes (logos)                                            | Home, Portfólio                               |
| `materiais.json`                                  | Materiais e `linkDownload`                                                       | Home e Materiais                              |
| `materiais-pagina.json`                           | Textos da página Materiais e aviso do formulário desligado                       | Home e Materiais                              |
| `membros.json`                                    | Membros da equipe (vazio, página prevista na Fase 2)                             | Nenhuma ainda                                 |
| `contato.json`                                    | Página Contato e todos os textos do formulário (inclusive os erros)              | Contato e Home                                |
| `processo-seletivo.json`                          | Página do Processo Seletivo                                                      | Processo Seletivo                             |
| `politica-de-privacidade.json`                    | Política de Privacidade                                                          | Política de Privacidade                       |

**Regras dos dados** (os schemas em `lib/content/schemas/` garantem):

- Todo item tem um `slug` único (letras minúsculas, números e hífens). O slug vira o endereço (`/solucoes/<slug>`
  para soluções, `/solucoes/<solução>#<slug>` para serviços) e é a chave do banco na Fase 2: **mudar um slug muda o
  endereço**. O slug de um serviço também não pode repetir um id fixo da página da solução (o check avisa).
- Itens de lista têm `ordem` (número). A ordem na tela segue esse campo, não a posição no arquivo.
- Referências usam o slug do outro item: `servicos.json > solucao`, `gargalos.json > servicos` etc.
- `**texto**` vira negrito. `{chave}` é preenchido pelo site (ex.: `Ver os {n} serviços`): não apague as chaves.
- `"provisorio": true` mostra o selo "Conteúdo provisório" na página. Troque para `false` quando a ITEP aprovar.
- Novo serviço: adicione o item em `servicos.json` com um `slug` novo e a `solucao` certa. Ele aparece no índice e
  como bloco na página da solução, no endereço `/solucoes/<solução>#<slug>` (o bloco abre sozinho por esse link).
- Descrição completa de um serviço: preencha `descricao` (parágrafos separados por uma linha em branco). Enquanto
  for `null`, o bloco mostra o aviso de `catalogo.json > servico.descricaoPendente`. Nenhum código muda.

### Imagens

Imagens da Fase 1 ficam em `public/images/` e o JSON guarda só o caminho (ex.: `"/images/fotos/equipe.webp"`)
ou uma URL. **Imagem nunca vai para o banco**, nem na Fase 2: lá o campo continua guardando só o caminho ou a URL
(de um storage, por exemplo). Prefira `.webp`, informe `largura` e `altura` reais e escreva um `alt` que descreva
a foto (vazio só se ela for decorativa).

---

## Formulários

O formulário de diagnóstico (Home e Contato) envia para `app/api/contato/route.ts`, que valida com zod e manda o
pedido por e-mail pelo [Resend](https://resend.com) (`lib/email.ts`). Se o envio falhar, o visitante vê a mensagem de
erro e o motivo fica no log do servidor. O pedido não fica guardado no site.

Contra spam há um campo-armadilha invisível (`assunto`) e um limite de 20 envios a cada 10 minutos por IP
(`lib/limite.ts`). O limite fica na memória de cada instância do servidor e depende de a hospedagem informar o IP real
no `x-forwarded-for`; confira isso ao escolher a hospedagem.

Preencha no `.env.local` (e nas variáveis de ambiente da hospedagem) `RESEND_API_KEY`, `CONTATO_EMAIL_REMETENTE` e
`CONTATO_EMAIL_DESTINO`. **Sem elas o formulário responde com erro.** Para testar sem domínio verificado, use
`onboarding@resend.dev` como remetente e, como destino, o e-mail da sua própria conta no Resend.

O formulário de materiais envia para `app/api/materiais/route.ts`, que **só valida e responde OK: nada é enviado nem
guardado.** Por isso ele fica desabilitado, com aviso, enquanto `materiais-pagina.json > formularioConectado` for
`false`. Não ligue esse campo antes de dar um destino à rota.

Os materiais estão como "Em breve" (`home.json > materiais.receber`) e sem `linkDownload`: os arquivos ainda não
chegaram. Quando um material chegar, volte o rótulo do botão e preencha `linkDownload` ou ligue o formulário.

---

## Ligar o MongoDB (Fase 2)

O site lê o conteúdo de onde `CONTENT_SOURCE` mandar: `json` (padrão) ou `mongo`. As páginas não mudam.

1. **Criar o banco no Atlas.** Em [cloud.mongodb.com](https://cloud.mongodb.com), crie um projeto e um cluster
   (o gratuito M0 serve para começar).
2. **Criar o usuário do banco.** Em _Database Access_, crie um usuário com senha forte e permissão de leitura e
   escrita só no banco do site.
3. **Liberar o acesso.** Em _Network Access_, libere o IP de quem vai rodar o seed e o da hospedagem (na Vercel,
   que não tem IP fixo, é preciso liberar `0.0.0.0/0`; nesse caso a senha forte é o que protege).
4. **Copiar a string de conexão.** Em _Connect > Drivers_, copie a string de conexão (começa com `mongodb+srv`).
5. **Preencher o `.env.local`** (que está no `.gitignore` e nunca vai para o Git):

   ```bash
   MONGODB_URI=<cole aqui a string copiada do Atlas, com a senha do usuário>
   MONGODB_DB=itep-site
   CONTENT_SOURCE=json
   ```

6. **Enviar o conteúdo:** `npm run seed`. O script valida todo o `content/` com os mesmos schemas, cria os índices
   únicos de `slug` e grava com upsert pelo slug (rodar de novo atualiza, não duplica). Uma coleção por tipo:
   `site`, `paginas` (home, catalogo, quem-somos, portfolio, contato, processo-seletivo, politica-de-privacidade),
   `solucoes`, `servicos`, `gargalos`, `cases`, `depoimentos`, `clientes`, `materiais`, `membros`.
7. **Ler do banco:** troque para `CONTENT_SOURCE=mongo` no `.env.local` e rode `npm run dev`. Tudo o que vem do
   banco passa pelos mesmos schemas zod; documento inválido gera um erro dizendo a coleção e o campo.
8. **Na hospedagem**, cadastre `MONGODB_URI`, `MONGODB_DB` e `CONTENT_SOURCE` nas variáveis de ambiente do
   provedor. Nunca em arquivo.

**Nunca** escreva senha ou string de conexão em arquivo versionado (`.env.example`, README, código, issue, PR).
Se uma vazar, troque a senha do usuário no Atlas na hora.

> O seed foi escrito e tipado, mas ainda não rodou contra um cluster real (o ambiente onde o repositório foi
> montado não alcança o MongoDB). O primeiro `npm run seed` de verdade deve ser acompanhado.

### Fase 2: cache

As páginas são geradas no build e regeneradas uma vez por dia (`revalidate` em `app/layout.tsx`). Com o conteúdo
no banco, o painel precisa chamar `revalidatePath()` (ou `revalidateTag()`) depois de salvar, senão a edição só
aparece no dia seguinte. O _Cache Components_ do Next 16 está desligado de propósito: ele não aceita
`export const runtime`, que é obrigatório aqui.

---

## Fluxo de trabalho

1. **Uma branch por tarefa**, criada a partir da `main` atualizada:
   `git switch main && git pull && git switch -c feat/pagina-contato` (prefixos: `feat/`, `fix/`, `conteudo/`,
   `chore/`).
2. **Commits pequenos**, com mensagem que diga o que mudou (ex.: `feat(contato): mapa na página de contato`).
3. Antes de abrir o PR: `npm run format`, `npm run lint` e `npm run build`.
4. **Abra um pull request para a `main`** e preencha o modelo (o que mudou, como testar, checklist).
5. **Outra pessoa revisa** e aprova. O CI (lint, tipos, conteúdo e build) precisa passar.
6. Só então o merge na `main`. Ninguém faz push direto na `main`.

Para garantir o passo 6, o dono do repositório ativa em _Settings > Branches > Add branch ruleset_: proteger a
`main`, exigir pull request com 1 aprovação e exigir o check "Lint, tipos e build".
