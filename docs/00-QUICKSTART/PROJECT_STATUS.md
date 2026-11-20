# Estado do projeto

> Identificador: DOC-003 | Versão: 0.6 | Status: DRAFT | Atualização: 2026-11-19

## Evidência observada

- Fase: refinamento do piloto acadêmico funcional e documentação da R1; requisitos do usuário confirmados em DEC-P01–08, caminho A e regras principais aprovados em [R1-DEC01–08](../09-GOVERNANCE/R1_APPROVED_DECISIONS.md).
- Fontes originais preservadas: Parte 1 DOCX, briefings PDF, diretrizes do template e registro de aula.
- Documentado: requisitos das três funções e IDs; aceites/RNFs propostos; duas visões e três ADRs; opções de harness e três modelos com fontes consultadas em 19/11/2026; contrato operacional.
- Baseline anterior aos refinamentos do piloto: 148/160 h, nenhum papel acima de 10 h/semana; 12 h livres, baseline original supunha um titular por papel; agora o grupo confirmou atuação conjunta, exigindo matriz nominal de carga. Construção simulada R$ 21.994,53 com reserva; operação R$ 699,20/mês. Fonte editável/cálculo disponíveis; cobertura dos novos detalhes ainda exige reestimativa.
- Quickstart incremental: sete rules e quatro skills; instruções reutilizáveis sem stack de aplicação.
- Verificações documentais e limites: [registro](../07-QUALITY/DOCUMENTATION_CHECKS.md).
- Diagnóstico para iniciar código: [prontidão](IMPLEMENTATION_READINESS.md), com análise de DESIGN.md, alternativas UI, reuso e jornadas por perfil; propostas sem seleção/aprovação.
- [Definição atual do piloto](../02-REQUIREMENTS/PILOT_DEFINITION.md): quatro perfis; admin cria contas/perfis em tela e concede bolsas até 100% por curso/mensalidade; faltas individuais/em lote; 100 pontos, três etapas, mínimo 60 e publicação docente em uma semana; regra vigente 25/30/35 + 10 de nota interdisciplinar única para todas as disciplinas do período, entre etapas 2 e 3; financeiro confirma pagamentos fictícios pela tela.
- Visual institucional claro e React + Material UI Community aprovados; ADR-004 é APPROVED para caminho A. Verificação de PATH encontrou node/npm e não encontrou php/composer/psql/docker; não comprova ambiente homologado.
- Fechamento da R1 até meia-noite de 19/11 informado pelo usuário: [opções e pacote F1–F8](../10-DELIVERIES/R1_DECISION_OPTIONS.md) preparados para decisão; briefing conferido por extração textual. Usuário aprovou os sete itens com alteração de pontuação; registro R1-DEC01–08.

## Sem evidência de execução

Aplicação, harness, sandbox, chamadas aos modelos do projeto, testes de produto, CI, implantação, carregamento/comportamento das rules/skills no Cursor e liberação. Aprovação documental da direção não equivale a execução. Os 17 casos TEST e os sete cenários AC-P são planejados; simulação de tarefa/falha e eventos é narrativa. Confirmação de requisito não demonstra execução.

## Pendências e riscos

[Q01–Q09](../09-GOVERNANCE/OPEN_QUESTIONS.md): integrantes/papéis, registros de pré-game, regras institucionais, políticas de acesso/dados, ADRs/modelos/harness, orçamento e piloto. Compatibilidade tem base documental por adaptadores, sem combinação de versões testada. Reuso/habilidades e suficiência de VM/horas não demonstrados em execução. Câmbio é hipótese, tributos não cotados. Backup semanal atende somente ao RPO proposto do piloto, ainda sem aceite.

Q02–Q05/Q08/Q10–Q13 foram parcialmente respondidas pelo usuário; remanescentes em OPEN_QUESTIONS. Prioridades: detalhar contratos e responsável da prova interdisciplinar, vigência dos benefícios e cargas/responsáveis por tarefa. Não solicitar novamente as escolhas já aprovadas. Não importar aprovação por frequência de outra faculdade nem marcar bolsa integral como recebimento por inferência. Revisar tarefas/capacidade após as escolhas.

## Próximos passos

1. Grupo confirmado: Vinicius Eduardo, Pedro Wincler, João Augusto e Júlio Martins; atuação conjunta. Revisar [R1](../10-DELIVERIES/R1.md), indicar responsáveis por tarefa e fornecer registros individuais reais.
2. Preparar R2/R3 acadêmicas de 26/11: percorrer [simulação](../10-DELIVERIES/SIMULATION_AND_CHANGE.md), confirmar evento e contratos.
3. Após autorização, demonstrar adaptadores/permissões/limites e registrar versões/evidências. Sem autorização/ambiente, manter desenho manual e relatar limite.
4. Preparar dossiê final de 8–12 páginas para R4 acadêmica de 03/12, sem criar registros em nome dos integrantes.
5. Evoluir skills restantes quando houver necessidade/capacidade; validar cinco cenários antes de declarar template 1.0.
6. Para iniciar o produto, revisar a proposta do piloto em rodadas: base técnica/visual → acesso/cadastros → notas/faltas → bolsas/financeiro → contrato/ambiente e primeira fatia. As confirmações já fornecidas não precisam ser solicitadas novamente.

Datas acadêmicas não definem automaticamente o início das quatro semanas simuladas do produto. A revisão documental não compromete entrega funcional nem contrata serviços.

Histórico: 2026-11-19 — v0.6 aprovações, equipe e interdisciplinar compartilhada; v0.1 diagnóstico; v0.2 revisão da R1; v0.3 prontidão para código; v0.4 requisitos confirmados e propostas do piloto; v0.5 opções para fechar a R1 no prazo informado.
