# Decisões aprovadas para implementação da primeira fatia

> Identificador: DOC-036 | Versão: 1.2 | Status: APPROVED | Atualização: 2026-11-26

## Evidência e alcance

Responsável pela aprovação: usuário solicitante nesta conversa, nome não informado. Data: 25/11/2026, horário de São Paulo. Evidência: após receber o “Pacote final recomendado”, o usuário respondeu `PACOTE FINAL ACEITO`.

Estas decisões complementam [FND-DEC01–07](FOUNDATION_APPROVED_DECISIONS.md) e autorizam o scaffold e a primeira fatia de acesso, condicionados ao preflight, ao PostgreSQL disponível e aos gates. Não autorizam instalação automática de PostgreSQL/Docker, deploy, produção, dados reais ou implementação das regras ainda abertas de faltas/notas/financeiro.

Em 26/11/2026, após receber três alternativas para o ISSUE-006, o usuário respondeu `A`. Essa evidência aprova somente IMP-DEC09 nos limites abaixo; não amplia regras de vínculo acadêmico.

Na retomada de 26/11/2026, após receber três alternativas incrementais para desacoplar o frontend, o usuário respondeu `APROVO QUE ADOTE A ALTERNATIVA MAIS RECOMENDADA`. Essa evidência aprova IMP-DEC10 nos limites abaixo.

| ID | Decisão aprovada | Limites e consequências |
| --- | --- | --- |
| IMP-DEC01 | TypeScript em modo estrito no frontend e backend | Substitui JavaScript puro da direção R1-DEC01, preservando React/Node. Configuração não pode relaxar tipos para contornar erros |
| IMP-DEC02 | `npm` workspaces, um lockfile e scripts pela raiz | Versão do npm acompanha runtime aprovado; não adotar outro gerenciador sem nova decisão |
| IMP-DEC03 | Frontend React + Vite + Material UI Community; backend Node LTS + Express | Preflight consulta fontes oficiais, escolhe versões estáveis compatíveis e fixa versões exatas; recurso Pro/Premium não entra por inferência |
| IMP-DEC04 | PostgreSQL obrigatório com Prisma para schema/migrations; dinheiro `numeric(12,2)`; UTC e apresentação em `America/Sao_Paulo`; concorrência por `version`; idempotência por UUID em cabeçalho nas operações críticas | SQLite não substitui PostgreSQL. Nome/formato final do cabeçalho e tabelas/índices são definidos no contrato inicial. Prisma não autoriza migration destrutiva |
| IMP-DEC05 | Zod para entradas/configuração; `express-session` com armazenamento PostgreSQL; OpenAPI versionado para `/api/v1` | Sessão em memória não é aceita em ambiente compartilhado. Ferramenta de geração/integração OpenAPI deve evitar contrato duplicado divergente |
| IMP-DEC06 | Vitest, Supertest e React Testing Library; ESLint, Prettier e verificação TypeScript | Testes, lint, format check, typecheck e build entram nos scripts raiz; não desabilitar regra para obter `PASS` |
| IMP-DEC07 | Reset iniciado pelo admin, token aleatório armazenado como hash, uso único e validade de 30 min, entrega fora do sistema sem e-mail no piloto; cinco falhas em 15 min iniciam bloqueio progressivo; CORS somente para origem configurada, sem wildcard com credenciais | Canal humano de entrega não deve aparecer em log. Algoritmo/duração progressiva além do gatilho e parâmetros Argon2id são definidos por referência oficial e benchmark local |
| IMP-DEC08 | Preflight obrigatório; se PostgreSQL não estiver disponível, interromper antes do scaffold dependente e não instalar PostgreSQL/Docker automaticamente; scripts locais precedem CI remoto | Rede/instalação de pacotes segue autorização do ambiente. Pipeline remoto só após serviço/repositório definido |
| IMP-DEC09 | `GET /api/v1/admin/catalog-options` retorna `courses` e `periods` independentes com `{id, code, name}`, somente ativos e ordenados por `code`, para substituir UUIDs manuais no cadastro de aluno | Somente admin autenticado sem troca pendente; mantém o payload de criação; não deriva compatibilidade de ofertas, não cria regra de vínculo, migration ou dependência |
| IMP-DEC10 | Frontend incremental por funcionalidades: `App.tsx` compõe shell, sessão e painéis; fluxos de acesso, cadastro administrativo e consulta do aluno mantêm componentes/controladores locais; transporte HTTP e serviços por capacidade ficam separados | Sem nova dependência, roteador ou biblioteca de estado/formulário/fetching; componentes visuais não conhecem transporte; contratos compartilhados permanecem canônicos; nenhuma mudança silenciosa de endpoint, payload, autenticação, autorização ou regra de negócio |

## Resolução de versões

No preflight, consultar somente documentação/registro oficial dos projetos para identificar Node LTS e versões estáveis compatíveis de React, Vite, MUI, Express, TypeScript, Prisma, Zod e ferramentas de teste/qualidade. Registrar data, versões e compatibilidade. Fixar versões exatas no manifesto/lockfile. Se houver incompatibilidade, pacote descontinuado, licença inadequada ou mudança que altere estas decisões, parar e propor alternativas; não escolher silenciosamente.

## Condição de execução

Antes de modificar código, confirmar estado Git, Node/npm, acesso a PostgreSQL fictício e responsáveis por implementação, revisão e aceite. A primeira fatia segue [IMPLEMENTATION_QUICKSTART_PROMPT](../00-QUICKSTART/IMPLEMENTATION_QUICKSTART_PROMPT.md), UC-01/02, segurança e gates. Ausência de responsável nominal impede aceite/release, mas o diagnóstico e a proposta de arquivos podem avançar.

Histórico: 2026-11-26 — v1.2 arquitetura incremental do frontend aprovada como IMP-DEC10; v1.1 Opção A do catálogo aprovada e registrada como IMP-DEC09; 2026-11-25 — v1.0 pacote final aceito e registrado como IMP-DEC01–08.
