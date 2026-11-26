# Prompt executável — quick start da primeira fatia

> Identificador: DOC-037 | Versão: 1.0 | Status: APPROVED | Atualização: 2026-11-25

Use o texto abaixo em uma nova sessão de agente no repositório. Antes de executar, informe nomes para `IMPLEMENTADOR`, `REVISOR` e `ACEITE`; a mesma pessoa não pode ocupar implementação e revisão.

~~~text
Objetivo: implementar a fundação e a primeira fatia vertical de acesso da plataforma estudantil, seguindo rigorosamente as decisões e gates do repositório.

Responsáveis desta execução:
- IMPLEMENTADOR: [preencher]
- REVISOR técnico/segurança: [preencher com outra pessoa]
- ACEITE funcional: [preencher]

Fontes obrigatórias, nesta ordem:
1. AGENTS.md
2. docs/00-QUICKSTART/QUICKSTART.md
3. docs/00-QUICKSTART/PROJECT_STATUS.md
4. docs/09-GOVERNANCE/CONTEXT_MAP.md
5. docs/09-GOVERNANCE/FOUNDATION_APPROVED_DECISIONS.md
6. docs/09-GOVERNANCE/IMPLEMENTATION_APPROVED_DECISIONS.md
7. docs/02-REQUIREMENTS/USE_CASES_AND_EXCEPTIONS.md — UC-01/02 e EX aplicáveis
8. docs/03-ARCHITECTURE/ENGINEERING_STANDARDS.md
9. docs/07-QUALITY/SECURITY_BASELINE.md
10. docs/07-QUALITY/QUALITY_GATES.md
11. docs/08-OPERATIONS/OPERATIONS_POLICY.md

Não presuma que documentação aprovada é código executado. Inspecione estado Git e preserve todas as alterações existentes. Não faça commit, push, deploy ou mudança externa sem solicitação específica.

FASE A — PREFLIGHT, SEM ALTERAÇÃO DE CÓDIGO

1. Confirme escopo, responsáveis preenchidos, paths e worktree atual.
2. Verifique Node, npm e conectividade com uma instância PostgreSQL destinada a dados fictícios. Não imprima credenciais.
3. Se PostgreSQL não estiver disponível, pare. Relate diagnóstico e instruções/opções; não instale PostgreSQL, Docker ou serviço externo automaticamente.
4. Consulte fontes oficiais para Node LTS e versões estáveis compatíveis das dependências aprovadas em IMP-DEC01–08. Registre URLs/data, versões exatas, licença e compatibilidade. Não use blog ou pacote alternativo como autoridade.
5. Proponha a árvore concreta do monorepo, schema inicial, endpoints, códigos de erro, scripts raiz e matriz de testes. Não crie `packages/shared` sem reuso real.
6. Verifique se a proposta respeita as decisões. Incompatibilidade ou necessidade de dependência não aprovada interrompe a execução para decisão humana.
7. Registre o resultado do preflight em documentação apropriada. Só prossiga se G0/Definition of Ready estiver satisfeito.

FASE B — SCAFFOLD REPRODUZÍVEL

Crie um monorepo npm workspaces com:
- apps/web: React + Vite + Material UI Community + TypeScript estrito;
- apps/api: Node LTS + Express + TypeScript estrito;
- Prisma/PostgreSQL, Zod, OpenAPI, express-session com store PostgreSQL;
- Vitest, Supertest, React Testing Library, ESLint e Prettier;
- um package-lock.json na raiz e versões exatas;
- scripts raiz para dev, build, test, typecheck, lint, format:check e validação documental;
- .env.example sem segredo e validação de configuração no startup;
- healthcheck sanitizado, sem detalhes internos;
- packages/shared somente se contratos realmente usados por web e API justificarem.

Não adicionar CI remoto nesta fase. Não usar SQLite. Não armazenar sessão em memória fora de teste unitário isolado. Não colocar segredo, senha ou token em arquivo, comando, log, fixture ou evidência.

FASE C — MODELO MÍNIMO E MIGRATION

Modele somente o necessário para UC-01/02 e cadastros mínimos aprovados:
- conta: UUID público, nome, login/e-mail fictício único, perfil único, password hash, ativo/desabilitado, mustChangePassword, version e timestamps;
- curso, período, disciplina, aluno/vínculo e professor/vínculo mínimos;
- sessão persistida em PostgreSQL;
- token de reset armazenado somente como hash, uso único, validade de 30 min;
- evento de auditoria com ator, ação, recurso opaco, resultado, instante e correlação, sem dado sensível;
- idempotência/concorrência onde já aplicável à fundação.

Use UTC na persistência e America/Sao_Paulo na apresentação. Dinheiro, se aparecer no schema compartilhado, usa numeric(12,2), nunca float. Crie migration nova e seed fictício separado. Nenhuma exclusão física.

FASE D — PRIMEIRA FATIA VERTICAL

Implemente:
1. bootstrap local do primeiro admin, somente sem admin existente, sem senha na linha de comando, auditado e com troca obrigatória no primeiro acesso;
2. login com sessão no servidor, cookie HttpOnly/SameSite=Lax e Secure em HTTPS;
3. proteção CSRF nas mutações e CORS somente para origem configurada;
4. expiração por 30 min de inatividade e 8 h absoluta; logout e desabilitação invalidam a sessão;
5. senha mínima de 12 caracteres e Argon2id com parâmetros derivados de referência oficial e benchmark local documentado;
6. cinco falhas em 15 min iniciando bloqueio progressivo, com resposta uniforme para conta existente/inexistente;
7. reset iniciado pelo admin, token aleatório com hash, uso único/30 min e apresentação fora do log; sem e-mail;
8. admin criando conta de aluno e vínculos mínimos pela API e por uma interface mínima acessível;
9. aluno autenticado consultando sua identidade e uma coleção própria vazia;
10. logout e negações para sessão ausente/expirada, conta desabilitada, papel indevido e troca de ID;
11. erro uniforme em /api/v1: 401/403/404/409/422/429/500, mensagem segura e correlação;
12. auditoria na mesma transação das mutações administrativas.

O cliente nunca define papel efetivo, autor, estado protegido ou vínculo. O backend deriva identidade e autorização. Não implemente faltas, notas, benefícios ou cobrança além do mínimo estrutural necessário.

FASE E — VERIFICAÇÃO

Execute e registre comandos, ambiente, esperado, observado e resultado real:
- instalação reproduzível pelo lockfile;
- format:check, lint, typecheck e build;
- testes unitários e de integração/API;
- UC-01/02 e EX-01/02/03/06/07;
- SEC-01–10 aplicáveis;
- ABUSE-01/03/04/07/08/09/10;
- sessão persistida e invalidada;
- CSRF/CORS, enumeração, mass assignment, injeção/XSS, concorrência e rollback de auditoria;
- migration e seed fictício em banco descartável autorizado.

Não transforme teste bloqueado em PASS. Falha crítica de acesso, integridade ou exposição bloqueia conclusão. Não execute restore/deploy/produção nesta fatia.

FASE F — ENTREGA E HANDOFF

Atualize PROJECT_STATUS, PROJECT_REGISTRY, documentação de arquitetura/API/schema, validação e evidências. Registre versões realmente usadas e componentes de referência somente após revisão/testes. Entregue:
- resumo do comportamento;
- arquivos modificados;
- decisões e desvios;
- migrations/configurações;
- comandos e resultados;
- falhas, riscos e itens NOT_RUN/BLOCKED;
- diff para revisão;
- próximo passo.

Pare antes de release. O REVISOR e o responsável pelo ACEITE precisam validar a versão/diff correto; o implementador não aprova sozinho.
~~~

## Resultado esperado

O prompt produz uma fundação executável e uma fatia mínima de acesso, não o piloto inteiro. Se o preflight falhar, a saída correta é um diagnóstico acionável sem instalação não autorizada. A aprovação deste prompt não comprova sua execução.

Histórico: 2026-11-25 — prompt aprovado para preflight, scaffold, primeira fatia, verificação e handoff.
