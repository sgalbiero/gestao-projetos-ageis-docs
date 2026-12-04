# Índice da documentação

> Identificador: DOC-004 | Versão: 1.4 | Status: DRAFT | Atualização: 2026-12-03

| Documento | Uso |
| --- | --- |
| [Catálogo das fontes locais](../01-SOURCES/SOURCE_CATALOG.md) | Rastreabilidade dos originais ignorados no Git |
| [Quickstart](QUICKSTART.md), [bootstrap](AGENT_BOOTSTRAP.md), [estado](PROJECT_STATUS.md), [registro](PROJECT_REGISTRY.md) | Entrada, continuidade, capacidades e referências |
| [Guia de instalação e continuidade](CONTINUATION_GUIDE.md) | Dependências, PostgreSQL, `.env`, migrations, validação e retomada por outro integrante |
| [Prompts de setup e continuidade](PROMPTS_SETUP_AND_CONTINUATION.md) | Prompts reutilizáveis para configurar ambiente local e retomar implementação |
| [Checklist de notas e professores](NOTES_AND_PROFESSORS_CHECKLIST.md) | Execução incremental, evidências e itens para revisão final do usuário |
| [Prontidão para implementação](IMPLEMENTATION_READINESS.md) | Lacunas, análise DESIGN.md/UI, reuso, jornadas por perfil e perguntas para fornecer regras |
| [Prontidão para começar hoje](START_TODAY.md) | Veredito, decisões mínimas, primeira fatia segura e bloqueios de produção |
| [Prompt executável de implementação](IMPLEMENTATION_QUICKSTART_PROMPT.md) | Preflight, scaffold, primeira fatia, verificação e handoff controlados |
| [Preflight da primeira fatia](../07-QUALITY/IMPLEMENTATION_PREFLIGHT.md) | Responsáveis, ambiente observado, bloqueios e retomada da execução |
| [Piloto funcional — decisões e propostas](../02-REQUIREMENTS/PILOT_DEFINITION.md) | DEC-P01–08, pesquisa 30/30/40, visual, alternativas técnicas/ADR-004, bolsas e cenários dos quatro perfis |
| [Constituição](../09-GOVERNANCE/constitution.md) e [governança](../09-GOVERNANCE/GOVERNANCE.md) | Fontes canônicas de princípios/autonomia |
| [Política de engenharia por agentes](../09-GOVERNANCE/AI_ENGINEERING_POLICY.md) | Autonomia, restrições, princípios e antipadrões |
| [Mapa de contexto](../09-GOVERNANCE/CONTEXT_MAP.md) e [workflow](../09-GOVERNANCE/DEVELOPMENT_WORKFLOW.md) | Documentos por tarefa, impacto, execução e handoff |
| [Questões e conflitos](../09-GOVERNANCE/OPEN_QUESTIONS.md) | Q01–Q13 e interpretações |
| [Evolução do template](TEMPLATE_EVOLUTION.md) | Rules/skills, cópia e aceite |
| [Decisões aprovadas da R1](../09-GOVERNANCE/R1_APPROVED_DECISIONS.md) | R1-DEC01–08, aprovação explícita, equipe conjunta e nota interdisciplinar compartilhada |
| [Decisões aprovadas da fundação](../09-GOVERNANCE/FOUNDATION_APPROVED_DECISIONS.md) | FND-DEC01–07: monorepo, sessão, bootstrap, API, dados, campos mínimos e revisão |
| [Decisões aprovadas de implementação](../09-GOVERNANCE/IMPLEMENTATION_APPROVED_DECISIONS.md) | IMP-DEC01–22: direção técnica, segurança, frontend, acadêmico, administração, concorrência, financeiro, consultas, Prova F e distribuição docente |
| [R1](../10-DELIVERIES/R1.md) | Lacunas, revisão e incrementos acadêmicos |
| [PDF da R1](../../output/pdf/R1_Plataforma_Estudantil.pdf) | Síntese de oito páginas para revisão, com decisões aprovadas e pendências explícitas |
| [Opções para fechar a R1](../10-DELIVERIES/R1_DECISION_OPTIONS.md) | Caminhos A/B/C, pacote F1–F8, alternativas e informações humanas faltantes para a entrega |
| [Spec](../02-REQUIREMENTS/spec.md) | Regras, aceites e RNFs |
| [Casos de uso e exceções](../02-REQUIREMENTS/USE_CASES_AND_EXCEPTIONS.md) | Doze fluxos por ator, negativas, falhas e rastreabilidade |
| [Plan](../03-ARCHITECTURE/plan.md) | Duas visões, contratos lógicos, ADR-001–003 e ligação à proposta ADR-004 do piloto |
| [Padrões de engenharia](../03-ARCHITECTURE/ENGINEERING_STANDARDS.md) | Camadas propostas, módulos, invariantes, estados, erros e transações |
| [Proposta técnica da primeira fatia](../03-ARCHITECTURE/FIRST_SLICE_TECHNICAL_PROPOSAL.md) | Versões, árvore, schema, API, segurança, scripts, testes e decisões para liberar G0 |
| [Diretrizes de UI](../04-DESIGN/UI_GUIDELINES.md) | Páginas, estados, formulários, tabelas, acessibilidade e catálogo |
| [Seleção de modelos/harness](../03-ARCHITECTURE/MODEL_HARNESS_SELECTION.md) | Candidatos, preço, privacidade, compatibilidade e fontes |
| [Contrato do harness](../03-ARCHITECTURE/HARNESS_CONTRACT.md) | Estado, ferramentas, limites, falhas e retomada |
| [Tarefas e releases](../09-GOVERNANCE/tasks.md) | Dependências e horas por papel/semana |
| [Planning JSON](../09-GOVERNANCE/planning.json) e [cálculo](../../scripts/planning_report.py) | Fonte editável e reprodução numérica |
| [Custos](../08-OPERATIONS/COSTS.md) | Catálogo, hipóteses, construção/operação e sensibilidade |
| [Validação](../07-QUALITY/VALIDATION.md) | Casos de produto/harness, estado `PASS`/`PARTIAL`/`NOT_RUN` e critérios de liberação |
| [Gates de qualidade](../07-QUALITY/QUALITY_GATES.md) | Definition of Ready/Done, revisão, regressão e rastreabilidade |
| [Baseline de segurança](../07-QUALITY/SECURITY_BASELINE.md) | Ameaças, matriz de autorização, decisões protegidas, controles e abusos |
| [Matriz nominal de evidências](../07-QUALITY/EVIDENCE_MATRIX.md) | TEST, AC-P, SEC e ABUSE por ambiente, versão, resultado, evidência e revisor |
| [Revisão independente de e77061e](../07-QUALITY/INDEPENDENT_REVIEW_E77061E.md) | Achados técnicos/de segurança, impacto e condição de reteste do commit |
| [Política operacional](../08-OPERATIONS/OPERATIONS_POLICY.md) | Ambientes, segredos, dependências, migrations, deploy e incidentes |
| [Simulação e mudança](../10-DELIVERIES/SIMULATION_AND_CHANGE.md) | Percurso T05, falha e eventos |
| [Checagens documentais](../07-QUALITY/DOCUMENTATION_CHECKS.md) e [validador](../../scripts/validate_docs.py) | Evidências locais e limitações |

## Fontes preservadas

| Fonte | Localização relevante |
| --- | --- |
| [Planejamento Parte 1](../01-SOURCES/SOURCE_CATALOG.md#src-01) | Seções 1: recorte; 2: R01–R03 e stack; 3: 110 h; 4: custos históricos |
| [Briefing Parte 2](../01-SOURCES/SOURCE_CATALOG.md#src-02) | p. 3: visões; p. 4: pré-game; p. 5: simulação/evento; p. 6: SDD/harness/modelos; p. 7: equipe/releases; p. 8: custos; p. 9: dossiê/rubrica |
| [Briefing Parte 1](../01-SOURCES/SOURCE_CATALOG.md#src-03) | p. 1–3: planejamento/simulação, premissas e avaliação |
| [Diretrizes do template](../01-SOURCES/SOURCE_CATALOG.md#src-04) | Etapas, governança, sete rules/dez skills e cinco cenários |
| [Registro de aula](../01-SOURCES/SOURCE_CATALOG.md#src-05) | Datas acadêmicas e caráter incremental |

Em divergência, consulte a fonte e registre conflito; não modifique original para adequá-lo à proposta. Fontes externas e datas ficam junto às afirmações em seleção/custos/template.

Histórico: 2026-12-03 — v1.4 matriz nominal e revisão independente de `e77061e`; 2026-12-02 — v1.3 checklist de notas e professores e IMP-DEC22; 2026-11-29 — v1.2 prompts reutilizáveis para setup local e continuidade; 2026-11-26 — v1.1 IMP-DEC09 e catálogo administrativo; 2026-11-25 — v1.0 IMP-DEC01–08 e prompt executável; v0.9 FND-DEC01–07; v0.7–0.8 metodologia/segurança; 2026-11-19 — v0.1–0.6.
