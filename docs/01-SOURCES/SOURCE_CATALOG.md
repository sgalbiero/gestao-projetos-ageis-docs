# Catálogo das fontes locais de apoio

> Identificador: DOC-023 | Versão: 1.0 | Status: DRAFT | Atualização: 2026-11-19

## Publicação da R1

Por solicitação do usuário, os cinco originais de apoio abaixo ficam no .gitignore, preservados na cópia local e fora do commit. A documentação derivada, dados editáveis de planejamento, scripts e PDF da R1 são versionados. Este catálogo substitui links para arquivos que não estarão disponíveis em um clone do repositório; não publica os originais nem afirma que estejam acessíveis remotamente.

Os hashes da captura original permanecem no [manifesto](../07-QUALITY/source-hashes.json). A [configuração de apoio local](local-support.json) identifica somente os originais opcionais. Quando presentes, o validador verifica seus hashes; quando ausentes, informa a ausência sem confundi-la com preservação binária comprovada. AGENTS.md continua obrigatório e verificado por hash.

## SRC-01

Original local: `Planejamento_SDD_Backlog_Especificacoes_Tarefas_Custos.docx`. Parte 1: recorte de faltas, notas e mensalidades, R01–R03, perfis, proposta React/Node/Express/PostgreSQL, 110 h e premissas históricas de custo. Conteúdo consolidado e refinado em [spec](../02-REQUIREMENTS/spec.md), [plan](../03-ARCHITECTURE/plan.md), [tarefas](../09-GOVERNANCE/tasks.md) e [custos](../08-OPERATIONS/COSTS.md). As escolhas posteriores estão nas [decisões aprovadas](../09-GOVERNANCE/R1_APPROVED_DECISIONS.md).

## SRC-02

Original local: `Parte_2_SDD_Harness_Arquitetura_IA.pdf`. Nove páginas; p. 3: duas visões; p. 4: pré-game; p. 5: simulação/evento; p. 6: SDD, contrato e três modelos distintos com dois ativos; p. 7: equipe, 160 h e releases; p. 8: custos/taxas/reserva/sensibilidade; p. 9: dossiê de 8–12 páginas e rubrica. Exigências confrontadas em [R1](../10-DELIVERIES/R1.md); não equivalem a execução ou aprovação do professor.

## SRC-03

Original local: `Trabalho_SDD_Custos_Plataforma_Estudantil.pdf`. Briefing Parte 1, p. 1–3: planejamento e simulação das três funcionalidades, premissas e avaliação. Não somar o orçamento histórico da Parte 1 à composição substitutiva da Parte 2.

## SRC-04

Original local: `ARQUITETURA-DOCUMENTACAO.md.md`. Diretrizes do template: fases, governança, sete rules, dez skills como alvo e cinco cenários de validação. O incremento atual tem sete rules e quatro skills; não declara o template 1.0 validado. Fonte derivada: [evolução do template](../00-QUICKSTART/TEMPLATE_EVOLUTION.md).

## SRC-05

Original local: `19-11-2026.md`. Registro da aula: R1 acadêmica em 19/11/2026, arquitetura/planejamento inicial; R2 piloto/validação e R3 consolidação/qualidade em 26/11; R4 final em 03/12. Entregas incrementais; expectativa de pelo menos uma versão da R1. As quatro semanas simuladas do produto não recebem automaticamente essas datas. Datas e distinções consolidadas em [R1](../10-DELIVERIES/R1.md).

## Reprodução

`python scripts/validate_docs.py` e `python scripts/planning_report.py` usam a documentação/dados versionados e a biblioteca padrão do Python. A geração do PDF usa ReportLab; o PDF final já está incluído. Originais e imagens temporárias não são necessários para os dois checks documentais em um clone limpo. A ausência dos originais impede nova leitura ou conferência visual deles; esse limite não é ocultado.

Histórico: 2026-11-19 — catálogo criado para publicar a R1 sem os originais de apoio, mantendo rastreabilidade e checagem explícita das ausências.
