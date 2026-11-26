# Plataforma estudantil e Agent Quickstart

Documentação da R1 acadêmica e fundação incremental de um quickstart reutilizável para agentes. A plataforma contempla faltas, notas e mensalidades; a IA apoia a engenharia. Comece pelo [quickstart](docs/00-QUICKSTART/QUICKSTART.md), confira o [estado](docs/00-QUICKSTART/PROJECT_STATUS.md) ou revise a [R1 e suas lacunas](docs/10-DELIVERIES/R1.md). O [índice](docs/00-QUICKSTART/DOCUMENTATION_INDEX.md) localiza fontes e documentos.

Para tarefas de desenvolvimento orientadas por IA, use o [mapa de contexto](docs/09-GOVERNANCE/CONTEXT_MAP.md), a [política de engenharia](docs/09-GOVERNANCE/AI_ENGINEERING_POLICY.md), o [workflow](docs/09-GOVERNANCE/DEVELOPMENT_WORKFLOW.md) e os [gates de qualidade](docs/07-QUALITY/QUALITY_GATES.md). Eles agrupam as recomendações prioritárias sem criar scaffolds ou declarar código inexistente.

Para iniciar a primeira fatia, preencha os responsáveis e use o [prompt executável](docs/00-QUICKSTART/IMPLEMENTATION_QUICKSTART_PROMPT.md). Ele faz preflight, interrompe sem PostgreSQL fictício disponível e não instala banco/Docker automaticamente.

Situação: [requisitos do piloto confirmados pelo usuário e propostas para revisão](docs/02-REQUIREMENTS/PILOT_DEFINITION.md), com caminho A e regras principais aprovados em [registro da R1](docs/09-GOVERNANCE/R1_APPROVED_DECISIONS.md), sem aplicação/harness implementados. A R1 acadêmica é distinta do piloto R1 do produto. A baseline simulada de 148/160 h tem custos rastreáveis, mas ainda não foi reestimada para os refinamentos de telas, lote, publicação e bolsas. Escolhas técnicas e execução dependem das decisões aplicáveis.

Com Python 3 disponível, execute na raiz:

~~~text
python scripts/planning_report.py
python scripts/validate_docs.py
~~~

Os comandos recalculam o cenário e verificam documentação local; não chamam modelos nem testam produto ou carregamento de skills na IDE. Consulte [resultados e limitações](docs/07-QUALITY/DOCUMENTATION_CHECKS.md). Sem dependências Python adicionais para esses scripts.

A entrega para revisão está no [PDF da R1](output/pdf/R1_Plataforma_Estudantil.pdf). Os originais de apoio e temporários ficam locais, conforme [.gitignore](.gitignore); consulte o [catálogo das fontes](docs/01-SOURCES/SOURCE_CATALOG.md).
