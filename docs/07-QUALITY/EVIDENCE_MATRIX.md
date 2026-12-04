# Matriz nominal de requisitos e evidências

> Identificador: DOC-044 | Versão: 0.2 | Status: IN_REVIEW | Atualização: 2026-12-03

## Convenções

Base auditada: `e77061e4031e7fd0962d5e649896feb57d7fff62` mais a correção local não commitada do ator negativo em `validate-academic-flow.ts`, desenvolvimento local Windows, Node `26.13.1`, npm `12.2.3` e PostgreSQL local fictício. `PASS técnico` não equivale a aceite, revisão humana, G3 ou G4. O revisor nominal desta atualização é **Codex — agente independente do implementador, 03/12/2026**; revisão humana nominal continua pendente. Evidência histórica sem execução nesta sessão é marcada como tal.

## TEST-001–017

| Requisito | Teste | Ambiente/versão | Resultado | Evidência | Revisor |
| --- | --- | --- | --- | --- | --- |
| TEST-001 / faltas e total | API/UI e fluxo acadêmico | local / `e77061e` | `PARTIAL` | unitários passaram; harness acadêmico interrompido antes do resumo final | Codex; humano pendente |
| TEST-002 / pendente ≠ zero | API e RTL | local / `e77061e` | `PASS técnico` | `access-http.test.ts`; `app.test.tsx`; API 49/49 e web 29/29 | Codex; humano pendente |
| TEST-003 / confirmação financeira | API, persistência e auditoria | PostgreSQL local / `e77061e` | `PASS técnico` | `db:financial-flow:validate` PASS com rollback | Codex; humano pendente |
| TEST-004 / isolamento entre alunos | API direta nos módulos | local / `e77061e` | `PARTIAL` | regressões de consulta própria; não há um registro atual único dos três módulos | Codex; humano pendente |
| TEST-005 / professor sem vínculo | API + estado | PostgreSQL local / working tree | `PASS técnico` | harness corrigido concluiu com `unrelatedProfessorDenied` e rollback verdadeiros | Codex; humano pendente |
| TEST-006 / timeout do harness de modelos | injeção de timeout | não homologado | `NOT_RUN` | harness de modelos não implementado/homologado | não atribuído |
| TEST-007 / saldo do harness | contador/stub | não homologado | `NOT_RUN` | harness de modelos não implementado/homologado | não atribuído |
| TEST-008 / rastreabilidade | validador + revisão | local / `e77061e` | `PARTIAL` | `docs:check` PASS; revisão humana do caso literal ausente | Codex; humano pendente |
| TEST-009 / correção de falta e auditoria | unitário + integração | local / working tree | `PASS técnico` | correção, versões, repetição, auditoria e rollback passaram no harness | Codex; humano pendente |
| TEST-010 / 25+30+35+10 | tabela, API e UI | local / `e77061e` | `PARTIAL` | limites/ordem cobertos; exemplo literal completo não fechado em um registro atual | Codex; humano pendente |
| TEST-011 / negativas financeiras | API direta + estado | PostgreSQL local / `e77061e` | `PASS técnico` | `access-http.test.ts`; harness financeiro PASS | Codex; humano pendente |
| TEST-012 / cálculo e idempotência | API/transação | PostgreSQL local / `e77061e` | `PASS técnico` | harness financeiro PASS com rollback | Codex; humano pendente |
| TEST-013 / sessão e concorrência | API | local / `e77061e` | `PASS técnico` | testes de sessão, conta inativa e versões; API 49/49 | Codex; humano pendente |
| TEST-014 / ensaios de três modelos | avaliação de modelos | não homologado | `NOT_RUN` | nenhum ensaio executado | não atribuído |
| TEST-015 / sandbox e retomada | permissões/checkpoint | não homologado | `NOT_RUN` | nenhum ensaio executado | não atribuído |
| TEST-016 / carga e acessibilidade | 5 min + percurso formal | parcial / versões anteriores e `e77061e` | `PARTIAL` | teclado/responsividade cobertos; carga, p95 e aceite formal não medidos | Codex; Produto/Platform pendentes |
| TEST-017 / backup e restore | ensaio ≤ 2 h | ambiente não aprovado | `NOT_RUN` | restauração fictícia não ensaiada | não atribuído |

## AC-P01–07

| Requisito | Teste | Ambiente/versão | Resultado | Evidência | Revisor |
| --- | --- | --- | --- | --- | --- |
| AC-P01 / administração e perfis | API + RTL | local / `e77061e` | `PASS técnico` | cadastro, catálogo, RBAC, reset e desabilitação na suíte 49/29 | Codex; humano pendente |
| AC-P02 / falta individual/lote | API + PostgreSQL | local / working tree | `PASS técnico` | individual, correção, lote misto, versões e rollback passaram | Codex; humano pendente |
| AC-P03 / etapas e limites | API + UI | local / `e77061e` | `PARTIAL` | limites, ordem, zero/pendência e Prova F cobertos; cenário literal integral não fechado | Codex; humano pendente |
| AC-P04 / publicação | API + UI | local / `e77061e` | `PARTIAL` | rascunho/publicação cobertos; cenário de prazo/atraso e integração atual não fechados | Codex; humano pendente |
| AC-P05 / pagamento fictício | API + PostgreSQL | local / `e77061e` | `PASS técnico` | harness financeiro PASS e regressão web | Codex; humano pendente |
| AC-P06 / bolsas | API + PostgreSQL + UI | local / `e77061e` | `PASS técnico` | harness financeiro PASS e regressões de concessão/isenção | Codex; humano pendente |
| AC-P07 / percurso integrado | múltiplos perfis | local / `e77061e` | `PARTIAL` | perfis cobertos separadamente; troca autenticada principal e revisão humana bloqueadas | Codex; humano pendente |

## SEC-01–12

| Requisito | Teste | Ambiente/versão | Resultado | Evidência | Revisor |
| --- | --- | --- | --- | --- | --- |
| SEC-01 / sessão ausente, expirada, desabilitada | API direta | local / `e77061e` | `PASS técnico` | `access-http.test.ts`; API 49/49 | Codex; humano pendente |
| SEC-02 / autorização por recurso | troca de IDs e vínculo | local/PostgreSQL / working tree | `PASS técnico` | aluno isolado, professor sem vínculo e alvos inativos negados no harness | Codex; humano pendente |
| SEC-03 / mass assignment | payloads estritos | local / `e77061e` | `PASS técnico` | JSON/campos adicionais e OpenAPI estrito na suíte | Codex; humano pendente |
| SEC-04 / validação e injeção | payloads inválidos | local / `e77061e` | `PARTIAL` | validação de campos coberta; campanha nominal de injeção não registrada | Codex; humano pendente |
| SEC-05 / atomicidade e repetição | falha, versão, lote e pagamento | local/PostgreSQL / working tree | `PASS técnico` | harnesses acadêmico e financeiro concluíram com repetição segura e rollback | Codex; humano pendente |
| SEC-06 / cookie, CORS e CSRF | inspeção HTTP | local / `e77061e` | `PASS técnico` | origem/CSRF, sessão e OpenAPI na API 49/49 | Codex; humano pendente |
| SEC-07 / enumeração e throttle | login/reset | local / `e77061e` | `PASS técnico` | respostas uniformes e progressão 1/2/4/8/16/30 | Codex; humano pendente |
| SEC-08 / erro sanitizado | falha e health | local / `e77061e` | `PARTIAL` | health e erros contratuais cobertos; injeção ampla/log nominal não fechados | Codex; humano pendente |
| SEC-09 / dependências | lockfile, build e auditoria | lockfile de `e77061e` | `PARTIAL` | build PASS; auditoria zero é histórica de 26/11, não repetida nesta sessão | Codex; humano pendente |
| SEC-10 / segredo e dado real | revisão/varredura | repositório / `e77061e` | `PARTIAL` | diff revisado sem segredo observado; varredura formal de release não executada | Codex; humano pendente |
| SEC-11 / backup fictício | TEST-017 | ambiente não aprovado | `NOT_RUN` | backup/restore não ensaiado | não atribuído |
| SEC-12 / bloqueio de release | gates e defeitos | documentação / `e77061e` | `PASS técnico` | release permanece bloqueado; achado P1 e pendências registrados | Codex; aprovador pendente |

## ABUSE-01–12

| Requisito | Teste | Ambiente/versão | Resultado | Evidência | Revisor |
| --- | --- | --- | --- | --- | --- |
| ABUSE-01 / aluno A → aluno B | troca de IDs | local / `e77061e` | `PARTIAL` | consultas próprias cobertas; fechamento nominal entre dois alunos nos três módulos ausente | Codex; humano pendente |
| ABUSE-02 / professor fora do vínculo | mutação direta | PostgreSQL local / working tree | `PASS técnico` | professor realmente não vinculado recebeu negativa e zero efeito persistente | Codex; humano pendente |
| ABUSE-03 / admin em financeiro/nota | API por papel | local / `e77061e` | `PASS técnico` | rotas acadêmicas/financeiras negam papel incompatível em unitários | Codex; humano pendente |
| ABUSE-04 / campos de papel/estado/autor | payload extra | local / `e77061e` | `PASS técnico` | schemas estritos e campos adicionais rejeitados | Codex; humano pendente |
| ABUSE-05 / confirmação repetida | idempotência/conflito | PostgreSQL local / `e77061e` | `PASS técnico` | harness financeiro PASS | Codex; humano pendente |
| ABUSE-06 / lote misto | lote atômico | local / `e77061e` | `PASS técnico` | `access-service.test.ts` verifica zero parcial | Codex; humano pendente |
| ABUSE-07 / script/injeção | formulário/filtro | local / `e77061e` | `PARTIAL` | validação/escape estrutural presentes; caso nominal completo não registrado | Codex; humano pendente |
| ABUSE-08 / sessão antiga | logout/desabilitação/senha | local / `e77061e` | `PASS técnico` | revogação, rotação e conta inativa na API 49/49 | Codex; humano pendente |
| ABUSE-09 / rajada login/reset | throttle uniforme | local / `e77061e` | `PASS técnico` | progressão e resposta uniforme em `access-service.test.ts` | Codex; humano pendente |
| ABUSE-10 / falha banco/auditoria | rollback + erro seguro | local / `e77061e` | `PARTIAL` | rollback unitário e financeiro; injeção nominal integrada de log/correlação incompleta | Codex; humano pendente |
| ABUSE-11 / transição financeira indevida | API/transação | PostgreSQL local / `e77061e` | `PASS técnico` | harness financeiro PASS | Codex; humano pendente |
| ABUSE-12 / segredo em agente/log/evidência | bloqueio/sanitização | política e diff / `e77061e` | `PARTIAL` | nenhum segredo foi exposto nesta revisão; ensaio formal de incidente não executado | Codex; humano pendente |

## Condições de atualização

- Submeter a correção local do harness à revisão humana antes de incorporá-la ao histórico compartilhado.
- Registrar comando, ambiente, versão, observado e revisor humano para qualquer promoção a `PASS` de gate.
- Manter TEST-006/007/014/015, TEST-017 e SEC-11 como `NOT_RUN` até execução real.
- TEST-016 só pode fechar após carga de 5 minutos/p95 e percurso formal de acessibilidade com aceite nominal.

Histórico: 2026-12-03 — v0.2 reteste acadêmico corrigido; v0.1 matriz nominal inicial reconciliada com a revisão de `e77061e`.
