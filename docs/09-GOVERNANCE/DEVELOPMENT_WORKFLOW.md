# Fluxo obrigatório de desenvolvimento e continuidade

> Identificador: DOC-029 | Versão: 0.1 | Status: DRAFT | Atualização: 2026-11-25

## Fluxo por tarefa

1. **Entrada:** identificar objetivo, requisito/ID, escopo, paths permitidos e resultado esperado.
2. **Contexto:** usar o [mapa](CONTEXT_MAP.md), inspecionar estado Git e implementação existente.
3. **Impacto:** listar consumidores, contratos, dados, segurança, UI, testes, operação e documentação afetados.
4. **Plano:** dividir em mudança mínima, exceções, verificações e recuperação.
5. **Aprovação:** obter decisão humana antes de stack, arquitetura, banco, contrato público, acesso, regra de negócio ou exclusão.
6. **Implementação:** reutilizar padrões; manter regra no servidor/domínio; não ampliar escopo.
7. **Verificação:** executar testes determinísticos, negativos, segurança e regressão pertinentes.
8. **Revisão:** confrontar diff com requisito, arquitetura, segurança e [gates](../07-QUALITY/QUALITY_GATES.md).
9. **Atualização:** sincronizar estado, registro, decisões, tarefas, contratos e evidências.
10. **Handoff:** informar realizado, arquivos, decisões, comandos/resultados, riscos, pendências e próximo passo.

## Análise de impacto mínima

| Dimensão | Pergunta obrigatória |
| --- | --- |
| Requisitos | Qual ID e aceite mudam? Alguma proposta está sendo convertida em regra? |
| Dependências | Quais módulos, consumidores ou integrações usam o comportamento? |
| Dados | Há migration, backfill, retenção, concorrência ou risco de perda? |
| Contratos | Payload, erro, estado, versão ou compatibilidade mudam? |
| Segurança | Identidade, permissão, segredo, log ou superfície de abuso mudam? |
| Interface | Quais páginas, estados, mensagens, teclado e responsividade mudam? |
| Qualidade | Quais testes criar/alterar e quais regressões executar? |
| Operação | Build, configuração, observabilidade, deploy ou rollback mudam? |
| Documentação | Quais fontes canônicas, índices e registros precisam sincronização? |

Mudança sem impacto numa dimensão registra `N/A` com motivo quando isso não for óbvio. Impacto alto sem decisão ou recuperação mantém a tarefa `BLOCKED`.

## Handoff mínimo

Ao encerrar uma tarefa relevante, registrar:

- objetivo e IDs atendidos;
- fatos observados e decisões usadas;
- arquivos modificados e mudanças externas, se houver;
- testes/comandos executados, ambiente, resultado e limitações;
- riscos, falhas e questões abertas;
- mudanças não realizadas e por quê;
- próximo passo executável e aprovação necessária.

O [PROJECT_STATUS](../00-QUICKSTART/PROJECT_STATUS.md) guarda o estado global; o [registro](../00-QUICKSTART/PROJECT_REGISTRY.md) guarda situação por capacidade. Não criar um `HANDOFF.md` paralelo por tarefa quando o histórico do commit/PR e esses documentos forem suficientes.

Histórico: 2026-11-25 — fluxo, análise de impacto e handoff consolidados para sessões independentes.
