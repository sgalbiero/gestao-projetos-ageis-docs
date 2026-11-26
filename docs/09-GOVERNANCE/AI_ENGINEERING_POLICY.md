# Política de engenharia orientada por agentes

> Identificador: DOC-027 | Versão: 0.1 | Status: DRAFT | Atualização: 2026-11-25

## Autoridade e autonomia

Este documento consolida restrições, autonomia e antipadrões para agentes. A ordem de autoridade continua definida em [AGENTS](../../AGENTS.md) e na [governança](GOVERNANCE.md). Recomendações externas não substituem decisões aprovadas do projeto.

| Classe | Exemplos | Tratamento |
| --- | --- | --- |
| Permitida | Nomear conforme convenção; reutilizar componente; criar teste; corrigir erro dentro do requisito; refatoração local sem contrato externo | Executar, validar e relatar |
| Requer aprovação | Nova dependência; stack/arquitetura; esquema/migration; API pública; autenticação/autorização; regra de negócio; retenção/exclusão; implantação | Propor alternativas, impacto e evidência; aguardar aprovação antes da implementação |
| Proibida | Inventar regra; contornar segurança; expor segredo/dado pessoal; ocultar teste falho; declarar simulação como execução; alterar contrato silenciosamente | Interromper a ação e registrar o conflito |

## Restrições permanentes

- Não colocar consulta SQL, regra de negócio ou decisão de autorização diretamente em controller/componente de interface.
- Não confiar em papel, vínculo, valor calculado, estado, autor ou permissão enviados pelo cliente.
- Não implementar segurança exclusivamente no frontend.
- Não modificar migration já aplicada; correções de estrutura usam nova migration aprovada.
- Não executar alteração destrutiva, downgrade de dados ou exclusão sem alvo, recuperação e aprovação explícitos.
- Não inserir credenciais em código, fixtures, logs, evidências, prompts ou documentação.
- Não desabilitar testes, lint, tipos, validações ou controles para obter `PASS`.
- Não duplicar componente, contrato ou regra quando existir fonte canônica compatível.
- Não usar dados fixos ou mocks para mascarar fluxo incompleto em uma demonstração declarada funcional.
- Não instalar pacote sem necessidade, licença, versão, impacto e aprovação aplicável.
- Não misturar limpeza geral, refatoração extensa ou funcionalidade alheia à tarefa.
- Não registrar raciocínio interno de modelo como evidência técnica.

## Princípios de trabalho

1. Leia o [mapa de contexto](CONTEXT_MAP.md) e somente as fontes pertinentes.
2. Inspecione implementação e estado Git antes de editar; preserve trabalho existente.
3. Separe fato observado, decisão aprovada, hipótese e proposta.
4. Procure implementação ou padrão reutilizável antes de criar outro.
5. Identifique requisito, impacto, risco, exceções e verificação antes da mudança.
6. Mantenha escopo pequeno; mudança estrutural recebe registro de decisão.
7. Execute testes proporcionais e registre resultado real, inclusive `FAIL`, `BLOCKED` e `NOT_RUN`.
8. Atualize estado, contratos, tarefas, testes e documentação afetados.

## Antipadrões que bloqueiam aceite

| Antipadrão | Por que bloqueia |
| --- | --- |
| Autorização apenas por menu oculto | Requisição direta continua vulnerável |
| Controller com regra e persistência misturadas | Dificulta transação, teste e reuso |
| Captura genérica que transforma falha em sucesso | Oculta perda ou corrupção de dados |
| Repetição automática de mutação sem idempotência | Pode duplicar falta, pagamento ou benefício |
| Estado financeiro derivado somente na tela | Permite divergência e manipulação pelo cliente |
| Migração destrutiva como correção rápida | Pode causar perda irreversível |
| Copiar exemplo externo como regra do projeto | Converte ilustração em requisito inventado |
| Documento duplicando fonte canônica | Cria divergência entre agentes e sessões |
| `PASS` sem comando, ambiente ou observado | Não constitui evidência reproduzível |

## Conflitos

Quando pedido, código, decisão e documento divergirem: preservar o estado, localizar a autoridade, registrar o conflito e continuar apenas a parte independente. Se a resolução alterar decisão protegida, solicitar aprovação humana. Correções documentais diretas podem prosseguir quando não mudam o significado aprovado.

Histórico: 2026-11-25 — política inicial agrupando autonomia, restrições e antipadrões aplicáveis aos agentes.
