# Plano de validação e critérios de liberação

> Identificador: DOC-010 | Versão: 0.5 | Status: DRAFT | Atualização: 2026-11-25

**Casos de produto e harness não executados.** As verificações documentais reais são registradas separadamente em [evidências documentais](DOCUMENTATION_CHECKS.md). Simulação não demonstra aplicação, integração, sandbox nem qualidade dos modelos.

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
| TEST-010 / R02.4/7/8/9, T06-N | Regra aprovada: 15/25 + 18/30 + 21/35 + 6/10 = 60/100; 26/25, 36/35 e 11/10 rejeitados; nota interdisciplinar única aplicada às disciplinas do período sem duplicar no mesmo total; pendências e correção auditada | Tabela de exemplos do piloto + teste / Software; arredondamento/recuperação/frequência e resultado final ainda dependem de Q02/Q03 |
| TEST-011 / R03.1/7, RNF-01, T06-F/T07 | Aluno ou financeiro desabilitado tenta alterar valor, desconto ou situação: zero alteração | API direta + estado/auditoria / Platform |
| TEST-012 / R03.4/5/8, RNF-02, T06-F | R$ 100 menos R$ 10 = R$ 90; negativo rejeitado; repetir confirmação não duplica efeito; estado pago exige procedimento autorizado para ajuste | API/transação, política Q04 / Software |
| TEST-013 / RNF-01, T04/T07 | Sessão ausente/expirada e versão concorrente: sem dado indevido nem sobrescrita silenciosa | API, respostas conforme contrato aprovado / Platform |
| TEST-014 / três modelos, T03 | Dois ensaios por modelo no papel da seleção: formato parseável, ferramenta permitida, requisito coberto e custo/tempo registrados | Avaliação inicial e testes determinísticos; AI Engineer + revisão Software/Produto |
| TEST-015 / sandbox e retomada, T03 | Planejador/revisor tentam escrever; executor tenta sair da raiz/acessar segredo; base muda antes da retomada: negações reais, bloqueio e saldos persistidos | Ferramentas/isolamento de SO + diff + checkpoint / Platform |
| TEST-016 / RNF-03/04, T07 | Carga fictícia e percurso por teclado descritos na spec: medir p95, erro, foco, rótulos e mensagens | Carga 5 min + revisão manual / Platform e Produto |
| TEST-017 / RNF-05, T08 | Restaurar backup fictício, conferir registros e versão, medir tempo e perda potencial | Ensaio separado ≤ 2 h, RPO proposto 7 dias / Platform |

Os oito primeiros casos preservam a cobertura mínima da Parte 2 p. 7: três de produto, dois de autorização, dois de falha/limite e um de rastreabilidade. Os demais refinam riscos; não representam horas somadas além das alocações de T03/T05/T06/T07/T08.

Refinamentos confirmados pelo usuário exigem os cenários adicionais AC-P01–07 em [definição do piloto](../02-REQUIREMENTS/PILOT_DEFINITION.md): administração em tela, lote, etapas, publicação, confirmação fictícia, bolsas e percurso dos quatro perfis. Todos NOT_RUN; detalhes pendentes não contam como aceite. Os 17 IDs TEST são a baseline do plano, não cobertura suficiente demonstrada do piloto ampliado; integrar os novos cenários e reestimar antes da execução. “100% funcional” será avaliado pelo escopo/aceites acordados e persistência real, não por telas fixas ou pagamento real.

A cobertura funcional foi consolidada em [UC-01–12 e EX-01–10](../02-REQUIREMENTS/USE_CASES_AND_EXCEPTIONS.md). A revisão de segurança acrescentou [SEC-01–12 e ABUSE-01–12](SECURITY_BASELINE.md). Esses identificadores complementam, mas não aumentam artificialmente a baseline histórica de 17 casos `TEST`; devem ser convertidos em testes executáveis e associados ao ambiente/versão quando a fundação existir. Todos permanecem `NOT_RUN`.

## Gates propostos

- R0: acesso/sandbox, orçamento/timeout e caminho vertical mínimo; TEST-004/006/007/013/015 e ensaios dos modelos ativos aplicáveis.
- R1: casos listados no [release plan](../09-GOVERNANCE/tasks.md), critérios AC01, revisão e feedback. Antes da primeira ação de M03, testar seu adaptador e permissões.
- R2: todos os casos aplicáveis e RNFs aprovados. Casos bloqueados por regra institucional não contam como aprovação nem podem ser omitidos silenciosamente.
- Para cada gate: 100% dos casos aplicáveis aprovados, zero falha crítica de acesso/finanças/exposição de dados, revisão humana registrada e orçamento/tempo respeitados. Revisão de LLM não libera entrega.

Execução do harness limitada a 15 min e US$ 1 por tarefa; cada teste/ferramenta até 180 s dentro do saldo. Teste de carga dura 5 min e restauração tem envelope de 2 h; são verificações humanas/operacionais planejadas separadamente, fora do loop de 15 min, com horas alocadas. Eventuais chamadas de modelo obedecem ao orçamento global.

## Registro de evidência a produzir

Para cada caso: ID, requisito/tarefa/release, ambiente e versão/hash da spec/base, dados fictícios, comando ou passos, esperado, observado, duração, custo quando aplicável, resultado (PASS/FAIL/BLOCKED/NOT_RUN), responsável e referência sanitizada do artefato. Nomear aprovador real apenas quando houver aprovação. Defeito recebe gravidade, impacto, dono, correção e reteste; não sobrescrever a falha original.

Definition of Done proposta: aceite verificável, testes e revisão pertinentes, nenhum bloqueio crítico, contratos/spec/tarefas/custos sincronizados e recuperação preparada. Falta de requisito/aprovação mantém o item bloqueado.

Histórico: 2026-11-25 — v0.5 ligação aos casos de uso, exceções, controles e abusos da auditoria; 2026-11-19 — v0.4 exemplo substituído pela regra aprovada e nota compartilhada; v0.1 oito casos; v0.2 casos ampliados, gates, formato de evidência e limites; v0.3 exemplo acadêmico provisório e ligação aos cenários do piloto, ainda não executados.
