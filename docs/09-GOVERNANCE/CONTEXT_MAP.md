# Mapa de contexto por tipo de tarefa

> Identificador: DOC-028 | Versão: 0.1 | Status: DRAFT | Atualização: 2026-11-25

Use este mapa para carregar contexto suficiente sem ler todo o repositório. AGENTS, QUICKSTART, PROJECT_STATUS e o estado Git são obrigatórios em qualquer tarefa. Adicione somente as rotas pertinentes abaixo.

| Tipo de tarefa | Contexto obrigatório | Saída esperada |
| --- | --- | --- |
| Diagnóstico/retomada | [Bootstrap](../00-QUICKSTART/AGENT_BOOTSTRAP.md), [índice](../00-QUICKSTART/DOCUMENTATION_INDEX.md), [questões](OPEN_QUESTIONS.md) | Estado observado, lacunas e próximo passo independente |
| Requisito/caso de uso | [Spec](../02-REQUIREMENTS/spec.md), [piloto](../02-REQUIREMENTS/PILOT_DEFINITION.md), [casos/exceções](../02-REQUIREMENTS/USE_CASES_AND_EXCEPTIONS.md), fontes indicadas no índice | Regra, aceite, negativas, dependências e perguntas |
| Página/componente | Requisito correspondente, [diretrizes de UI](../04-DESIGN/UI_GUIDELINES.md), matriz de segurança e registro de componentes | Fluxo, estados, acessibilidade, reuso e testes |
| Endpoint/contrato | [Plano](../03-ARCHITECTURE/plan.md), [padrões de engenharia](../03-ARCHITECTURE/ENGINEERING_STANDARDS.md), segurança, casos/exceções | Contrato proposto, erros, autorização, idempotência e testes |
| Banco/migration | Plano, padrões de engenharia, invariantes, política operacional e decisões aprovadas | Impacto, migration reversível/recuperável e verificação |
| Autenticação/permissão | [Baseline de segurança](../07-QUALITY/SECURITY_BASELINE.md), casos de uso, questões Q05/Q06, decisões aprovadas | Matriz/contrato, ameaças, negativas e aprovação humana |
| Regra de negócio | Spec, casos/exceções, decisões aprovadas, questões abertas | Regra rastreável; nenhuma implementação enquanto houver decisão bloqueante |
| Correção de bug | Requisito, implementação afetada, teste/regressão e problemas conhecidos | Causa, correção delimitada, teste de regressão e evidência |
| Refatoração | Padrões de engenharia, contratos, análise de impacto e testes existentes | Comportamento preservado e impacto verificado |
| Segurança/revisão | Baseline de segurança, política de agentes, diff/contrato e validação | Achados priorizados, evidência, correção e reteste |
| Teste/liberação | [Validação](../07-QUALITY/VALIDATION.md), [gates](../07-QUALITY/QUALITY_GATES.md), operações | Registro de ambiente, comando, esperado/observado e gate |
| Dependência | Política operacional, arquitetura, licença/custo e verificação de compatibilidade | Justificativa, alternativa, aprovação e lockfile |
| Deploy/rollback/incidente | [Operações](../08-OPERATIONS/OPERATIONS_POLICY.md), versão e evidências do gate | Plano, aprovação, observação e recuperação |
| Handoff/status | [Estado](../00-QUICKSTART/PROJECT_STATUS.md), registro do projeto, diff e evidências | Realizado, pendente, decisões, riscos e próximo passo |

## Regra de carregamento

- Leia o documento inteiro quando ele for selecionado pelo mapa; não use apenas títulos.
- Siga links adicionais somente quando necessários para resolver a tarefa.
- Fontes originais são consultadas quando houver divergência ou requisito sem evidência consolidada.
- Não carregar preços, modelos, originais e documentos acadêmicos em tarefas de produto sem relação demonstrada.
- Se um arquivo indicado ainda não existir em código, use o documento canônico e registre a ausência; não invente uma implementação de referência.

Histórico: 2026-11-25 — mapa inicial de contexto, tarefas e entregáveis para reduzir carga irrelevante.
