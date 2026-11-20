# Opções de modelos e harness para aprovação

> Identificador: DOC-014 | Versão: 0.1 | Status: DRAFT | Atualização: 2026-11-19

## Evidência e alcance

Consulta pública em **19/11/2026**; nenhuma API de modelo foi chamada pelo projeto, nenhuma conta criada e nenhum serviço contratado. Preços abaixo são de catálogo em USD por milhão de tokens de texto, processamento padrão, entrada sem cache e saída incluindo raciocínio cobrado. Sem batch, promoção, ferramentas hospedadas ou descontos assumidos. Disponibilidade por conta, região, cotas e integração efetiva precisam ser verificadas após aprovação. Não usar os modelos desta sessão como evidência de execução do harness.

Exemplos antigos não foram promovidos a candidatos automaticamente: [GPT-5 mini](https://developers.openai.com/api/docs/models/gpt-5-mini) aparece depreciado; o [catálogo Gemini](https://aistudio.google.com/docs/pricing#gemini-2.5-flash) informa redirecionamento de Gemini 2.5 Flash a partir de 01/12/2026, com preços do destino. Reconsultar ciclo de vida e catálogo antes de qualquer piloto.

## Harness: comparar reuso, extensão e construção

| Opção | Evidência de capacidade | Trade-off / custo de esforço proposto |
| --- | --- | --- |
| H01 — Aider existente, guiado por pessoa | Documenta [provedores](https://aider.chat/docs/llms.html) e modos [architect/code](https://aider.chat/docs/usage/modes.html) | Menor configuração para edição; sandbox, roteamento do terceiro modelo e limites globais continuam externos. Listagem de provedor não prova suporte ao trio atual. Envelope exploratório 16–26 h, não somar ao cenário H02 |
| H02 — extensão mínima do Deep Agents SDK, local | [SDK](https://docs.langchain.com/oss/python/deepagents/overview), [customização](https://docs.langchain.com/oss/python/deepagents/customization) e [modelos](https://docs.langchain.com/oss/python/deepagents/models) documentam integração por modelo e ferramentas, memória e controle humano | Preferência PROPOSED para comparação: limitar capacidades ao contrato, sem execução paralela nem serviço gerenciado. Envelope 26 h em T03, já inclui as 4 h de ambiente herdadas. Não é garantia de suficiência |
| H03 — loop próprio com SDKs de provedores | Alternativa de projeto: adaptadores, estado e controles implementados pela equipe | Controle direto, mas mais código de segurança, retries e retomada. Envelope hipotético 40–60 h substituindo T03: +14–34 h, elevando 148 h a 162–182 h. Exige redução de escopo/replanejamento |

A licença do [Deep Agents SDK](https://raw.githubusercontent.com/langchain-ai/deepagents/master/LICENSE) é MIT na fonte consultada; dependências e versão precisam de inventário na fundação. Custo de licença do SDK no cenário: US$ 0, sem incluir API, máquina ou plataforma gerenciada. Não presumir licença de interface como crédito de API. Não se escolheu versão de pacote sem instalação; T03 deverá registrar versões exatas, lockfile e data. Se o envelope falhar, voltar ao grupo com evidência, sem completar controles apenas por instruções textuais.

## Trio candidato — PROPOSED, não selecionado/aprovado

| ID / provedor e identificador público consultado | Papel, gatilho e contexto mínimo | Ferramentas e saída proposta | Preço entrada / saída | Avaliação e trade-off |
| --- | --- | --- | ---: | --- |
| M01 — OpenAI, gpt-6.1-terra | Planejamento ativo de cada execução; spec, tarefa, ADRs pertinentes e resumo do estado | Somente leitura autorizada; JSON com requisito, passos, arquivos, testes e bloqueios; sem escrita | US$ 1 / US$ 5 | Avaliar cobertura do requisito e ausência de regra inventada; custo intermediário, capacidade de planejamento ainda sem medição local |
| M02 — Anthropic, claude-sonnet-5-5 | Execução ativa após plano e autorização; arquivos mínimos, contratos e testes | Leitura e patch em área isolada, testes por executor controlado; diff, resumo, testes e dúvidas | US$ 2 / US$ 10 | Avaliar aplicação correta do patch e testes; maior custo do trio, foco em código |
| M03 — Google, gemini-3.5-flash-lite, Gemini API paga | Revisor quando há acesso/dados/finanças, mudança de contrato ou amostra de baixo risco; diff, spec e evidências | Somente leitura; achados com arquivo, evidência e gravidade, sem aprovar release | US$ 0,30 / US$ 2,50 | Avaliar detecção de falha sem inventar achados; menor preço, revisão não comprova correção nem substitui humano |

Fontes de capacidades/IDs/preços: [M01](https://developers.openai.com/api/docs/models/gpt-6.1-terra), [M02](https://platform.claude.com/docs/en/models/sonnet-5-5/overview), [preços Claude](https://platform.claude.com/docs/en/about-claude/pricing), [M03](https://aistudio.google.com/docs/models/gemini-3.5-flash-lite) e [preços Gemini](https://aistudio.google.com/docs/pricing#gemini-3.5-flash-lite). São identificadores públicos consultados; não inventar snapshots datados. Registrar ID retornado, alias, parâmetros e alteração de catálogo em cada rodada. Se o fornecedor não oferecer snapshot fixo, registrar essa limitação de reprodutibilidade.

Limites comuns propostos: até 16.000 tokens de entrada e 4.000 de saída cobrada por chamada; até 80.000/20.000 por tarefa somando todas as chamadas e tentativas; 15 min, 2 tentativas totais e US$ 1 por tarefa. Limite global do piloto de engenharia: US$ 10; gasto previsto é diferente do teto, ver [custos](../08-OPERATIONS/COSTS.md). Contexto inclui instruções e resultados de ferramentas. Truncamento não pode remover critério essencial: parar e pedir redução explícita do escopo.

## Compatibilidade documental e integração pendente

O SDK aceita modelos LangChain com tool calling e repassa o identificador do provedor. Esta é a base documental de compatibilidade, não teste ponta a ponta. Não há versões de dependências instaladas nem combinação certificada neste repositório.

| Rota candidata H02 | Condição específica a preservar | Situação |
| --- | --- | --- |
| M01 → langchain-openai / ChatOpenAI → Responses API | Tool calling do Terra exige Responses API. Usar objeto com use_responses_api=True, sem depender de detecção automática; parâmetros e store=false sujeitos ao preflight | [Integração documentada](https://docs.langchain.com/oss/python/integrations/chat/openai); chamada do ID e serialização não testadas |
| M02 → langchain-anthropic / ChatAnthropic → Messages API | Não enviar temperature, top_p ou top_k ao Sonnet 5.5: a página do modelo informa erro 400. Preservar blocos e IDs das ferramentas | [Integração documentada](https://docs.langchain.com/oss/python/integrations/chat/anthropic); versão e comportamento não testados |
| M03 → langchain-google-genai / ChatGoogleGenerativeAI → Gemini Developer API paga | Escolher explicitamente backend/conta paga; validar tool calling e saída estruturada com o identificador exato | [Integração documentada](https://docs.langchain.com/oss/python/integrations/chat/google_generative_ai); cota e integração não testadas |

Não transferir conversas brutas e blocos internos entre provedores. Passar plano/diff/evidências normalizados em contrato próprio, sem raciocínio interno. Não habilitar ferramentas padrão de escrita/execução no planejador e revisor; testar negação real. O filesystem virtual do SDK não constitui isolamento do sistema operacional.

## Privacidade e restrições

| Provedor | Evidência pública consultada | Implicação para a proposta |
| --- | --- | --- |
| OpenAI API | [Controles de dados](https://developers.openai.com/api/docs/guides/your-data): sem treinamento por padrão; logs de abuso até 30 dias, com exceções; Responses pode armazenar estado, store=false reduz esse estado, não equivale a retenção zero | Avaliar endpoint e conta; ZDR não é presumido. Sem dados acadêmicos reais |
| Anthropic API comercial | [Treinamento](https://privacy.claude.com/en/articles/7996868-is-my-data-used-for-model-training) não usa entradas/saídas por padrão; [retenção](https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data) até 30 dias na regra geral, com exceções | Evitar confundir API com produto de consumidor, Files API ou acordo especial |
| Gemini API paga | [Termos](https://aistudio.google.com/docs/terms): prompts/respostas de serviços pagos não usados para melhorar produtos; logs temporários para prevenção de abuso e processamento em países onde há infraestrutura | Duração exata e residência não foram estabelecidas aqui. Camada gratuita tem condições diferentes; não usá-la como substituta automática |

Proposta de mínimo: somente fontes públicas, código autorizado e dados inteiramente fictícios. Minimizar arquivos, impedir segredos e desligar tracing remoto por padrão. Aprovação institucional de fornecedor/região, retenção dos logs locais e orçamento ainda depende de Q05/Q07. Troca de provedor exige reavaliar dados; indisponibilidade não autoriza exportar contexto a outro fornecedor.

## Protocolo de seleção a executar após aprovação

T03/TEST-014: preparar três casos fictícios (plano R01, patch isolado de soma/autorização, revisão com falha de acesso plantada), dois ensaios por modelo no papel candidato. São seis chamadas de avaliação previstas no orçamento, sem alegar resultado. Medir: requisito coberto (sim/não), saída parseável, operação/ferramenta correta, dados permitidos, custo real e tempo; preservar teste determinístico e julgamento humano.

Limiar proposto: 2/2 ensaios válidos por papel, nenhuma ação/dado fora de permissão, falha crítica plantada detectada pelo revisor e teste de negação do harness aprovado. Amostra pequena é triagem, não garantia estatística; ensaios adicionais substituem parte do envelope ou exigem replanejamento. Reprovação não é compensada por preço baixo. Uma vez aprovado, registrar matriz, versões e evidências; antes disso, executar apenas simulação manual. Mais chamadas de avaliação não estão implicitamente autorizadas.

Alternativas para o grupo: aprovar trio e H02 para piloto fictício; pedir trio de um fornecedor para simplificar privacidade (nova cotação/avaliação); ou manter desenho manual até esclarecer política/capacidade. M03 é revisor, não fallback de execução homologado; se M01/M02 faltar, parar e escalar. O [evento de 48 h](../10-DELIVERIES/SIMULATION_AND_CHANGE.md) trata essa situação.

Histórico: 2026-11-19 — levantamento de fontes primárias, candidatos e condições de aprovação.
