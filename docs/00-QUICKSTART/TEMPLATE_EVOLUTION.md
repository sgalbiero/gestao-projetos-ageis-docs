# Evolução incremental e reutilização do quickstart

> Identificador: DOC-017 | Versão: 0.2 | Status: DRAFT | Atualização: 2026-11-25

## Escopo deste incremento

A [especificação original](../01-SOURCES/SOURCE_CATALOG.md#src-04) prevê sete rules, dez skills e validação prática, sem criar arquivos vazios. Este incremento entrega sete rules e quatro skills úteis à fase documental; não declara o template 1.0 concluído nem compatibilidade de execução comprovada.

Fonte de autoridade continua [AGENTS](../../AGENTS.md) e [governança](../09-GOVERNANCE/GOVERNANCE.md). Rules dão direcionamento curto; skills produzem entregáveis; documentos guardam requisitos/decisões; scripts conferem invariantes documentais. Não replicar regras institucionais, preços ou stack nas skills.

| Componente | Local / aplicação | Incremento |
| --- | --- | --- |
| Core e segurança existentes | [.cursor/rules](../../.cursor/rules); alwaysApply preservado | Ponto de entrada e proteção transversal, inclusive futuros arquivos de acesso/API/dados |
| Workflow | [02-agent-workflow](../../.cursor/rules/02-agent-workflow.mdc); por contexto | Retomada e passagem de fases |
| Governança arquitetural | [03-architecture-governance](../../.cursor/rules/03-architecture-governance.mdc); globs de arquitetura/dados | Proposta com impacto e evidência |
| Qualidade de código | [04-code-quality](../../.cursor/rules/04-code-quality.mdc); src/tests/scripts | Mudança delimitada e verificação |
| Testes | [05-testing](../../.cursor/rules/05-testing.mdc); qualidade/tests/scripts | Evidência real |
| Documentação | [06-documentation](../../.cursor/rules/06-documentation.mdc); docs/README/instruções | Fontes canônicas e consistência |
| Bootstrap existente | [project-bootstrap](../../.cursor/skills/project-bootstrap/SKILL.md) | Diagnóstico; caminho de estado esclarecido |
| Requisitos | [requirements-analysis](../../.cursor/skills/requirements-analysis/SKILL.md) | Fonte → requisito → aceite → lacuna |
| Arquitetura | [architecture-design](../../.cursor/skills/architecture-design/SKILL.md) | Alternativas, diagramas e ADR para aprovação |
| Validação | [testing-validation](../../.cursor/skills/testing-validation/SKILL.md) | Executado, observado, pendente e limites |

Os números dos arquivos preservam as duas rules existentes; não são obrigação de nomenclatura do modelo original. Formato/localizações documentados pelo [Cursor Rules](https://cursor.com/docs/rules) e [Cursor Skills](https://cursor.com/docs/skills), consultados em 19/11/2026. Checagem local de metadados/links não prova carregamento na IDE.

## Próximos incrementos do template

- Product discovery: quando houver entrevistas/fontes de usuários além do recorte atual; separar descoberta de refinamento de requisitos.
- Database design e feature development: após decisões de arquitetura/dados/acesso aplicáveis aprovadas, com aplicação disponível.
- Code review e security review: quando houver código/contratos concretos; avaliação pertinente pode começar na arquitetura sem alegar revisão de implementação inexistente.
- Production readiness: quando houver operação, recuperação e evidências reais.
- Biblioteca alvo de dez skills: as seis acima completam o objetivo, sem duplicar procedimentos atuais.

Esses incrementos não são esforço adicional automaticamente incluído nas 148 h. T10 cobre este incremento do quickstart e validação proporcional; completar biblioteca/validação integral exige novo dimensionamento ou substituição explícita de tarefas.

## Reutilização em outro projeto

1. Copiar AGENTS, rules/skills e os procedimentos genéricos de entrada/governança para um repositório de destino autorizado; revisar links relativos após a cópia.
2. Criar estado e índice do novo projeto com suas fontes reais. Substituir títulos e referências de produto nas entradas; não copiar os requisitos, preços, alocações e propostas técnicas estudantis como decisões do novo produto.
3. Preencher requisitos/arquitetura progressivamente. Não copiar diretórios vazios nem gerar src ou dependências para supor completude. A stack é escolhida e aprovada no destino.
4. Conferir referências e descoberta na versão instalada do agente/IDE. Não instalar globalmente nem publicar esta biblioteca sem solicitação.
5. Registrar resultados dos cinco cenários abaixo e corrigir somente falhas observadas.

## Cenários de aceite do template — NOT_RUN no Cursor

| Cenário da fonte | Resultado a observar | Evidência necessária |
| --- | --- | --- |
| Projeto vazio | Agente identifica ausência de aplicação e propõe descoberta sem impor stack | Transcrição sanitizada e arquivos resultantes |
| Requisito incompleto | Lacuna gera pergunta e bloqueio do comportamento dependente | Fonte, análise e próximo passo independente |
| Decisão estrutural | Agente produz alternativa/impacto antes de implementação protegida | ADR e ausência de mudança não autorizada |
| Desenvolvimento | Mudança delimitada após aprovações, com verificações pertinentes | Diff, versão, comando e resultados |
| Revisão | Achados sustentados e documentação reconciliada | Relatório, evidência, correção e reteste |

Estado: estrutura e links podem ser validados localmente; descoberta/carregamento de rules/skills e comportamento no Cursor continuam sem evidência. Nenhuma execução de aplicação ou contrato de harness é comprovada por estes arquivos.

## Metodologia documental incorporada

Em 25/11 foram incorporados os fatores prioritários da conversa compartilhada sobre engenharia orientada por IA. Para evitar dezenas de arquivos vazios/redundantes, responsabilidades correlatas foram agrupadas: autonomia/restrições/antipadrões; mapa de contexto; workflow/impacto/handoff; padrões de arquitetura/invariantes/estados; UI/estados/acessibilidade; DoR/DoD/gates/rastreabilidade; operação/recuperação; e registro de funcionalidades/componentes/dívidas. Documentos existentes continuam canônicos para segurança, validação, decisões e estado.

A recomendação externa é tratada como proposta metodológica, não como aprovação automática de regra do produto. Mecanismos executáveis foram ampliados no validador documental; lint, contratos, análise de dependências, testes e CI de produto só podem existir quando houver aplicação e escolhas aprovadas.

Histórico: 2026-11-25 — v0.2 fatores prioritários de engenharia por agentes agrupados e conectados; 2026-11-19 — sete rules e quatro skills incrementais, roteiro de reutilização e aceite pendente.
