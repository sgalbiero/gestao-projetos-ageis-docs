# Estado do projeto

> Identificador: DOC-003 | Versão: 1.8 | Status: DRAFT | Atualização: 2026-11-26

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
- Auditoria de 25/11 consolidou [12 casos de uso e 10 exceções](../02-REQUIREMENTS/USE_CASES_AND_EXCEPTIONS.md), além de [12 controles e 12 casos de abuso](../07-QUALITY/SECURITY_BASELINE.md). São planejados e `NOT_RUN`; não substituem implementação ou revisão de segurança de código.
- Metodologia orientada por agentes incorporada de forma incremental: política/restrições, mapa de contexto, workflow/impacto/handoff, padrões de engenharia, UI, gates, operações e [registro vivo](PROJECT_REGISTRY.md). Não foram criados scaffolds vazios nem declaradas referências de código inexistentes.
- [FND-DEC01–07](../09-GOVERNANCE/FOUNDATION_APPROVED_DECISIONS.md) aprovadas em 25/11: monorepo/workspaces, sessão segura no servidor, bootstrap do primeiro admin, API `/api/v1`, fundamentos de persistência/integridade, cadastros mínimos e segregação entre implementação/revisão/aceite.
- [IMP-DEC01–08](../09-GOVERNANCE/IMPLEMENTATION_APPROVED_DECISIONS.md) aprovadas: TypeScript estrito substitui JavaScript puro; npm, React/Vite/MUI, Node LTS/Express, Prisma/PostgreSQL, Zod, sessão PostgreSQL, OpenAPI, testes/qualidade, reset/limite/CORS e preflight sem instalação automática. [Prompt executável](IMPLEMENTATION_QUICKSTART_PROMPT.md) disponível.
- [Preflight da primeira fatia](../07-QUALITY/IMPLEMENTATION_PREFLIGHT.md) atualizado em 26/11/2026: Node `26.13.1`/npm `12.2.3`, FSA-DEC01–08 e PostgreSQL via pgAdmin 4 passaram; G0 está `PASS`. A Fase B criou workspaces raiz, lockfile exato, web React/MUI navegável, API Express/healthcheck e contrato Zod compartilhado com reuso real. O override aprovado para `effect@3.22.1` eliminou o advisory. A Fase C aplicou atomicamente a migration inicial no banco fictício: 14 tabelas de produto, uma entrada finalizada em `_prisma_migrations`, checksum correspondente e zero migrations inacabadas.
- A Fase D implementou contratos compartilhados, Argon2id nativo, store Prisma para `express-session`, configuração validada, CSRF/CORS, login uniforme com throttle, rotação/expiração de sessão, troca de senha, logout, desabilitação, reset de uso único, criação idempotente de aluno com auditoria transacional, consultas próprias do aluno, bootstrap, seed fictício, OpenAPI e UI navegável. As revisões técnicas de 26/11 corrigiram progressão do throttle, reativação concorrente de sessão revogada, conflitos de desabilitação/reset, tratamento de JSON inválido, rotação do SID após troca de senha, sobrescrita concorrente de senha, corrida no bootstrap e janelas entre autorização/referências e mutações administrativas. A troca de senha agora revoga todas as sessões antes da rotação HTTP, de modo que uma falha posterior de rotação não preserve o SID anterior. API 26/26 e web 2/2 passaram. O OpenAPI manual possui teste de paridade para paths/métodos, corpos estritos, códigos de erro, campos de validação e resposta compartilhada da criação de aluno. O lockfile não mudou desde o `npm audit --audit-level=high` que encontrou zero vulnerabilidades; a repetição desta rodada ficou `BLOCKED` após DNS restrito e recusa da autorização externa, sem converter o resultado histórico em execução atual. A integração real com PostgreSQL, seed, bootstrap e concorrência/rollback no banco permanecem `NOT_RUN` porque não há meio aprovado de fornecer a credencial à aplicação sem registrá-la. O diff final ainda requer revisão de Julio e Pedro.
- Fechamento da R1 até meia-noite de 19/11 informado pelo usuário: [opções e pacote F1–F8](../10-DELIVERIES/R1_DECISION_OPTIONS.md) preparados para decisão; briefing conferido por extração textual. Usuário aprovou os sete itens com alteração de pontuação; registro R1-DEC01–08.

## Sem evidência de execução

Integração real da aplicação com PostgreSQL, harness, chamadas aos modelos do projeto, CI, implantação, carregamento/comportamento das rules/skills no Cursor e liberação. Seed, bootstrap e testes de concorrência/rollback no PostgreSQL real permanecem `NOT_RUN`. Aprovação documental, teste unitário e harness transacional simulado não equivalem a integração. Os 17 casos TEST e os sete cenários AC-P do piloto completo continuam planejados; confirmação de requisito não demonstra execução.

## Pendências e riscos

[Q01–Q09](../09-GOVERNANCE/OPEN_QUESTIONS.md): integrantes/papéis, registros de pré-game, regras institucionais, políticas de acesso/dados, ADRs/modelos/harness, orçamento e piloto. Compatibilidade tem base documental por adaptadores, sem combinação de versões testada. Reuso/habilidades e suficiência de VM/horas não demonstrados em execução. Câmbio é hipótese, tributos não cotados. Backup semanal atende somente ao RPO proposto do piloto, ainda sem aceite.

Q02–Q06/Q08/Q10–Q13 foram parcialmente respondidas; remanescentes em OPEN_QUESTIONS. Para executar o prompt: responsáveis nominais e PostgreSQL fictício acessível; versões/schema/parâmetros serão resolvidos pelo preflight nos limites aprovados. Para módulos seguintes continuam faltas, interdisciplinar e transições financeiras. Não reabrir R1, FND ou IMP aprovadas.

O [checklist de prontidão](START_TODAY.md) classifica a fundação controlada como liberada para detalhamento técnico. O scaffold aguarda escolhas concretas e responsáveis; liberação externa permanece `NO-GO` por ausência de ambiente autorizado, política completa de dados, testes, restauração e aceite nominal.

## Próximos passos

1. Grupo confirmado: Vinicius Eduardo, Pedro Wincler, João Augusto e Júlio Martins; atuação conjunta. Revisar [R1](../10-DELIVERIES/R1.md), indicar responsáveis por tarefa e fornecer registros individuais reais.
2. Preparar R2/R3 acadêmicas de 26/11: percorrer [simulação](../10-DELIVERIES/SIMULATION_AND_CHANGE.md), confirmar evento e contratos.
3. Após autorização, demonstrar adaptadores/permissões/limites e registrar versões/evidências. Sem autorização/ambiente, manter desenho manual e relatar limite.
4. Preparar dossiê final de 8–12 páginas para R4 acadêmica de 03/12, sem criar registros em nome dos integrantes.
5. Evoluir skills restantes quando houver necessidade/capacidade; validar cinco cenários antes de declarar template 1.0.
6. Para iniciar o produto, revisar a proposta do piloto em rodadas: base técnica/visual → acesso/cadastros → notas/faltas → bolsas/financeiro → contrato/ambiente e primeira fatia. As confirmações já fornecidas não precisam ser solicitadas novamente.

Datas acadêmicas não definem automaticamente o início das quatro semanas simuladas do produto. A revisão documental não compromete entrega funcional nem contrata serviços.

Histórico: 2026-11-26 — v1.8 revalidação transacional de autorização/referências, revogação integral na troca de senha e 28 testes; v1.7 rotação/concorrência de senha, bootstrap serializável, audit e 27 testes; v1.6 revisão técnica, regressões ampliadas e paridade OpenAPI; v1.5 Fase D parcial implementada/testada isoladamente; integração real e revisão do diff final pendentes; v1.4 migration inicial aplicada; v1.2–1.3 Fases B/C e advisory; 2026-11-25 — v0.7–1.1 fundação/decisões; 2026-11-19 — v0.1–0.6.
