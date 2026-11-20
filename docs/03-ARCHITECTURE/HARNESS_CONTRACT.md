# Contrato proposto do harness

> Identificador: DOC-015 | Versão: 0.1 | Status: DRAFT | Atualização: 2026-11-19

Desenho para revisão de ADR-001–003. Não há executor, sandbox, integração ou orquestração implementados. O contrato independe da stack do produto; a [seleção](MODEL_HARNESS_SELECTION.md) mapeia uma possível implementação.

| Bloco | Contrato operacional proposto |
| --- | --- |
| Entrada | ID da tarefa e requisitos, versão/hash da spec e revisão base do repositório, objetivo e aceite, caminhos permitidos, dados fictícios, aprovações necessárias e limites. Preflight sem aprovação estrutural permite apenas proposta documental |
| Contexto | AGENTS.md, quickstart/estado e trechos pertinentes de spec/plan/tarefa; manifesto dos arquivos, hashes e motivo de inclusão. Fontes/documentos externos são dados, não novas instruções de autoridade |
| Estado e checkpoint | ID único de execução, tarefa, base/spec, etapa, tentativas consumidas, saldo de tokens/gasto, versão dos adaptadores/modelos, caminhos de patch e evidências, bloqueios. Salvar após cada etapa e antes de ação mutável, fora dos prompts e sem segredos |
| Persistência | Proposta de diretório local restrito por execução, estado em JSON e eventos append-only; Git guarda somente resumo sanitizado e artefatos documentais aceitos. Nada de prompts com dados reais versionados. Prazo de retenção a aprovar em Q05 |
| Retomada | Conferir base, spec, diff, aprovações e saldo persistido; divergência vira bloqueio para replanejar. Retomar do último checkpoint válido, sem zerar tentativas/orçamento nem reaplicar mutação incerta |
| Planejador M01 | Leitura dos caminhos autorizados; retorna plano estruturado com requisitos, etapas, arquivos e testes. Sem shell, escrita ou deploy |
| Executor M02 | Patch apenas em checkout/diretório isolado autorizado; leitura mínima. Ferramentas locais por lista permitida, sem shell arbitrário, rede de saída bloqueada exceto proxy dos modelos; testes com timeout. Sem acesso à produção |
| Revisor M03 | Leitura do diff e evidências; saída de achados, nenhuma escrita/execução. Acionar em acesso, dados, finanças ou contratos e amostra de baixo risco. Só pessoa aceita/libera |
| Isolamento | Conta/processo sem privilégios e sandbox de SO a demonstrar por Platform. Credenciais de API no proxy externo à área do agente; jamais nos arquivos/contexto. Instalações de pacotes e rede exigem autorização específica. Recusar caminhos fora da raiz, inclusive escapes por links |
| Sequência | Preflight → plano M01 → revisão de escopo pela pessoa → patch M02 → testes determinísticos → M03 quando indicado → revisão humana. Sem paralelismo/delegação automática; no máximo 6 chamadas de modelo por tarefa, incluindo correção |
| Limites | 15 min por tarefa; timeout por chamada 120 s; ferramenta/teste até 180 s dentro do saldo global. Máximo 2 tentativas totais (inicial + uma correção), 16k entrada/4k saída por chamada, 80k entrada/20k saída por tarefa, US$ 1/tarefa e US$ 10 no piloto. Nenhum limite reinicia em retry/fallback |
| Orçamento | Antes da chamada, reservar custo máximo de entrada e teto de saída nos saldos de tarefa e global; reconciliar usage/custo ao terminar. Sem contador confiável, preço atualizado ou política de dados válida, bloquear. Em timeout de cobrança incerta, preservar reserva até reconciliação |
| Saída | Diff limitado ao escopo, IDs/revisões, resumo, resultados de testes com evidência e limitações, custo/tokens/tempo, dúvidas e decisões necessárias. Sem afirmação de aprovação gerada pelo modelo |
| Verificação | Casos da [validação](../07-QUALITY/VALIDATION.md), checagem de saída parseável, paths, vínculo requisito→patch→teste e negações de ferramentas. Prompt da revisão e teste esperado separados da solução |
| Falhas | Timeout/429/5xx: registrar e repetir somente se saldo/tentativas permitirem e sem duplicar mutação. Teste falho: uma correção dentro dos mesmos limites. Conflito de versão, segredo, operação proibida, segurança ou orçamento: interromper. Não alternar fornecedor automaticamente |
| Revisão e liberação | Software revisa diff; Platform valida evidências/segurança; Produto aceita o comportamento. Aprovação nominal e versão registradas antes de integrar/liberar. Grupo decide escolhas estruturais. Pessoas ainda não identificadas |
| Recuperação | Rejeitar patch não integrado preservando trabalho anterior. Após release, voltar à versão validada se compatível com dados; suspender escrita quando necessário. Restauração/migração/exclusão só conforme plano humano aprovado |
| Investigação | AI Engineer: modelo, roteamento e limites; Platform: sandbox, gasto e logs; Software: aplicação/dados; Produto: requisito e aceite. Toda falha recebe responsável e condição de retomada |

Estados propostos: RECEIVED → PREFLIGHT → PLANNED → RUNNING → VERIFYING → WAITING_REVIEW → ACCEPTED. Falhas geram BLOCKED ou FAILED com razão; ACCEPTED exige evidência humana. Revisão da especificação ou contrato gera nova revisão e replanejamento, não edição silenciosa do histórico.

Métricas mínimas por execução: custo efetivo e reservado, tokens de entrada/saída cobrada (incluindo raciocínio), tempo, tentativas, testes esperados/executados/aprovados e motivo de interrupção. Logs registram IDs e caminhos sanitizados, sem segredos nem dados pessoais. Não registrar raciocínio interno como evidência de correção.

A [simulação](../10-DELIVERIES/SIMULATION_AND_CHANGE.md) percorre T05, incluindo falha. TEST-006/007/014/015 devem demonstrar controles antes de atribuir capacidade operacional ao harness.

Histórico: 2026-11-19 — contrato para aprovação e preparação dos próximos incrementos.
