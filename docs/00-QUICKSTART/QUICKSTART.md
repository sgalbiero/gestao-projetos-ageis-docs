# Quickstart do agente

> Identificador: DOC-001 | Versão: 0.5 | Status: DRAFT | Atualização: 2026-11-29

1. Leia AGENTS.md, [estado](PROJECT_STATUS.md) e [índice](DOCUMENTATION_INDEX.md). Identifique objetivo, fase e escopo.
2. Selecione documentos pelo [mapa de contexto](../09-GOVERNANCE/CONTEXT_MAP.md), inspecione repositório, alterações e fontes pertinentes. Para retomada, siga [bootstrap](AGENT_BOOTSTRAP.md); preserve o trabalho existente.
3. Identifique evidências, propostas e decisões aprovadas. Consulte [questões e conflitos](../09-GOVERNANCE/OPEN_QUESTIONS.md) antes de depender de informação ausente.
4. Carregue somente o procedimento necessário: bootstrap para diagnóstico; [requirements-analysis](../../.cursor/skills/requirements-analysis/SKILL.md) para requisitos; [architecture-design](../../.cursor/skills/architecture-design/SKILL.md) para alternativas; [testing-validation](../../.cursor/skills/testing-validation/SKILL.md) para verificação.
5. Siga o [fluxo obrigatório](../09-GOVERNANCE/DEVELOPMENT_WORKFLOW.md) e a [política de engenharia](../09-GOVERNANCE/AI_ENGINEERING_POLICY.md). Execute ações locais autorizadas e reversíveis. Decisão protegida segue [governança](../09-GOVERNANCE/GOVERNANCE.md) e requer aprovação antes de implementar.
6. Valide proporcionalmente, registre resultados reais e atualize documentos afetados. Informe limites e próximo passo independente.

## Onde continuar

- Revisão acadêmica: [R1](../10-DELIVERIES/R1.md) e matriz de lacunas.
- Produto: [spec](../02-REQUIREMENTS/spec.md), [plan](../03-ARCHITECTURE/plan.md), [tarefas](../09-GOVERNANCE/tasks.md).
- Continuidade: [registro de funcionalidades/componentes](PROJECT_REGISTRY.md), [gates](../07-QUALITY/QUALITY_GATES.md) e [operações](../08-OPERATIONS/OPERATIONS_POLICY.md).
- Instalação por outro integrante: [guia de instalação e continuidade](CONTINUATION_GUIDE.md).
- Modelos/harness: [seleção](../03-ARCHITECTURE/MODEL_HARNESS_SELECTION.md) e [contrato](../03-ARCHITECTURE/HARNESS_CONTRACT.md).
- Capacidade/custos: [planning.json](../09-GOVERNANCE/planning.json), cálculo local com Python 3: python scripts/planning_report.py.
- Consistência documental: python scripts/validate_docs.py. Não testa produto, modelos ou IDE.
- Cópia/reutilização: [evolução do template](TEMPLATE_EVOLUTION.md); escolhas da plataforma não se tornam decisões de outro produto.

## Passagem de fases

Bootstrap → descoberta → requisitos → arquitetura → fundação → implementação → validação → prontidão; retornar quando surgir lacuna. Bootstrap termina com diagnóstico; descoberta com escopo aceito; requisitos com comportamento e dúvidas delimitados; arquitetura com decisões protegidas aprovadas. Fundação exige ambiente demonstrado; implementação exige aceite/testes; prontidão exige revisão, recuperação, operação e autorização de liberação.

Estado atual: aplicação local executável com web, API, PostgreSQL, migrations e harness acadêmico; liberação externa, CI, restore e revisão humana independente continuam pendentes. O template permanece agnóstico; a stack A e as regras da plataforma são decisões específicas aprovadas para este produto. Não carregar todos os originais em cada tarefa: use o índice para localizar a seção necessária.

Histórico: 2026-11-29 — v0.5 aplicação executável e guia de continuidade registrados; 2026-11-25 — v0.4 mapa de contexto, fluxo, políticas e registro adicionados; 2026-11-19 — v0.3 decisões da R1 distinguidas de execução; v0.1 entrada inicial; v0.2 rotas, checagem local e critérios de passagem.
