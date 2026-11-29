# Guia de instalação e continuidade

> Identificador: DOC-040 | Versão: 1.0 | Status: DRAFT | Atualização: 2026-11-29

Este guia permite que outro integrante prepare uma cópia local, reproduza o estado validado e continue o desenvolvimento sem inventar decisões protegidas. Antes de alterar código, leia [AGENTS.md](../../AGENTS.md), [estado do projeto](PROJECT_STATUS.md), [registro](PROJECT_REGISTRY.md) e [questões abertas](../09-GOVERNANCE/OPEN_QUESTIONS.md), e registre `git status --short --branch`.

## 1. Pré-requisitos

- Git.
- Node.js `26.13.1` e npm `12.2.3`, conforme `package.json`.
- PostgreSQL acessível localmente ou em ambiente fictício autorizado.
- Python 3 apenas para `docs:check` e relatórios documentais.

Não instale PostgreSQL, Docker, dependências novas ou serviços externos automaticamente. Se algum pré-requisito estiver ausente, registre o bloqueio e combine a instalação com o responsável pelo ambiente.

## 2. Obter o código e instalar dependências

Em uma nova cópia:

```powershell
git clone https://github.com/sgalbiero/gestao-projetos-ageis-docs.git
Set-Location gestao-projetos-ageis-docs
git status --short --branch
node --version
npm --version
npm ci
```

Em uma cópia já existente e sem mudanças locais, use `git pull --ff-only` antes de `npm ci`. Se houver mudanças locais, não faça reset, checkout ou limpeza: preserve-as, compare o diff e combine a integração.

`npm ci` usa o `package-lock.json` versionado e não deve atualizar versões. Mudança de dependência exige análise e aprovação conforme a política operacional.

## 3. Criar o banco fictício

Crie um banco PostgreSQL vazio e um usuário exclusivo de desenvolvimento. Isso pode ser feito no pgAdmin ou por um administrador PostgreSQL. Exemplo ilustrativo, conectado ao banco administrativo `postgres`:

```sql
CREATE ROLE gestao_local LOGIN PASSWORD 'substitua-por-uma-senha-local-forte';
CREATE DATABASE gestao_projetos_ageis OWNER gestao_local;
```

Não reutilize credenciais pessoais ou de produção. Se o papel ou o banco já existirem, não repita os comandos às cegas; confirme proprietário, acesso e banco-alvo.

## 4. Configurar o `.env`

Copie o modelo ignorado pelo Git:

```powershell
Copy-Item .env.example .env
```

Preencha localmente, sem enviar valores ao repositório:

```dotenv
APP_ORIGIN=http://127.0.0.1:5173
API_PORT=3001
DATABASE_URL=postgresql://gestao_local:SENHA_URL_ENCODED@127.0.0.1:5432/gestao_projetos_ageis?schema=public
SESSION_SECRET=SEGREDO_ALEATORIO_COM_PELO_MENOS_32_CARACTERES
LOGIN_HMAC_KEY=OUTRO_SEGREDO_ALEATORIO_COM_PELO_MENOS_32_CARACTERES
DEMO_DEFAULT_PASSWORD=
VISUAL_QA_PASSWORD=
```

Regras:

- Codifique caracteres especiais do usuário ou senha na `DATABASE_URL`.
- `SESSION_SECRET` e `LOGIN_HMAC_KEY` devem ser diferentes e ter no mínimo 32 caracteres.
- `DEMO_DEFAULT_PASSWORD` deve ter de 12 a 256 caracteres e é necessário apenas para o seed acadêmico local.
- `VISUAL_QA_PASSWORD` deve ter de 12 a 256 caracteres e é necessário apenas para as três contas `.test` de inspeção visual.
- Nunca registre ou compartilhe `.env`, senhas, tokens ou URLs com credenciais.

Uma opção local para gerar cada segredo é executar separadamente:

```powershell
node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"
```

Copie o resultado para o `.env` e limpe o histórico do terminal se a política local exigir. Gere um valor novo para cada variável.

## 5. Aplicar as migrations existentes

Uma instalação nova não precisa de migration adicional. Aplique, na ordem versionada, as migrations já presentes:

```powershell
npm run db:migrate:deploy
npm run prisma:generate
```

Atualmente o repositório contém a migration inicial e três migrations acadêmicas. `db:migrate:deploy` deve finalizar sem migration pendente ou falha. Não edite uma migration já aplicada.

Crie uma migration nova somente quando houver mudança aprovada em `apps/api/prisma/schema.prisma`. Nesse caso:

1. registre a decisão e o impacto de dados;
2. altere o schema, sem editar manualmente o client gerado;
3. execute `npm run db:migrate:dev` contra um banco local descartável;
4. dê um nome descritivo quando o Prisma solicitar;
5. revise o SQL gerado, especialmente exclusões, `NOT NULL`, índices e backfill;
6. execute `npm run prisma:generate`;
7. rode as validações completas antes do commit.

Mudança destrutiva, backfill, contrato público ou regra acadêmica requer aprovação humana antes da execução.

## 6. Preparar dados locais

Para reproduzir a demonstração acadêmica, defina `DEMO_DEFAULT_PASSWORD` no `.env` e execute:

```powershell
npm run db:seed
npm run db:demo:validate
```

O seed é transacional e idempotente, preserva credenciais preexistentes e aborta correspondências ambíguas. Não o execute contra dados reais.

Para inspeção visual autenticada, defina também `VISUAL_QA_PASSWORD` e execute, somente quando for necessário reconstruir os cenários fictícios:

```powershell
npm run db:visual-qa:fixture
```

O fixture gerencia apenas as três contas `qa.visual.*@example.test`. Não crie contas ou bypasses adicionais para contornar uma limitação de teste.

Se o banco ainda não possuir administrador, execute uma única vez:

```powershell
npm run bootstrap:admin
```

O comando solicita os dados interativamente e recusa a criação quando já existe administrador.

## 7. Validar e iniciar

Valide o banco e o código:

```powershell
npm run db:academic-flow:validate
npm test
npm run typecheck
npm run build
npm run lint
npm run format:check
npm run docs:check
```

O harness acadêmico deve informar `rollbackVerified: true`. Em ambiente restrito, testes Supertest podem receber `EACCES` ao abrir sockets locais; nesse caso, repita a suíte da API em ambiente autorizado e registre ambos os resultados.

Inicie a aplicação:

```powershell
npm run dev
```

- Web: `http://127.0.0.1:5173`
- Healthcheck da API: `http://127.0.0.1:3001/health`

## 8. Ponto de continuidade

Os fluxos reais de aluno, professor e coordenador foram inspecionados em desktop e mobile. Permanecem protegidos:

- Q15: versão acadêmica explícita enviada pela UI;
- Q16: alvo público canônico da nota interdisciplinar única.

Não resolva Q15 ou Q16 por inferência. O próximo passo independente é revisar o mesmo diff por outra pessoa e, com uma conta preexistente que possua múltiplos alunos, repetir visualmente o lote até o diálogo de confirmação sem gravar dados.

Ao terminar, atualize `PROJECT_STATUS`, `PROJECT_REGISTRY` e `OPEN_QUESTIONS` somente com evidência nova e entregue comandos, resultados, limitações e arquivos alterados.

Histórico: 2026-11-29 — guia inicial de instalação, banco, ambiente, migrations, validação e retomada.
