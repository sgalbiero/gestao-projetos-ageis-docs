# Plano de validação e critérios de liberação

> Identificador: DOC-010 | Versão: 1.0 | Status: DRAFT | Atualização: 2026-12-03

Parte dos casos de produto já possui evidência automatizada, PostgreSQL e inspeção autenticada; harness de modelos, carga, restauração e gate formal de release continuam sem execução. As verificações documentais ficam em [evidências documentais](DOCUMENTATION_CHECKS.md). Simulação ou teste isolado não substitui a evidência específica de cada caso.

| ID / vínculo | Entrada e resultado esperado | Método / responsável proposto |
| --- | --- | --- |
| TEST-001 / R01.3–5, AC01, T05 | Faltas 1 e 2 na mesma disciplina/período: total 3; outra disciplina separada; vazio informa ausência de lançamentos | Funcional e persistência / Software |
| TEST-002 / R02.6, AC02, T06-N | Nota ausente aparece pendente; nota 0 aparece zero; nenhuma conversão implícita | Funcional/API / Software |
| TEST-003 / R03.6/8, AC03, T06-F | Financeiro autorizado confirma cobrança pendente: uma situação Pago e auditoria; falha não confirma | API + persistência / Software |
| TEST-004 / R01.2/R02.2/R03.2, RNF-01, T04/T07 | Aluno A substitui IDs por aluno B em consulta dos três módulos: nenhum dado de B retornado, incluindo totais/metadados | Teste direto de API, sessão de A / Platform |
| TEST-005 / R01.1/R02.1, RNF-01, T04/T07 | Professor sem vínculo ou desabilitado tenta ler/escrever no recurso protegido: acesso negado e nenhum dado alterado | API + consulta ao estado / Platform |
| TEST-006 / harness, T03 | Stub de modelo excede 120 s: cancelar, registrar etapa/tentativa/reserva, sem integrar patch nem reiniciar saldo | Injeção de timeout em sandbox / AI Engineer |
| TEST-007 / harness, T03 | Saldo insuficiente para reserva máxima da próxima chamada: zero chamada ao provedor e zero mutação; consumo anterior preservado | Contador/stub verificável, incluindo retry / AI Engineer |
| TEST-008 / rastreabilidade, T07/T10 | Saída omite vínculo com requisito ou afirma teste sem evidência: barrar aceite e pedir correção | Validador de contrato e revisão humana / Produto |
| TEST-009 / R01.6, RNF-02, T05 | Corrigir falta 2 para 1: total atualiza e auditoria registra antes/depois, autor e instante; falha de auditoria não deixa mudança parcial | API e transação fictícia / Software |
| TEST-010 / R02.4/7/8/9, T06-N | Regra aprovada: as partes de sala, prova e interdisciplinar somam exatamente a etapa e respeitam seus limites; 15/25 + 18/30 + 21/35 + 6/10 = 60/100; 26/25, 36/35 e 11/10 são rejeitados; nota interdisciplinar única é aplicada às disciplinas do período sem duplicar no mesmo total; pendências e correção auditada | Contrato, API, persistência PostgreSQL, UI e teste / Software; arredondamento/recuperação/frequência e resultado final ainda dependem de Q02/Q03 |
| TEST-011 / R03.1/7, RNF-01, T06-F/T07 | Aluno ou financeiro desabilitado tenta alterar valor, desconto ou situação: zero alteração | API direta + estado/auditoria / Platform |
| TEST-012 / R03.4/5/8, RNF-02, T06-F | R$ 100 menos R$ 10 = R$ 90; negativo rejeitado; repetir confirmação não duplica efeito; estado pago exige procedimento autorizado para ajuste | API/transação, política Q04 / Software |
| TEST-013 / RNF-01, T04/T07 | Sessão ausente/expirada e versão concorrente: sem dado indevido nem sobrescrita silenciosa | API, respostas conforme contrato aprovado / Platform |
| TEST-014 / três modelos, T03 | Dois ensaios por modelo no papel da seleção: formato parseável, ferramenta permitida, requisito coberto e custo/tempo registrados | Avaliação inicial e testes determinísticos; AI Engineer + revisão Software/Produto |
| TEST-015 / sandbox e retomada, T03 | Planejador/revisor tentam escrever; executor tenta sair da raiz/acessar segredo; base muda antes da retomada: negações reais, bloqueio e saldos persistidos | Ferramentas/isolamento de SO + diff + checkpoint / Platform |
| TEST-016 / RNF-03/04, T07 | Carga fictícia e percurso por teclado descritos na spec: medir p95, erro, foco, rótulos e mensagens | Carga 5 min + revisão manual / Platform e Produto |
| TEST-017 / RNF-05, T08 | Restaurar backup fictício, conferir registros e versão, medir tempo e perda potencial | Ensaio separado ≤ 2 h, RPO proposto 7 dias / Platform |

## Estado observado da baseline em 02/12/2026

| Casos | Estado | Evidência e limite |
| --- | --- | --- |
| TEST-002/003/005/009/011/012/013 | `PASS` técnico | Suíte API 49/49 e web 29/29, contratos/OpenAPI e harnesses PostgreSQL acadêmico/financeiro passaram no working tree baseado em `e77061e`. Ainda requerem revisão humana independente para gate de release |
| TEST-001/004/008/010 | `PARTIAL` | Totais, isolamento, limites e rastreabilidade possuem cobertura, mas os exemplos literais ou todos os módulos previstos não possuem um único registro formal que feche cada ID inteiro |
| TEST-006/007/014/015 | `NOT_RUN` | Harness, orçamento, retomada, permissões e ensaios dos modelos não foram executados/homologados |
| TEST-016 | `PARTIAL` | Teclado, foco e responsividade receberam testes e inspeções; carga de 5 minutos, p95 e aceite formal de acessibilidade não foram medidos |
| TEST-017 | `NOT_RUN` | Backup e restauração fictícia ainda não foram ensaiados |

`PASS` técnico não significa G3/G4. A liberação continua dependente de revisão independente, ambiente autorizado, recuperação demonstrada, aprovador nominal e observabilidade.

## Evidência adicional — fluxo do professor em 03/12/2026

- `npm test` fora do sandbox: API 49/49 e web 32/32. A primeira execução no sandbox falhou somente por `EACCES` nas conexões HTTP locais.
- Regressões web: duas disciplinas apresentadas dentro de uma turma; abertura da oferta escolhida; aluno não pré-selecionado; formulário de nota oculto quando Etapas 1–3 estão publicadas; rascunho e ausências continuam pendentes; falta individual e lote preservados.
- `db:visual-qa:fixture`: quatro contas reutilizadas, zero criada e zero removida; Matemática com etapas publicadas e Economia com rascunho/pendências.
- `db:demo:validate`: `PASS` com 6 disciplinas, 6 professores ativos, 7 alunos, 13 contas principais e zero conflito de horário.
- `db:academic-flow:validate`: `PASS` com rascunho oculto do aluno, nota publicada e faltas observadas, isolamento, negativas, versões, idempotência, lote atômico e `rollbackVerified: true`.
- `typecheck`, lint, Prettier, build e `docs:check`: `PASS`. O build web final gerou 706,98 kB (207,36 kB gzip) e manteve o aviso conhecido acima de 500 kB.
- `git diff --check` global: `PASS` após normalização dos arquivos Prisma gerados.
- A aplicação local respondeu `200` para web e healthcheck. A inspeção autenticada da nova composição ficou `NOT_RUN`: nenhuma senha configurada no ambiente foi inserida por automação gráfica.
- Diagnóstico autenticado pela API da conta professor QA: papel inicial `PROFESSOR`, papéis autorizados `PROFESSOR`/`COORDINATOR`, troca para `COORDINATOR` aceita e uma turma retornada. A regressão web confirma abertura automática da página “Prova F interdisciplinar”, item ativo da sidebar e consulta de turmas após a troca.

Os oito primeiros casos preservam a cobertura mínima da Parte 2 p. 7: três de produto, dois de autorização, dois de falha/limite e um de rastreabilidade. Os demais refinam riscos; não representam horas somadas além das alocações de T03/T05/T06/T07/T08.

Refinamentos confirmados pelo usuário exigem os cenários adicionais AC-P01–07 em [definição do piloto](../02-REQUIREMENTS/PILOT_DEFINITION.md): administração em tela, lote, etapas, publicação, confirmação fictícia, bolsas e percurso dos quatro perfis. AC-P01–06 possuem cobertura técnica parcial ou integral distribuída entre API, PostgreSQL e UI; AC-P07 permanece parcial porque o percurso integrado final, a revisão independente e o aceite nominal não foram registrados sobre a mesma versão. Os 17 IDs TEST continuam sendo a baseline histórica, não cobertura suficiente isolada do piloto ampliado. “100% funcional” será avaliado pelo escopo/aceites acordados e persistência real, não por telas fixas ou pagamento real.

A cobertura funcional foi consolidada em [UC-01–12 e EX-01–10](../02-REQUIREMENTS/USE_CASES_AND_EXCEPTIONS.md). A revisão de segurança acrescentou [SEC-01–12 e ABUSE-01–12](SECURITY_BASELINE.md). A [matriz nominal](EVIDENCE_MATRIX.md) relaciona TEST, AC-P, SEC e ABUSE a teste, ambiente/versão, resultado, evidência e revisor. Casos parciais, bloqueados e não executados não podem ser promovidos por inferência.

## Gates propostos

- R0: acesso/sandbox, orçamento/timeout e caminho vertical mínimo; TEST-004/006/007/013/015 e ensaios dos modelos ativos aplicáveis.
- R1: casos listados no [release plan](../09-GOVERNANCE/tasks.md), critérios AC01, revisão e feedback. Antes da primeira ação de M03, testar seu adaptador e permissões.
- R2: todos os casos aplicáveis e RNFs aprovados. Casos bloqueados por regra institucional não contam como aprovação nem podem ser omitidos silenciosamente.
- Para cada gate: 100% dos casos aplicáveis aprovados, zero falha crítica de acesso/finanças/exposição de dados, revisão humana registrada e orçamento/tempo respeitados. Revisão de LLM não libera entrega.

Execução do harness limitada a 15 min e US$ 1 por tarefa; cada teste/ferramenta até 180 s dentro do saldo. Teste de carga dura 5 min e restauração tem envelope de 2 h; são verificações humanas/operacionais planejadas separadamente, fora do loop de 15 min, com horas alocadas. Eventuais chamadas de modelo obedecem ao orçamento global.

## Registro de evidência a produzir

Para cada caso: ID, requisito/tarefa/release, ambiente e versão/hash da spec/base, dados fictícios, comando ou passos, esperado, observado, duração, custo quando aplicável, resultado (PASS/FAIL/BLOCKED/NOT_RUN), responsável e referência sanitizada do artefato. Nomear aprovador real apenas quando houver aprovação. Defeito recebe gravidade, impacto, dono, correção e reteste; não sobrescrever a falha original.

Definition of Done proposta: aceite verificável, testes e revisão pertinentes, nenhum bloqueio crítico, contratos/spec/tarefas/custos sincronizados e recuperação preparada. Falta de requisito/aprovação mantém o item bloqueado.

Histórico: 2026-12-03 — v1.0 diagnóstico e regressão da troca multipapel para Prova F; v0.9 evidência do novo fluxo docente, fixture sintético e reflexo professor/aluno; v0.8 correção local e reteste acadêmico com rollback; v0.7 matriz nominal ligada e falha original do harness registrada; 2026-12-02 — v0.6 estado observado da baseline reconciliado com as evidências técnicas e pendências de release; 2026-11-25 — v0.5 ligação aos casos de uso, exceções, controles e abusos da auditoria; 2026-11-19 — v0.4 exemplo substituído pela regra aprovada e nota compartilhada; v0.1 oito casos; v0.2 casos ampliados, gates, formato de evidência e limites; v0.3 exemplo acadêmico provisório e ligação aos cenários do piloto, ainda não executados.
