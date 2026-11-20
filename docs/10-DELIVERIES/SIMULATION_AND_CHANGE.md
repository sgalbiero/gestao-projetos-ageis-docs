# Simulação de tarefa e replanejamento

> Identificador: DOC-016 | Versão: 0.1 | Status: DRAFT | Atualização: 2026-11-19

## T05 / R01 — percurso manual de desenho

**Simulação narrativa, sem executar harness, modelos ou testes do produto.** Entradas numéricas são fictícias; saídas e falhas são esperadas/hipotéticas, não observadas. Modelos e H02 são candidatos da [seleção](../03-ARCHITECTURE/MODEL_HARNESS_SELECTION.md), dependentes de aprovação. Para simular execução real, substituir as versões simbólicas por hashes efetivos.

| Etapa | Entrada / contexto / agente-modelo | Ferramenta ou controle proposto | Saída/evidência esperada |
| --- | --- | --- | --- |
| 0 — autorizar | T05, R01, AC01, TEST-001/004/005/009; spec v0.2 e base identificada; somente registros fictícios de A/B | Pessoa + preflight conferem Q02/Q05/Q06 e paths | Autorização e manifesto ou bloqueio; hoje não há aprovação registrada, portanto o percurso permanece conceitual |
| 1 — planejar | M01 recebe requisito e contrato de acesso, sem banco real | Leitura permitida | Plano: soma por aluno/disciplina/período, patch e testes negativos; humano revisa escopo |
| 2 — produzir | M02 recebe plano e arquivos mínimos em área isolada | Leitura/patch e comando de teste permitido | Diff proposto e evidências esperadas; sem commit automático no trabalho compartilhado |
| 3 — detectar falha simulada | Hipótese: consulta filtra disciplina, mas omite aluno; A recebe total com registros de B | TEST-004 compara dados de A e B diretamente na API | FAIL hipotético; bloqueia integração mesmo que total numérico coincida em outra amostra |
| 4 — registrar/corrigir | Checkpoint preserva falha, custo, tentativas e base; Software investiga com AI Engineer | Uma correção por M02 dentro de 2 tentativas totais e saldo | Patch de escopo e novo rastro; se saldo/tempo insuficiente, BLOCKED para pessoa |
| 5 — verificar | Reexecutar TEST-001/004/005/009 e negações aplicáveis | Testes determinísticos; M03 lê diff/evidências por se tratar de acesso | Resultados esperados corretos, achados e limitações; modelo não aprova |
| 6 — revisar/liberar | Evidências e versão final de T05/T07.1 | Software revisa, Platform confirma controles, Produto aceita | Aprovação humana a registrar antes da release; rollback de código e tratamento de dados conforme plano |

Envelope ilustrativo por execução (inclui a falha/correção): M01 1 × 8k/2k; M02 3 × 12k/3k (duas chamadas normais + uma correção); M03 1 × 10k/2k. Total 5 chamadas, 54k entrada e 13k saída; US$ 0,188 = R$ 1,034 na premissa de câmbio. Cabe em 80k/20k e US$ 1/tarefa; não prova que o tempo de 15 min será suficiente. Este exemplo corresponde a uma das quatro correções já incluídas no [orçamento](../08-OPERATIONS/COSTS.md), não é consumo adicional.

## Evento principal de mudança — 50% mais tokens

Evento hipotético selecionado para exercício, não comunicado como fato pelo professor. Baseline: spec v0.2 mantém R01–R03, 148 h e orçamento base da revisão documental.

| Artefato | Alteração proposta no cenário EVT-01 | Impacto |
| --- | --- | --- |
| spec | Funcionalidades e aceites mantidos; registrar restrição de custo, sem inventar regra de negócio | Sem alteração de escopo do produto |
| plan / contrato | Mesmos modelos e limites máximos, mantendo contador/reserva antes de chamar | Não aumentar teto automaticamente; execução ilustrativa vira 81k/19,5k e excede entrada de 80k: bloquear/reduzir contexto com humano |
| tasks / capacidade | Análise e revisão do evento em T09 já alocadas, sem horas extras nesta hipótese | 148 h e quatro semanas mantidas **se** houver redução de contexto aceita ou tarefas couberem nos limites; não presumir mais retrabalho |
| custos | Multiplicar somente tokens previstos por 1,5, sem novo fator de retry | API US$ 4,3161; construção com reserva R$ 22.003,23; aumento R$ 8,70 |
| evidências | Comparar baseline/cenário, contadores, bloqueio e decisão sobre contexto | Nenhum teste executado; registrar observado em rodada futura |

O orçamento de sensibilidade dimensiona consumo total; não autoriza violar limites de tarefa. Se reduzir contexto prejudicar critérios ou exigir novas chamadas/horas, recalcular e revisar escopo/prazo antes de prosseguir. Reserva financeira não cria horas de Software.

## Contingência adicional — indisponibilidade de M02 por 48 h

Hipótese EVT-02 separada, não cumulativa com EVT-01: M03 só foi proposto como revisor, sem homologação de fallback de código. Parar tarefas de execução com M02; não enviar contexto a outro fornecedor por conveniência. AI Engineer e Platform investigam e reconciliam chamadas com cobrança incerta. Produto pode adiantar decisões, documentação e revisão já previstas em T09/T10.

Se recuperação ocorrer antes da janela crítica e trabalho puder ser reordenado, esforço/custo baseline podem ser mantidos, sem garantia. Se perder a janela de Software, a folga semanal desse papel é zero: prazo ou escopo dependem de decisão humana. Alternativa quantificada para aprovar: habilitar outro modelo executor exige nova política de dados, integração e avaliação; hipótese de 4 h A + 2 h S + 2 h P = 8 h e R$ 1.120 humanos, mais API/infra a cotar. Total iria a 156 h, mas A42 e S42 excederiam 40 h/pessoa; não cabe apenas pela soma global. Substituir tarefas e reestimar ou renegociar janela; não somar preço desconhecido a um total fictício.

## Próxima rodada de evidências

O grupo deve fornecer quatro registros individuais de pré-game (até meia página cada, ao menos duas fontes aplicadas), validar decisões e percorrer esta simulação em reunião. Registrar contribuição real, crítica aceita/rejeitada, evidência e mudança de versão; o agente não produz esses registros como se fossem dos integrantes. SDD permite revisar spec/plano/custos a cada feedback, com versões e aceite; a sequência de artefatos não torna o ciclo imutável.

Histórico: 2026-11-19 — percurso manual, falha de isolamento e cenários de mudança, sem resultados inventados.
