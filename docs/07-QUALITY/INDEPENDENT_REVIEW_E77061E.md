# Revisão técnica e de segurança — `e77061e`

> Identificador: DOC-043 | Versão: 0.2 | Status: IN_REVIEW | Atualização: 2026-12-03

## Escopo e independência

Revisão do commit `e77061e4031e7fd0962d5e649896feb57d7fff62` por agente que não produziu o commit. Esta evidência é independente do implementador, mas não substitui a revisão humana nominal exigida pelos gates G2–G4. O escopo incluiu o diff completo, testes, vínculos docentes persistidos, autorização acadêmica, documentação e verificações locais reversíveis. Nenhuma credencial foi exibida; nenhuma migration, seed, fixture ou mutação permanente foi executada.

## Achados

### P1 — RESOLVED_IN_WORKTREE — Harness usava como negativa uma identidade autorizada

- **Arquivo:** `apps/api/prisma/validate-academic-flow.ts:110` e `apps/api/prisma/validate-academic-flow.ts:483`.
- **Evidência:** o harness fixa `anderson@example.com` como `unrelatedProfessor` e espera `404` ao lançar nota de Matemática. O commit passou a associar Anderson a `MAT-DIS` em `apps/api/prisma/seed.ts:20` e valida essa associação em `apps/api/prisma/validate-demo.ts:22`. Em 03/12/2026, `npm run db:academic-flow:validate` observou `expected 404, got 204`.
- **Impacto original:** o `204` era coerente com a autorização vigente de Anderson e não demonstrava bypass, mas impedia o harness de provar a negativa e de concluir as verificações restantes.
- **Correção local:** o harness agora deriva uma conta docente ativa cujo identificador difere do professor vinculado a Matemática, sem alterar permissões, contratos ou dados.
- **Reteste observado:** `npm run db:academic-flow:validate` concluiu com `unrelatedProfessorDenied: true`, demais verificações acadêmicas verdadeiras e `rollbackVerified: true`. A correção ainda pertence somente ao working tree e não ao commit `e77061e`.

## Observações sem achado bloqueante de código

- `npm test` passou fora do sandbox com API `49/49`, web `29/29` e shared sem arquivos de teste; a primeira execução falhou exclusivamente por `EACCES 127.0.0.1`.
- `typecheck`, `lint`, `format:check`, `build`, `docs:check` e `git diff --check` passaram. O build manteve aviso não bloqueante de chunk acima de 500 kB (`695,68 kB`; `204,67 kB` gzip).
- `db:demo:validate` passou antes e depois dos harnesses, com 6 professores ativos, 6 matérias, 7 alunos, Felipe multipapel e zero conflito de horário.
- `db:financial-flow:validate` passou com `rollbackVerified: true`; o aviso conhecido de depreciação do `pg` permanece em DEBT-009.
- A consulta nominal somente-leitura confirmou exatamente um professor ativo por disciplina: Anderson/Matemática Discreta, Hilton/Economia, Saulo/IHC, Felipe de Paula/POO II, Igor/Gestão de Projetos e Jhones/Redes.
- A credencial demonstrativa configurada não corresponde ao hash preservado da conta principal de Felipe. A troca autenticada Professor → Coordenador ficou `BLOCKED`; nenhuma senha, papel ou autorização foi redefinida.

## Veredito

`TECHNICAL_RETEST_PASS` para a correção local do harness. Não foi observado defeito de autorização no produto; a negativa por vínculo e o rollback passaram no working tree baseado em `e77061e`. A correção ainda precisa de revisão humana e eventual commit autorizado. G3, G4, release, acessibilidade formal e restore permanecem abertos.

Histórico: 2026-12-03 — v0.2 correção local e reteste acadêmico com rollback; v0.1 revisão inicial do commit `e77061e`.
