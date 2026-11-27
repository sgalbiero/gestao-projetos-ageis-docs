# Preflight da primeira fatia de acesso

> Identificador: DOC-038 | Versão: 1.1 | Status: DRAFT | Atualização: 2026-11-26

## Resultado

**G0 `PASS`; Fases B/C executadas; Fase D funcional localmente e ainda em validação; G1 `BLOCKED` para aceite final.** O usuário declarou a revisão satisfeita e pediu continuidade urgente. Depois dessa declaração, o diff recebeu implementação nova de acesso e correções adicionais; portanto, a declaração liberou o trabalho, mas não substitui a revisão de Julio e Pedro sobre a versão final. A aplicação contém login/sessão, Argon2id, CSRF/CORS, troca de senha com rotação do SID e conflito otimista, throttle, desabilitação, reset/recuperação administrativa, criação idempotente de aluno, catálogo administrativo, bootstrap protegido por transação serializável, consultas próprias, seed e UI mínima. Após IMP-DEC09, API 29/29 e web 6/6 passaram; typecheck, build, lint, Prettier e checagem documental também passaram. O usuário informou PostgreSQL, seed, login administrativo, troca obrigatória de senha e criação de aluno testados manualmente antes do catálogo. O mecanismo de conexão sanitizado, bootstrap nesta retomada, execução manual do catálogo e testes automatizados de concorrência/rollback no PostgreSQL continuam sem evidência reproduzível registrada.

## Escopo e responsáveis informados

- Objetivo: executar a fundação e a primeira fatia vertical de acesso de DOC-037.
- Implementador: Vinicius.
- Revisores técnico/segurança: Julio e Pedro, independentes do implementador.
- Responsável pelo aceite funcional: Vinicius.
- Critério funcional adicional informado: site navegável.
- Worktree observado: raiz deste repositório, branch `main`, com alterações preexistentes modificadas e não rastreadas. Elas foram preservadas.

Vinicius não pode aprovar sozinho a própria implementação. Qualquer versão candidata depende da revisão registrada de Julio e Pedro, além do aceite funcional sobre o mesmo diff/versão.

## Evidências observadas

Verificação local em 2026-11-25, fuso `America/Sao_Paulo`:

| Verificação | Observado | Resultado |
| --- | --- | --- |
| Node.js | `v24.11.1` | Disponível; compatibilidade não avaliada porque o preflight parou no gate de banco |
| npm | `11.6.2` | Disponível; compatibilidade não avaliada |
| Cliente `psql` no `PATH` | Não encontrado | Insuficiente para demonstrar conexão |
| Variáveis `DATABASE_URL`, `PGHOST`, `PGPORT`, `PGDATABASE`, `PGUSER` ou `PGSERVICE` | Nenhuma encontrada; valores secretos não foram procurados nem impressos | Nenhuma conexão configurada foi demonstrada |
| TCP local `127.0.0.1:5432` e `127.0.0.1:5433` | Sem serviço acessível | PostgreSQL local não demonstrado |
| Docker | CLI `28.5.2` disponível | Não utilizado; instalação/inicialização automática é proibida pelo escopo |

O estado Git foi somente inspecionado. As alterações anteriores não constituem código da primeira fatia e não foram modificadas por este preflight, exceto pela documentação explícita deste resultado e seu índice.

### Reteste após configuração informada

O usuário informou em seguida uma configuração para banco local. A credencial recebida foi tratada como segredo: não foi repetida, usada em comando, gravada ou incluída nesta evidência. O reteste sanitizado continuou sem serviço acessível em `127.0.0.1:5432` ou `127.0.0.1:5433`, sem contêiner em execução e sem cliente `psql`. A consulta aos serviços do Windows foi negada por permissão; portanto, esse item é `NOT_RUN`, não evidência de ausência de serviço instalado. O gate permanece `BLOCKED` pela indisponibilidade observável da conexão.

### Reteste após inicialização do PostgreSQL

Após o usuário confirmar a inicialização, o cliente `psql 17.6` foi localizado fora do `PATH`. O teste fora do sandbox confirmou `TcpTestSucceeded=True` em `127.0.0.1:5432`. A consulta somente leitura ao banco não autenticou porque nenhuma senha foi fornecida ao cliente; a credencial informada na conversa não foi transferida para comando, variável, arquivo ou log. Assim, a disponibilidade do servidor está demonstrada, mas a existência/acessibilidade autenticada do banco ainda não. O gate permanece `BLOCKED` somente até existir autenticação local segura para o `psql`.

### Conexão autenticada

Após configuração local do `pgpass`, uma consulta somente leitura confirmou o banco esperado, o usuário informado, PostgreSQL servidor `17.6` e `pg_is_in_recovery=false`. A senha não foi aberta nem impressa. O gate de banco foi satisfeito; os bloqueios restantes estão registrados na [proposta técnica](../03-ARCHITECTURE/FIRST_SLICE_TECHNICAL_PROPOSAL.md).

### Retomada após aprovação e atualização do runtime

Em 25/11/2026, o usuário confirmou que Julio e Pedro revisaram DOC-039 v0.1 e aprovaram seus oito itens sem ressalvas. O Node foi atualizado pelo pacote oficial verificado do `winget` para `26.13.1`; o npm incluído (`11.20.0`) foi atualizado explicitamente para `12.2.3`. Ambos foram verificados por comando.

Na mesma retomada, `psql 17.6` alcançou `127.0.0.1:5432` fora do sandbox, mas retornou `no password supplied`. Não havia `PGPASSFILE`, arquivo no caminho padrão nem candidato com nome convencional no perfil do usuário. Nenhum arquivo secreto foi aberto ou impresso. A evidência anterior de conexão permanece histórica, mas o gate atual retorna a `BLOCKED` até nova autenticação somente leitura.

### Revalidação pelo pgAdmin 4 e Fase B

Em 26/11/2026, o pgAdmin 4 já conectado ao servidor executou com sucesso um `SELECT` somente leitura no banco `gestao-projetos-ageis-docs`, usuário `postgres`, servidor `17.6`. A consulta retornou uma linha; nenhuma senha foi lida, copiada ou registrada. Essa evidência satisfaz o gate de conectividade mesmo sem `pgpass` disponível para o CLI.

O scaffold foi criado com workspaces `apps/api`, `apps/web` e `packages/shared`; este último contém contrato Zod realmente importado por API e web. O lockfile raiz fixa as versões aprovadas. Resultados reais:

| Verificação | Observado | Resultado |
| --- | --- | --- |
| Node/npm | `26.13.1` / `12.2.3` | `PASS` |
| PostgreSQL somente leitura | pgAdmin 4, banco esperado, usuário `postgres`, servidor `17.6`, uma linha | `PASS` |
| `typecheck` | shared, API e web | `PASS` |
| `build` | shared, API e Vite; bundle web `441,39 kB` | `PASS` |
| testes | API: 1 arquivo/1 teste; web: 1 arquivo/1 teste; shared sem teste próprio | `PASS` para casos existentes |
| `lint` | ESLint 10, zero achado | `PASS` |
| `format:check` | somente arquivos do produto/scaffold | `PASS` |
| `docs:check` | 52 Markdown, 39 IDs únicos | `PASS` |
| execução local | `/health` 200 `{"status":"ok"}`; web 200 e título esperado; portas encerradas depois | `PASS` |
| override transitório | `effect@3.22.1`, aprovado pelo usuário e resolvido no lockfile | `PASS` |
| auditoria npm | `npm audit`: zero vulnerabilidades conhecidas após o override | `PASS` |
| schema Prisma | schema inicial aprovado, validação e geração do client Prisma | `PASS` |
| migration inicial | SQL atômico criado e aplicado pelo pgAdmin 4; 14 tabelas de produto | `PASS` |
| histórico Prisma | Uma migration finalizada, checksum correspondente ao arquivo e zero migrations inacabadas | `PASS` por reconciliação manual aprovada |
| núcleo de acesso | Argon2id, login uniforme, sessão, CSRF/CORS, troca de senha, logout, papéis e consultas próprias | `PASS` em unidade/HTTP isolado |
| administração | criação idempotente de aluno, desabilitação, reset e auditoria transacional | `PASS` em typecheck/build; integração PostgreSQL `NOT_RUN` |
| UI | login, troca obrigatória, painel de aluno/admin, logout e navegação | `PASS` em RTL; execução autenticada real `NOT_RUN` |
| benchmark Node 26 | Argon2id 64 MiB, t=3, p=4, cinco amostras; mediana `59,4 ms` | `PASS` para parâmetros; hipótese de 100–300 ms não confirmada |

### Revisão técnica da continuação em 26/11/2026

| Verificação | Observado | Resultado |
| --- | --- | --- |
| throttle | Progressão completa `1/2/4/8/16/30`, continuidade após cada bloqueio e transação serializável com retry de conflito | `PASS` unitário |
| enumeração | Conta inexistente e senha errada retornam a mesma classe externa e mantêm throttle por HMAC | `PASS` unitário/HTTP |
| sessão | `get/set/touch/destroy`, inatividade, limite absoluto e gravação tardia sem reativar sessão revogada | `PASS` unitário; concorrência PostgreSQL `NOT_RUN` |
| reset | Inválido, expirado, usado e dois consumos concorrentes; apenas um altera a conta | `PASS` unitário; PostgreSQL real `NOT_RUN` |
| idempotência/auditoria | Repetição, payload conflitante, repetição concorrente e falha de auditoria sem estado parcial no harness transacional | `PASS` unitário; rollback PostgreSQL real `NOT_RUN` |
| autorização | Troca obrigatória bloqueia fluxo funcional; aluno não acessa administração; conta desabilitada/revogada perde a sessão | `PASS` HTTP/unitário |
| entrada/erros | Campos adicionais, origem, CSRF e JSON malformado rejeitados; erro mantém correlação sanitizada | `PASS` HTTP |
| OpenAPI | Teste compara todos os paths/métodos, referências de corpos estritos, enum de erros, campos de validação e resposta compartilhada de criação com o contrato | `PASS` em 4 testes; artefato continua manual, não gerado |
| continuação de sessão/senha | Troca de senha gira o SID, invalida o anterior e usa versão otimista para impedir duas sobrescritas concorrentes | `PASS` unitário/HTTP; concorrência PostgreSQL real `NOT_RUN` |
| bootstrap | A verificação de ausência de admin foi repetida dentro de transação serializável para impedir dois primeiros admins concorrentes | `PASS` em análise estática/typecheck; execução PostgreSQL real `NOT_RUN` |
| reset/OpenAPI | Reset administrativo aceita corpo ausente conforme contrato; OpenAPI documenta campos de validação e resposta compartilhada da criação de aluno | `PASS` HTTP/paridade |
| testes | API: 6 arquivos/25 testes; web: 1 arquivo/2 testes; shared sem casos próprios (`--passWithNoTests`) | `PASS` |
| gates locais finais | `typecheck`, `build`, `lint`, `format:check`, `docs:check`, schema Prisma e `git diff --check` | `PASS` |
| build web | `544,78 kB`, gzip `167,77 kB`; aviso acima de 500 kB | `PASS` com aviso; divisão cosmética de vendor não aplicada |
| site construído | preview temporário `http://127.0.0.1:4173`, HTTP 200 e título `Plataforma Estudantil`; processo encerrado | `PASS` |
| auditoria npm atual | A tentativa restrita falhou por DNS; `npm audit --audit-level=high` foi repetido no contexto autorizado e encontrou zero vulnerabilidades | `PASS` para o lockfile atual |
| autorização/referências concorrentes | Admin ativo e curso/período ativos são revalidados dentro da mesma transação da criação; desabilitação e reset também revalidam o admin; consultas próprias filtram conta ativa e papel | `PASS` unitário/análise; concorrência PostgreSQL real `NOT_RUN` |
| falha na rotação após troca de senha | A transação de senha revoga todas as sessões, inclusive o SID corrente, antes de a camada HTTP regenerar e salvar o novo SID | `PASS` unitário/análise; falha real do store PostgreSQL `NOT_RUN` |
| auditoria npm desta rodada | A tentativa restrita falhou por DNS e a autorização externa foi recusada por risco de envio de metadados da árvore ao registry; o lockfile não mudou desde o `PASS` anterior | `BLOCKED`; não é uma nova execução `PASS` |

### Consolidação da retomada em 26/11/2026

| Verificação | Observado | Resultado |
| --- | --- | --- |
| testes automatizados | Primeira execução no sandbox: 18/27 API passaram e 9 HTTP foram bloqueados por `EACCES 127.0.0.1`; após IMP-DEC09, repetição autorizada fora da restrição: API 29/29, web 6/6, shared sem casos próprios | `PASS`; a primeira falha foi ambiental |
| gates estáticos | `typecheck`, `lint`, `format:check` e `docs:check` | `PASS` |
| build | shared, API e Vite; bundle web `545,20 kB`, gzip `167,98 kB` | `PASS` com aviso não bloqueante acima de 500 kB |
| integração funcional local | PostgreSQL, seed, login administrativo, troca obrigatória de senha e criação de aluno | Informada como `PASS` pelo usuário; não reexecutada nesta sessão |
| correções web | mesma chave idempotente na repetição do mesmo payload, mensagem de login duplicado e formulário preservado com segurança após resposta assíncrona | `PASS` em regressão web e revisão do diff |
| catálogo administrativo | IMP-DEC09; contrato Zod, rota protegida, Prisma ativo/ordenado, OpenAPI, seletores e estados de UI | `PASS` unitário/HTTP/RTL; PostgreSQL real desta versão `NOT_RUN` |

## Fatos, propostas e limites

### Fatos

- PostgreSQL é obrigatório; SQLite não é alternativa aprovada.
- O gate requer uma instância destinada exclusivamente a dados fictícios.
- A conectividade autenticada com PostgreSQL local e dados fictícios foi comprovada após os retestes.
- Runtime, FSA-DEC01–08, PostgreSQL e Fase B estão verificados.
- O lockfile inicialmente resolveu `effect@3.20.0` via `@prisma/config@7.10.1`; o advisory cobre `effect <=3.22.0`.
- O override aprovado resolveu `effect@3.22.1`; geração Prisma, typecheck, build, testes e auditoria passaram depois da substituição.
- O banco observado pelo pgAdmin não possuía tabelas públicas antes da aplicação da migration.
- O usuário aprovou o procedimento manual de aplicação e reconciliação após receber o bloqueio e responder `faça isso`.
- A DDL e o registro em `_prisma_migrations` foram executados na mesma transação. A verificação posterior retornou 14 tabelas de produto, uma migration finalizada, checksum correspondente e zero migrations inacabadas.

### Decisão aprovada sobre a dependência

O usuário aprovou o override transitório de `effect` para `3.22.1`. O override fica explícito no manifesto raiz e deve ser removido quando uma versão aprovada do Prisma resolver uma versão não vulnerável sem substituição. `npm audit fix --force` não foi executado.

### Ainda não executado

- execução observada do bootstrap do primeiro admin nesta retomada;
- testes automatizados API–Prisma–PostgreSQL, concorrência do store no PostgreSQL e rollback real; o usuário informou seed e fluxos funcionais manuais bem-sucedidos;
- geração automática do OpenAPI e paridade semântica integral de todas as respostas; o teste atual verifica rotas/métodos, corpos de entrada estritos e códigos de erro do artefato manual;
- verificação do status pelo Prisma CLI, porque a credencial continua disponível somente na sessão do pgAdmin; o histórico foi verificado diretamente com consultas somente leitura;
- revisão técnica/segurança de Julio e Pedro sobre o mesmo diff/versão;
- qualquer ação de CI, deploy, restore, produção ou serviço externo.

## Retomada

Executar o catálogo e o cadastro por seleção contra o PostgreSQL fictício, sem expor credenciais. Em paralelo independente, registrar um mecanismo sanitizado e reproduzível de autenticação local e executar bootstrap/testes automatizados no banco fictício. Submeter o diff final a Julio e Pedro e repetir os gates após correções. Não iniciar release antes dessa revisão e do aceite funcional sobre a mesma versão.

Histórico: 2026-11-26 — v1.1 IMP-DEC09 implementada, API 29/29, web 6/6 e ISSUE-006 resolvido em código; v1.0 correções web consolidadas, API 27/27, web 4/4, gates locais e evidência funcional informada; v0.9 revalidação transacional de autorização/referências, revogação integral na troca de senha, 28 testes e audit da rodada `BLOCKED`; v0.8 rotação/concorrência de senha, bootstrap serializável, 27 testes e audit `PASS`; v0.7 revisão técnica, 23 testes de produto e OpenAPI verificável; v0.6 Fase D parcial com testes isolados; integração real e revisão do diff final pendentes; v0.5 migration aplicada com histórico/checksum conciliados; v0.4 override aprovado e validado, schema/migration preparados; v0.3 G0 passou e Fase B foi executada; 2026-11-25 — v0.1–0.2 preflight/runtime.
