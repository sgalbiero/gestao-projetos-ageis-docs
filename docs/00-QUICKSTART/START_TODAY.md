# Prontidão para começar a implementação hoje

> Identificador: DOC-025 | Versão: 0.3 | Status: DRAFT | Atualização: 2026-11-25

## Veredito

**É possível começar hoje uma fundação controlada, mas não liberar em produção hoje.** FND-DEC01–07 e IMP-DEC01–08 aprovaram organização, acesso, API, dados, TypeScript, npm, bibliotecas, segurança e ferramentas. O [prompt executável](IMPLEMENTATION_QUICKSTART_PROMPT.md) resolve versões/schema no preflight. Para executá-lo faltam responsáveis preenchidos e PostgreSQL fictício acessível.

Não há código de produto, manifesto de dependências, banco, ambiente, CI ou teste executável. “Começar” significa fechar as decisões mínimas e produzir a primeira fatia vertical com dados fictícios; não significa declarar o piloto completo.

## Inventário de prontidão

| Área | Estado observado | Para iniciar/encerrar |
| --- | --- | --- |
| Escopo e perfis | Aprovados | Usar [casos de uso](../02-REQUIREMENTS/USE_CASES_AND_EXCEPTIONS.md) como baseline; detalhes abertos ficam bloqueados |
| Stack e UI | TypeScript estrito, npm, React/Vite/MUI, Node LTS/Express, PostgreSQL/Prisma aprovados | Preflight fixa versões oficiais compatíveis e lockfile |
| Regras centrais | Aprovadas para faltas, notas e benefícios | Q02–Q04 ainda bloqueiam duplicidade/correções/transições completas |
| Autenticação/autorização | Sessão, cookie, CSRF, senha, reset, bootstrap e 403/404 aprovados em FND-DEC02–04 | Detalhar biblioteca/parâmetros, CORS/origens e canal do reset; implementar negativas primeiro |
| Dados/API | `/api/v1`, erros, UUID/UTC/numeric, concorrência, auditoria, idempotência e migrations aprovados | Detalhar tabelas/índices/payloads, precisão e chave de idempotência |
| Segurança | Ameaças, 12 controles e 12 abusos documentados | Converter em testes e demonstrar no ambiente; zero falha crítica no gate |
| Casos de uso/exceções | 12 casos e 10 exceções consolidados | Produto revisar campos e fluxos; manter `NOT_RUN` até execução real |
| Qualidade | 17 TEST + 7 AC-P planejados | Integrar os novos casos/abusos, criar comandos reais e registrar evidência |
| Operação | Backup/restauração propostos | Ambiente, retenção, suporte, segredos e recuperação ainda sem aceite |
| Planejamento | Baseline histórica de 148 h | Reestimar o escopo refinado; software estava sem folga na baseline |

## Decisões mínimas de entrada

FND-DEC01–07 e IMP-DEC01–08 resolveram as decisões de direção e pacote. O preflight ainda precisa:

1. registrar versões exatas e compatibilidade oficial;
2. confirmar PostgreSQL fictício acessível, sem instalar serviço automaticamente;
3. detalhar tabelas/índices/payloads e nome do cabeçalho de idempotência;
4. derivar/documentar parâmetros Argon2id e bloqueio progressivo;
5. receber nomes de implementação, revisão técnica/segurança e aceite.

Duplicidade/correção de faltas, interdisciplinar e transições financeiras podem permanecer bloqueadas durante a fundação + acesso; não devem ser decididas implicitamente no código.

## Primeira fatia recomendada

**Objetivo:** admin provisiona duas contas fictícias; aluno entra e consulta uma lista vazia própria; troca de ID, sessão ausente e papel indevido são negados no servidor; logout invalida a sessão; ações administrativas ficam auditadas.

**Inclui:** scaffold reproduzível, configuração segura sem segredos versionados, healthcheck sem detalhes internos, migrations mínimas, seed fictício controlado, sessão, autorização por recurso, tratamento de erros, auditoria, testes unitários/de integração e pipeline local.

**Não inclui ainda:** cálculo de frequência, recuperação, múltiplas avaliações por etapa, transições financeiras completas, dados reais, hospedagem, chamadas pagas de modelos ou exclusão de dados.

**Aceite mínimo:** UC-01/02 e EX-01/02/03/06/07; SEC-01–10 aplicáveis; ABUSE-01/03/04/07/08/10; comandos de instalação, desenvolvimento, teste, build e migration registrados; revisão humana; nenhum segredo/dado real; resultados observados no registro de evidência.

## Ordem de trabalho no primeiro dia

| Ordem | Saída | Pode avançar sem decisão protegida? |
| ---: | --- | --- |
| 1 | Revisão humana e aprovação das decisões mínimas | Concluída: FND-DEC01–07 |
| 2 | Reestimativa da fundação e atribuição de revisores/aceite | Sim, sem inventar nomes/titulares |
| 3 | Executar preflight do prompt: versões, banco, schema e parâmetros | Próxima ação; para se banco/responsáveis faltarem |
| 4 | Scaffold, lockfile, configuração, migrations e testes da primeira fatia | Após item 3 |
| 5 | Execução dos negativos e abusos; correção e reteste | Após código executável |
| 6 | Demonstração local com dados fictícios e decisão do próximo módulo | Após gate sem falha crítica |

## Bloqueio de produção

Liberação externa continua `NO-GO` enquanto não houver ambiente autorizado, política de dados/retenção, gestão de segredos, dependências auditadas, testes executados, restauração demonstrada, suporte definido e aprovação nominal. O repositório atual só permite validar documentação e cálculos.

Histórico: 2026-11-25 — v0.3 IMP-DEC01–08 e prompt executável aprovados; v0.2 FND-DEC01–07; v0.1 auditoria inicial.
