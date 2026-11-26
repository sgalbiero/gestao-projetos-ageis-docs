# Registro de funcionalidades, componentes e continuidade

> Identificador: DOC-034 | Versão: 1.0 | Status: DRAFT | Atualização: 2026-11-26

## Funcionalidades

| Capacidade | Situação observada | Fonte | Próxima evidência |
| --- | --- | --- | --- |
| Contas, sessão e perfis | Em validação: login/sessão, rotação de SID, revogação integral na troca de senha, conflito de troca concorrente, throttle completo, reset concorrente, revalidação transacional do admin/referências, desabilitação, consultas próprias e UI cobertos isoladamente; integração real ainda não executada | RF-ADM01, UC-01/02, FND-DEC02–04, IMP-DEC05/07, FSA-DEC01–08 | Seed/bootstrap, concorrência no PostgreSQL e revisão do diff final |
| Cadastros/vínculos mínimos | Campos essenciais e responsabilidade aprovados; não implementado | R1-DEC03, UC-03, FND-DEC06 | Identificadores adicionais, tela e seed inicial |
| Faltas individual/lote | Regras centrais aprovadas; não implementado | R01, UC-04/05 | Q02 + TEST/AC-P executados |
| Notas/publicação | Pontuação e publicação aprovadas; detalhes pendentes; não implementado | R02, UC-06/07 | Q03 + TEST/AC-P executados |
| Consulta do aluno | Casos definidos; não implementado | UC-08/12 | API/UI e isolamento demonstrados |
| Benefícios/bolsas | Regra central aprovada; transições pendentes; não implementado | R03.11, UC-09 | Q04 + AC-P06 executado |
| Cobranças/pagamento fictício | Regras centrais aprovadas; não implementado | R03, UC-10/11 | Q04 + TEST/AC-P executados |
| Auditoria | Em validação para mutações administrativas implementadas; integração/rollback real não executados | RNF-02, SEC-05 | Testes PostgreSQL de transação e consulta autorizada |
| Harness com modelos | Contrato/planejamento; não implementado/homologado | HARNESS_CONTRACT, R1-DEC08 | TEST-006/007/014/015 |
| Operação/liberação | Build, auditoria atual com zero vulnerabilidades, preview navegável e migration inicial rastreada demonstrados; CI, restore, deploy e release não executados | RNF-03/05, operações | Revisão independente; restore e gates G2–G4 |

Situações permitidas: `Planejado`, `Bloqueado`, `Em implementação`, `Em validação`, `Implementado` e `Descontinuado`. Só usar `Implementado` com código e evidência; este registro descreve o estado observado acima em linguagem explícita para evitar confusão com documentos aprovados.

## Componentes e implementações de referência

Nenhum componente de aplicação ou implementação de referência existe. Material UI é uma base aprovada, não componente do produto já criado. Quando houver código validado, registrar:

| Item | Caminho canônico | Responsabilidade/contrato | Estados/testes | Situação |
| --- | --- | --- | --- | --- |
| _A preencher após primeira fatia_ | — | — | — | Não implementado |
| Contratos de acesso compartilhados | `packages/shared/src/contracts/access.ts` | Payloads/identidade usados por API e web | Typecheck e testes consumidores | Em validação |
| API de acesso | `apps/api/src/app.ts` | Sessão, CSRF/CORS, RBAC e erros uniformes | 26 testes API/unidade em 6 arquivos | Em validação |
| UI de acesso | `apps/web/src/app/App.tsx` | Login, troca de senha e painéis mínimos | 2 testes RTL | Em validação |

Não cadastrar scaffold vazio como referência. Uma referência deve ter caso real, revisão, testes e limites conhecidos.

## Dívidas e problemas conhecidos

| ID | Tipo | Descrição/impacto | Condição de resolução |
| --- | --- | --- | --- |
| DEBT-001 | Planejamento | Baseline de 148 h antecede telas, lote, publicação e bolsas refinadas | Reestimar após contratos/campos aprovados |
| DEBT-002 | Contratos | Pacote aprovado; faltam versões observadas, tabelas/índices/payloads e parâmetros derivados | Preflight do prompt registrado e revisado |
| DEBT-003 | Produto | Q02–Q04/Q10–Q13 mantêm detalhes bloqueantes | Aprovação por responsáveis indicados |
| DEBT-004 | Qualidade | TEST, AC-P, SEC e ABUSE estão `NOT_RUN` | Aplicação/ambiente e evidências reais |
| DEBT-005 | Operação | Sem CI, ambiente, segredos, restore ou suporte demonstrados | Gates G1–G4 e política aprovada |
| ISSUE-001 | Evidência | Cinco fontes de apoio local podem estar ausentes na cópia publicável | Consultar catálogo/originais autorizados quando necessário |
| DEBT-006 | Dependência | Override transitório aprovado fixa `effect@3.22.1` enquanto Prisma `7.10.1` solicita versão vulnerável | Remover o override após atualização aprovada do Prisma e repetir auditoria/testes |
| ISSUE-002 | Segurança/dependência | GHSA-7589-6fvf-x4pw foi resolvido pelo override aprovado de `effect@3.22.1`; auditoria passou | Resolvido em 26/11/2026; manter regressão de auditoria |
| DEBT-007 | Operação/migrations | A credencial continua disponível somente no pgAdmin 4; a migration inicial exigiu reconciliação manual atômica | Disponibilizar autenticação local segura ao Prisma CLI antes da próxima migration automatizada |
| ISSUE-003 | Banco/migrations | Aplicação manual sem histórico Prisma | Resolvido em 26/11/2026 por procedimento aprovado: DDL e histórico/checksum na mesma transação, com verificação posterior |
| ISSUE-004 | Integração | A aplicação não recebe a credencial armazenada somente no pgAdmin; seed/bootstrap e testes integrados não podem conectar | Mecanismo local de autenticação aprovado, sem segredo em comando, arquivo, log, prompt ou evidência |
| ISSUE-005 | Evidência de dependências | A primeira tentativa atual não alcançou o registry por DNS; a repetição autorizada executou `npm audit --audit-level=high` e encontrou zero vulnerabilidades | Resolvido em 26/11/2026 para o lockfile atual; repetir após mudança de dependência |
| ISSUE-006 | Contrato/UI | A proposta aprovada lista `GET /api/v1/admin/catalog-options`, mas a rota/OpenAPI não existem e o formulário atual exige UUIDs manuais; o payload exato não está definido no contrato compartilhado | Julio e Pedro revisam a omissão; qualquer payload público novo exige confirmação antes da implementação |

## Propriedade e coordenação

Os quatro integrantes atuam conjuntamente e não têm papéis fixos. Não inventar titular. Antes de tarefa executável, registrar responsável de implementação, revisão técnica/segurança e aceite. Arquitetura, migrations, componentes globais, contratos e segurança são áreas coordenadas; mudanças paralelas exigem divisão de paths e integração revisada.

## Continuidade

Atualize este registro quando uma capacidade muda de situação, surge componente canônico, dívida ou problema. O estado geral fica em [PROJECT_STATUS](PROJECT_STATUS.md); decisões em governança; evidência em qualidade. Handoff segue o [fluxo](../09-GOVERNANCE/DEVELOPMENT_WORKFLOW.md), sem criar estado concorrente.

Histórico: 2026-11-26 — v1.0 revalidação transacional de autorização/referências, revogação integral na troca de senha e 28 testes; v0.9 rotação/concorrência de senha, bootstrap serializável, 27 testes e ISSUE-005 resolvido; v0.8 regressões de acesso ampliadas e OpenAPI verificável; v0.7 Fase D em validação e ISSUE-004 registrado; v0.6 migration aplicada, ISSUE-003 resolvido e DEBT-007 registrado; v0.4–0.5 scaffold e advisory; 2026-11-25 — v0.1–0.3 fundação/decisões.
