# Proposta técnica da primeira fatia de acesso

> Identificador: DOC-039 | Versão: 1.0 | Status: APPROVED | Atualização: 2026-11-25

## Resultado do preflight

Esta proposta detalha DOC-037 sem converter automaticamente decisões protegidas em código. O PostgreSQL local foi autenticado com consulta somente leitura: banco `gestao-projetos-ageis-docs`, usuário administrativo informado pelo responsável, servidor PostgreSQL `17.6`, instância primária. A credencial não foi registrada.

Em 25/11/2026, o usuário confirmou que Julio e Pedro revisaram a versão `0.1` desta proposta e aprovaram explicitamente os oito itens, sem ressalvas. Na mesma retomada, o runtime foi atualizado e verificado como Node `26.13.1` LTS/npm `12.2.3`.

**G0 permanece `BLOCKED` somente pela revalidação do PostgreSQL.** A consulta autenticada anterior continua registrada, mas na retomada atual o `psql` alcançou o servidor e falhou com `no password supplied`; não havia `pgpass` no caminho padrão, em `PGPASSFILE` nem sob nomes convencionais no perfil. Nenhum arquivo de credencial foi aberto ou impresso. O scaffold só pode começar após nova consulta autenticada somente leitura.

Não foram criados manifesto, lockfile, aplicação, migration ou dados no banco.

## Responsáveis desta execução

- Implementador: Vinicius.
- Revisores técnico/segurança: Julio e Pedro.
- Aceite funcional: Vinicius, condicionado às revisões independentes.
- Critério adicional informado: site navegável.

Vinicius não aprova sozinho a própria implementação. Migration e acesso exigem registro de revisão dos dois revisores antes do aceite.

## Fatos, propostas e hipóteses

### Fatos observados

- Node local `26.13.1`, npm `12.2.3` e `psql 17.6`; PostgreSQL servidor `17.6` foi confirmado na consulta autenticada anterior.
- Node `26.13.1` é a versão LTS corrente publicada pelo projeto Node.js em 25/11/2026.
- Prisma 8 está em release candidate; Prisma 7 continua suportado. A versão estável observada no npm é `7.10.1`.
- TypeScript `7.0.2` é estável, mas `typescript-eslint 8.74.0` declara suporte a TypeScript `<6.1.0`; por isso TypeScript 7 não compõe a matriz proposta.
- React `19.3.1`, Vite `8.3.8`, Material UI `9.6.0`, Express `5.3.0` e Zod `4.6.7` são versões estáveis observadas.

### Propostas sujeitas a aprovação

- Runtime Node `26.13.1` LTS e npm `12.2.3`.
- Prisma `7.10.1`, não Prisma 8 RC.
- TypeScript `6.0.3`, não TypeScript 7, até o ecossistema de lint declarar compatibilidade.
- ESM em web, API e pacote compartilhado.
- `packages/shared` somente com contratos Zod e códigos de erro realmente importados por web e API.
- Store PostgreSQL próprio e pequeno para `express-session`, implementado sobre Prisma, para permitir invalidação por conta e expiração absoluta sem adicionar `connect-pg-simple`.
- Argon2id nativo de `node:crypto`, sem pacote `argon2`.
- CSRF sincronizador armazenado na sessão e CORS por allowlist de uma origem configurada, sem novas bibliotecas.
- OpenAPI 3.1 gerado a partir dos contratos Zod/JSON Schema e metadados de rota; o artefato versionado é verificado contra os contratos em teste.
- Bloqueio progressivo: após a quinta falha dentro de 15 minutos, duração `min(2^(n-5), 30)` minutos para a falha número `n`; sucesso limpa contagem. Identificador de login é indexado somente como HMAC, e conta existente/inexistente recebe a mesma resposta externa.
- Header de idempotência `Idempotency-Key`, UUID, obrigatório em criação administrativa de conta.

### Hipóteses que serão testadas

- Node 26 funciona no Windows desta máquina com todos os binários/dependências escolhidos.
- O store customizado cumpre corretamente `get`, `set`, `touch` e `destroy` do `express-session` sob concorrência.
- O perfil Argon2id de 64 MiB mantém latência aceitável sob carga de login do piloto.
- A geração OpenAPI não perde semântica de erro, cookie, CSRF ou idempotência.

## Fontes oficiais consultadas

Consulta em 25/11/2026, fuso `America/Sao_Paulo`:

- [Node.js downloads e LTS](https://nodejs.org/en/download) e [ciclo de releases](https://nodejs.org/en/about/previous-releases).
- [Node.js crypto/Argon2](https://nodejs.org/api/crypto.html).
- [React versions](https://react.dev/versions).
- [Vite releases](https://vite.dev/releases) e [requisitos de runtime](https://vite.dev/guide/).
- [Material UI installation/peers](https://mui.com/material-ui/getting-started/installation/) e [plataformas suportadas](https://mui.com/material-ui/getting-started/supported-platforms/).
- [Express version support](https://expressjs.com/en/support/) e [session middleware](https://expressjs.com/en/resources/middleware/session/).
- [Prisma 7 com PostgreSQL](https://www.prisma.io/docs/orm/v7/core-concepts/supported-databases/postgresql), [upgrade v7](https://www.prisma.io/docs/guides/upgrade-prisma-orm/v7) e [status de releases](https://www.prisma.io/docs/orm/release-status).
- [TypeScript download](https://www.typescriptlang.org/download/) e [Zod releases](https://zod.dev/blog).
- [OWASP Password Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html) e [RFC 9106](https://www.rfc-editor.org/rfc/rfc9106.html).
- Registro oficial npm para versão, licença, `engines` e `peerDependencies` de cada pacote abaixo.

## Matriz exata proposta

Todas as versões serão fixadas sem `^` ou `~` e haverá um único `package-lock.json` na raiz.

| Grupo | Pacote/runtime | Versão | Licença | Compatibilidade/justificativa |
| --- | --- | ---: | --- | --- |
| Runtime | Node.js | 26.13.1 | MIT | LTS corrente; satisfaz Vite, Prisma, Vitest, ESLint e jsdom |
| Runtime | npm | 12.2.3 | Artistic-2.0 | Requer Node `>=26`; workspaces e lockfile raiz |
| Linguagem | TypeScript | 6.0.3 | Apache-2.0 | Compatível com `typescript-eslint 8.74.0`; modo estrito |
| Web | react / react-dom | 19.3.1 | MIT | Pares exatos; aceitos por MUI e RTL |
| Web | vite | 8.3.8 | MIT | Node `^20.19 || >=22.12` |
| Web | @vitejs/plugin-react | 6.3.0 | MIT | Peer de Vite 8 |
| Web | @mui/material | 9.6.0 | MIT | Suporta React 17/18/19 e TypeScript 5+ |
| Web | @emotion/react | 11.14.0 | MIT | Peer obrigatório padrão do MUI |
| Web | @emotion/styled | 11.14.1 | MIT | Peer obrigatório padrão do MUI |
| API | express | 5.3.0 | MIT | Linha 5 suportada; Node >=18 |
| API | zod | 4.6.7 | MIT | Validação e JSON Schema para contratos/OpenAPI |
| API | express-session | 1.19.0 | MIT | Sessão no servidor; `MemoryStore` proibido fora de unidade isolada |
| Dados | prisma / @prisma/client | 7.10.1 | Apache-2.0 | Linha estável suportada; ESM; client gerado em path explícito |
| Dados | @prisma/adapter-pg | 7.10.1 | Apache-2.0 | Obrigatório no Prisma 7 para PostgreSQL |
| Dados | pg | 8.23.1 | MIT | Driver do adapter Prisma 7 |
| Teste | vitest | 5.1.2 | MIT | Aceita Vite 8 e Node 26 |
| Teste | supertest | 7.3.2 | MIT | Testes HTTP sem servidor externo |
| Teste UI | @testing-library/react | 16.3.3 | MIT | React 18/19 |
| Teste UI | @testing-library/dom | 10.4.2 | MIT | Peer da RTL/jest-dom |
| Teste UI | @testing-library/user-event | 14.6.13 | MIT | Interações acessíveis reais |
| Teste UI | @testing-library/jest-dom | 8.0.0 | MIT | Integração Vitest 5 |
| Teste UI | jsdom | 31.0.1 | MIT | Requer Node >=26 nesta matriz |
| Qualidade | eslint | 10.15.0 | MIT | Node >=24 |
| Qualidade | typescript-eslint | 8.74.0 | MIT | ESLint 10; TypeScript `<6.1` |
| Qualidade | eslint-plugin-react-hooks | 7.1.1 | MIT | ESLint 10 |
| Qualidade | eslint-plugin-react-refresh | 0.5.8 | MIT | ESLint 9/10 |
| Qualidade | prettier | 3.10.1 | MIT | Formatação reproduzível |
| Desenvolvimento | tsx | 4.23.15 | MIT | Execução local/seed/CLI TypeScript |

Tipos serão fixados em versões observadas compatíveis: `@types/node 26.6.11`, `@types/react 19.3.3`, `@types/react-dom 19.3.0`, `@types/express 5.0.6`, `@types/express-session 1.19.0` e `@types/supertest 7.2.1`, todos MIT.

Dependências auxiliares não nomeadas literalmente em IMP-DEC01–08 — plugin React, Emotion, adapter/driver PostgreSQL, pacotes DOM de teste, plugins ESLint e tipos — precisam de aprovação humana antes de instalação. Não são alternativas de stack; completam as bibliotecas aprovadas.

## Benchmark Argon2id observado

Executado com Node local `24.11.1`, cinco amostras, senha e salts fictícios, saída não registrada:

| Perfil | Parâmetros | Mínimo | Mediana | Máximo |
| --- | --- | ---: | ---: | ---: |
| OWASP mínimo | `m=19456 KiB`, `t=2`, `p=1`, tag 32 bytes | 56,1 ms | 58,8 ms | 60,5 ms |
| RFC 9106 segunda opção | `m=65536 KiB`, `t=3`, `p=4`, tag 32 bytes | 123,8 ms | 125,4 ms | 166,3 ms |

Proposta: adotar o segundo perfil, salt aleatório de 16 bytes, Argon2id v=0x13 e formato próprio versionado contendo algoritmo/parâmetros/salt/hash. Reexecutar benchmark em Node `26.13.1` e manter mediana alvo entre 100–300 ms no ambiente local. Se a carga concorrente do piloto não suportar 64 MiB por hash, retornar para revisão; não reduzir abaixo do mínimo OWASP silenciosamente.

## Árvore concreta proposta

```text
.
├── apps/
│   ├── api/
│   │   ├── prisma/
│   │   │   ├── migrations/
│   │   │   ├── schema.prisma
│   │   │   └── seed.ts
│   │   ├── src/
│   │   │   ├── application/
│   │   │   ├── config/
│   │   │   ├── domain/
│   │   │   ├── generated/prisma/
│   │   │   ├── http/
│   │   │   ├── infrastructure/
│   │   │   │   ├── audit/
│   │   │   │   ├── database/
│   │   │   │   └── session/
│   │   │   └── modules/
│   │   │       ├── access/
│   │   │       ├── accounts/
│   │   │       ├── catalog/
│   │   │       └── students/
│   │   └── tests/{unit,integration}/
│   └── web/
│       ├── src/
│       │   ├── app/
│       │   ├── components/
│       │   ├── features/{access,admin,student}/
│       │   ├── services/
│       │   └── theme/
│       └── tests/
├── packages/
│   └── shared/
│       └── src/{contracts,error-codes}/
├── docs/api/openapi.json
├── .env.example
├── eslint.config.js
├── package.json
├── package-lock.json
├── prettier.config.js
└── tsconfig.base.json
```

`packages/shared` só será criado junto do primeiro contrato importado pelos dois consumidores. Código Prisma, autorização, sessão e regras permanecem exclusivos da API.

## Schema inicial proposto

Todos os IDs públicos usam UUID; instantes usam `timestamptz`/UTC; relações usam `RESTRICT` e estado ativo/desabilitado em vez de exclusão física.

| Modelo | Campos/invariantes essenciais |
| --- | --- |
| `Account` | `id`, `name`, `login`, `loginNormalized` único, `role`, `passwordHash`, `status`, `mustChangePassword`, `version`, `disabledAt`, timestamps; um único papel efetivo |
| `Student` | `id`, `accountId` único, timestamps; não inventa CPF ou dado real |
| `Professor` | `id`, `accountId` único, timestamps |
| `Course` | `id`, `code` único, `name`, `active`, `version`, timestamps |
| `AcademicPeriod` | `id`, `code` único, `name`, `active`, `version`, timestamps; datas adicionais ficam fora até Q13 |
| `Subject` | `id`, `code` único, `name`, `active`, `version`, timestamps |
| `SubjectOffering` | curso + período + disciplina únicos, `active`, `version`, timestamps |
| `StudentEnrollment` | aluno + curso + período únicos, `active`, `version`, timestamps |
| `ProfessorAssignment` | professor + oferta únicos, `active`, `version`, timestamps |
| `Session` | `sid` opaco, `accountId` opcional, JSON sanitizado, `createdAt`, `lastActivityAt`, `idleExpiresAt`, `absoluteExpiresAt`, `revokedAt`; índices por conta/expiração |
| `PasswordResetToken` | `id`, `accountId`, `tokenHash` único, `createdByAccountId`, `expiresAt`, `usedAt`, `createdAt`; token claro nunca persiste |
| `LoginThrottle` | `keyHash` HMAC único, janela, falhas, bloqueio, timestamps; não referencia conta para manter resposta uniforme |
| `IdempotencyRecord` | ator + escopo + chave UUID únicos, hash da requisição, status/resposta sanitizada, expiração, timestamps |
| `AuditEvent` | ator opcional, ação, tipo/recurso opaco, resultado, correlação UUID, metadata sanitizada, instante; criado na transação da mutação |

Enums propostos: `Role={ADMIN,STUDENT,PROFESSOR,FINANCE}`, `AccountStatus={ACTIVE,DISABLED}`. Constraints/checks que Prisma não expressar serão criados na migration nova e testados. Nenhuma migration existente será modificada.

## Contrato HTTP proposto

### Sessão e identidade

| Método/path | Autorização e efeito |
| --- | --- |
| `GET /health` | Público; somente `{status}` e 200/503, sem versão ou detalhe interno |
| `GET /api/v1/csrf` | Cria sessão anônima e retorna token sincronizador; cookie protegido |
| `POST /api/v1/session` | CSRF + origem permitida; autentica, regenera SID e retorna identidade/token CSRF |
| `GET /api/v1/session` | Retorna identidade e papel derivados do servidor |
| `DELETE /api/v1/session` | CSRF; revoga/destroi sessão; idempotente |
| `POST /api/v1/session/password` | Sessão válida; troca obrigatória ou voluntária; revoga outras sessões |
| `POST /api/v1/password-resets/consume` | Token aleatório + nova senha; uso único; resposta uniforme para inválido/expirado/usado |

### Administração e aluno

| Método/path | Autorização e efeito |
| --- | --- |
| `POST /api/v1/admin/student-accounts` | Admin; `Idempotency-Key`; cria conta/aluno/vínculo/auditoria na mesma transação |
| `POST /api/v1/admin/accounts/{accountId}/disable` | Admin; versão esperada; desabilita e revoga sessões na transação |
| `POST /api/v1/admin/accounts/{accountId}/password-resets` | Admin; cria hash e apresenta token claro uma única vez, nunca em log |
| `GET /api/v1/admin/catalog-options` | Admin; cursos/períodos/ofertas ativos para o formulário mínimo |
| `GET /api/v1/students/me` | Aluno; identidade e vínculo próprios, sem ID de aluno vindo do cliente |
| `GET /api/v1/students/me/subjects` | Aluno; coleção própria, inclusive vazia; não aceita troca de ID |

Bootstrap não é endpoint. Script `bootstrap:admin` solicita login/nome/senha em stdin com entrada de senha sem eco, falha se já existir admin, cria auditoria e marca `mustChangePassword=true`. Nenhuma senha entra em argumento ou log.

Cookie proposto: nome `sid`, `HttpOnly`, `SameSite=Lax`, `Path=/`, `Secure` quando `APP_ORIGIN` usa HTTPS; 30 minutos de inatividade e oito horas absolutas verificadas no store e na autorização. Sessão é regenerada no login e troca de senha.

### Payload e erro

Campos adicionais são rejeitados por schemas Zod estritos. Cliente nunca envia papel efetivo, autor, estado protegido ou vínculo derivado.

```json
{
  "error": {
    "code": "VALIDATION_FAILED",
    "message": "Não foi possível processar a solicitação.",
    "fields": [{ "path": "name", "code": "required" }],
    "correlationId": "uuid"
  }
}
```

| HTTP | Códigos estáveis propostos |
| ---: | --- |
| 401 | `AUTH_REQUIRED`, `AUTH_INVALID_CREDENTIALS`, `AUTH_SESSION_EXPIRED` |
| 403 | `FORBIDDEN`, `MUST_CHANGE_PASSWORD`, `CSRF_INVALID`, `ORIGIN_NOT_ALLOWED` |
| 404 | `RESOURCE_NOT_FOUND` para inexistente ou fora do vínculo |
| 409 | `DUPLICATE_RESOURCE`, `VERSION_CONFLICT`, `IDEMPOTENCY_CONFLICT` |
| 422 | `VALIDATION_FAILED`, `RESET_TOKEN_INVALID` |
| 429 | `RATE_LIMITED` |
| 500 | `INTERNAL_ERROR` |

Login usa sempre `AUTH_INVALID_CREDENTIALS` para conta inexistente, senha errada, conta desabilitada ou estado não revelável. `correlationId` existe em toda resposta de erro e não contém dado derivado do usuário.

## Scripts raiz propostos

| Script | Efeito |
| --- | --- |
| `dev` | web e API locais com encerramento propagado |
| `dev:web`, `dev:api` | consumidor isolado |
| `build` | build de shared, API e web |
| `test`, `test:unit`, `test:integration` | suites determinísticas; integração exige banco fictício descartável autorizado |
| `typecheck`, `lint`, `format:check` | gates locais |
| `docs:check` | `python scripts/validate_docs.py` |
| `prisma:generate` | gera client em path explícito |
| `db:migrate:dev` | cria migration nova no banco local autorizado |
| `db:migrate:deploy` | aplica migrations existentes; não é deploy de aplicação |
| `db:seed` | seed fictício separado e idempotente |
| `bootstrap:admin` | primeiro admin por entrada interativa segura |
| `security:argon2-benchmark` | benchmark fictício sem imprimir senha/hash |

Não haverá script raiz de reset destrutivo nem CI remoto nesta fatia.

## Matriz mínima de testes proposta

| Rastreabilidade | Casos executáveis |
| --- | --- |
| UC-01 | login válido, inválido uniforme, rotação de SID, inatividade, limite absoluto, logout e desabilitação |
| UC-02 | criação aluno+vínculo+auditoria, duplicidade, referência inválida, papel indevido e rollback da auditoria |
| EX-01/02 | sessão ausente/expirada/desabilitada; troca de IDs e papel/vínculo indevidos |
| EX-03 | Zod estrito, UUID/referência inválida e zero gravação parcial |
| EX-06/07 | falha de auditoria/banco provoca rollback e erro sanitizado com correlação |
| SEC-01/02 | todas as rotas protegidas e autorização por recurso |
| SEC-03/04 | mass assignment, injeção, XSS e consultas parametrizadas |
| SEC-05 | transação, concorrência otimista, idempotência e repetição |
| SEC-06 | atributos de cookie, CSRF e CORS permitido/negado |
| SEC-07 | enumeração e rajada em conta existente/inexistente |
| SEC-08 | sem stack, SQL, path ou segredo em erro/log |
| SEC-09/10 | lockfile/auditoria/licença e varredura local de segredo/dado real |
| ABUSE-01 | aluno A nunca consulta aluno B; path próprio não aceita ID externo |
| ABUSE-03/04 | admin não herda função financeira/acadêmica; campos protegidos rejeitados |
| ABUSE-07 | script/injeção não executa nem altera consulta |
| ABUSE-08 | sessão anterior falha após logout/desabilitação |
| ABUSE-09 | bloqueio progressivo e resposta uniforme |
| ABUSE-10 | falha de banco/auditoria reverte tudo |
| UI | login, troca obrigatória, formulário admin, empty/error/forbidden/conflict, teclado, foco e largura móvel |

SEC-11/12 e restore/release permanecem fora do encerramento desta fatia, mas continuam bloqueando liberação externa. Teste bloqueado permanece `BLOCKED`/`NOT_RUN`, nunca `PASS`.

## Impacto e recuperação

| Dimensão | Impacto proposto |
| --- | --- |
| Requisitos | UC-01/02; não implementa faltas, notas, benefícios ou cobrança |
| Dependências | Novos pacotes exatos acima; revisão de licença e auditoria após lockfile |
| Dados | Migration inicial nova, somente dados fictícios, sem exclusão física |
| Contratos | Novos endpoints `/api/v1`, erro uniforme, cookie, CSRF e idempotência |
| Segurança | Autenticação, autorização, sessão, reset, throttle e auditoria; risco alto e revisão dupla |
| Interface | Login, troca de senha, criação de aluno e coleção vazia própria |
| Qualidade | Testes unitários, integração/API e UI; negativos antes de aceite |
| Operação | Somente desenvolvimento local; sem CI/deploy/produção |
| Documentação | OpenAPI, schema, estado, registro e evidências após implementação |

Recuperação antes de release: como ainda não há migration aplicada pela aplicação, rejeitar a proposta não exige rollback. Após scaffold, qualquer migration aplicada permanece imutável; correção usa nova migration aprovada. O banco local atual não será apagado nem resetado automaticamente.

## Decisões aprovadas nesta versão

Julio e Pedro revisaram a versão `0.1`; o usuário confirmou em 25/11/2026 a aprovação dos dois revisores para o mesmo conteúdo, sem ressalvas:

| ID | Decisão aprovada |
| --- | --- |
| FSA-DEC01 | Matriz exata de versões/dependências e Node `26.13.1`/npm `12.2.3` |
| FSA-DEC02 | `packages/shared` somente com reuso real de contratos |
| FSA-DEC03 | Store PostgreSQL customizado para `express-session` |
| FSA-DEC04 | Schema inicial e migration correspondente |
| FSA-DEC05 | Endpoints, payloads, erros, cookie, CSRF/CORS e `Idempotency-Key` |
| FSA-DEC06 | Progressão de bloqueio `1/2/4/8/16/30` minutos, limitada a 30 |
| FSA-DEC07 | Argon2id `64 MiB`, `t=3`, `p=4`, sujeito a novo benchmark no Node 26 |
| FSA-DEC08 | Matriz de testes e ausência de CI remoto nesta fatia |

Runtime e decisões protegidas estão satisfeitos. O scaffold permanece `BLOCKED` apenas até a nova autenticação somente leitura no PostgreSQL fictício.

Histórico: 2026-11-25 — v1.0 aprovação de FSA-DEC01–08 e runtime exato verificado; revalidação PostgreSQL bloqueada por ausência de credencial local detectável; v0.1 proposta completa do preflight, sem alteração de código ou banco.
