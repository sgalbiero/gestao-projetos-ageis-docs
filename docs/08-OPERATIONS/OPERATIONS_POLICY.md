# Política de infraestrutura e operação

> Identificador: DOC-033 | Versão: 0.3 | Status: DRAFT | Atualização: 2026-11-25

## Estado e ambientes

Não existe ambiente de produto demonstrado. Desenvolvimento local com dados fictícios, homologação/piloto separado e eventual produção são propostas do [plan](../03-ARCHITECTURE/plan.md). Hospedagem, regiões, versões, fornecedores e credenciais não estão aprovados.

| Ambiente | Dados | Segredos/acesso | Uso permitido |
| --- | --- | --- | --- |
| Desenvolvimento | Fictícios reproduzíveis | Configuração local fora do Git; menor privilégio | Implementação e testes locais |
| Teste/CI | Fictícios efêmeros | Credenciais isoladas e curtas quando necessárias | Build, lint, testes e análise |
| Homologação/piloto | Fictícios até política aprovada | Conta/segredos próprios, acesso restrito e auditável | Demonstração e aceite controlado |
| Produção | Não autorizada no estado atual | Depende de política, operação e aprovação | Bloqueada (`NO-GO`) |

## Configuração e segredos

- Manter `.env.example` somente com nomes e exemplos não sensíveis quando a aplicação existir.
- Validar variáveis obrigatórias no início, sem imprimir valores secretos.
- Segredos não entram no Git, imagem, log, screenshot, fixture, prompt ou artefato.
- Separar credenciais por ambiente e função; rotação/revogação precisam de procedimento antes de uso externo.
- Alterações de permissão/segredo e criação de credencial persistente exigem aprovação humana.
- O bootstrap do primeiro admin lê configuração segura do ambiente, não recebe senha na linha de comando, só funciona sem admin existente, audita a ação e exige troca no primeiro acesso (FND-DEC03).

## Dependências e build

IMP-DEC01–06 aprovam TypeScript, npm, Vite, MUI Community, Express, Prisma, Zod, express-session/armazenamento PostgreSQL, OpenAPI, Vitest, Supertest, React Testing Library, ESLint e Prettier. O preflight consulta fontes oficiais, registra compatibilidade/licença e fixa versões exatas em lockfile único. Vulnerabilidade crítica aplicável bloqueia gate; pacote alternativo ou atualização incompatível exige análise e decisão.

## Migrations e dados

- Migrations são versionadas, ordenadas e revisadas; migration aplicada nunca é editada (FND-DEC05).
- Operação destrutiva, backfill, mudança incompatível ou downgrade requer plano, cópia/recuperação e aprovação.
- Migration estrutural não cria dados de demonstração; seed fictício é separado e idempotente quando necessário (FND-DEC05).
- Deploy de código e migration define ordem compatível; expansão/contração é preferida quando consumidores coexistem.
- Falha suspende escrita quando integridade estiver incerta; não executar rollback destrutivo automático.

## Deploy, rollback e recuperação

Antes do deploy: versão/diff, gates, configuração, migration, backup, plano de observação, aprovador e rollback registrados. Rollback de código aponta para versão validada; rollback de dados só ocorre com procedimento aprovado. A restauração precisa ser ensaiada com dados fictícios e medida conforme RNF-05 antes de qualquer liberação externa.

## Observabilidade

Logs estruturados incluem instante, nível, serviço/módulo, ação, resultado e ID de correlação sanitizado. Não incluem senha, token, segredo, payload integral, raciocínio de modelo ou dado pessoal real. Métricas mínimas propostas: taxa de erro, latência, volume, falhas de autenticação/autorização, conflitos, mutações financeiras e integridade de jobs/backups. Alertas e retenção dependem do ambiente aprovado.

## Resiliência e incidentes

- Timeouts são explícitos; tentativas são limitadas e apenas para operação segura.
- Mutação com resposta incerta exige consulta/reconciliação antes de repetir.
- Falha crítica de acesso, integridade financeira ou exposição bloqueia release e pode suspender escrita.
- Incidente registra impacto, versão, linha do tempo factual, contenção, recuperação, causa, correção e reteste; não colocar segredo/dado pessoal no registro.
- O responsável humano decide liberação, restauração e comunicação; agente não executa ação destrutiva ou produção sem autorização.

## Capacidade e limites

RNF-03 propõe p95 ≤ 2 s com 10 usuários por 5 min e base fictícia definida; ainda não aprovado. Os limites de harness permanecem no contrato próprio. Capacidade da VM, disponibilidade e suporte não foram demonstrados. Medir antes de afirmar suficiência; custo estimado não comprova capacidade.

Histórico: 2026-11-25 — v0.3 pacote e preflight IMP-DEC01–08; v0.2 bootstrap/migrations/seed; v0.1 política inicial.
