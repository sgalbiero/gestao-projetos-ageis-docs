# Evidências de verificação documental

> Identificador: DOC-018 | Versão: 1.0 | Status: DRAFT | Atualização: 2026-11-25

Verificações locais desta revisão, em 19/11/2026. Responsável pela execução: agente desta sessão; os checks não aprovam requisitos ou arquitetura e não houve liberação do produto. Requisitos explicitamente confirmados pelo usuário estão identificados em DEC-P01–08, separadamente da execução dos checks.

| Verificação executada | Resultado observado | Alcance e limite |
| --- | --- | --- |
| Leitura de AGENTS/README/quickstart/estado/R1 e demais documentos pertinentes | Conteúdo inspecionado antes das alterações; estado inicial com README modificado e documentação/originais não rastreados | Nenhum reset, staging, commit ou reescrita dos originais |
| Extração dos dois PDFs com pypdf e leitura de word/document.xml do DOCX | Regras, taxas, requisitos da Parte 2 e cronogramas conferidos | Revisão de conteúdo; não houve render/QA visual dos documentos originais nem geração do PDF final |
| Pesquisa pública das fontes primárias | Páginas de modelos, adaptadores, privacidade e infraestrutura consultadas em 19/11/2026; links próximos às afirmações em seleção/custos | Catálogo/documentação não comprova disponibilidade da conta, compatibilidade de versões ou avaliação dos modelos |
| python scripts/planning_report.py | 148 h, 12 h livres, 37 h/semana; F32/A38/S40/P38; construção R$ 21.994,53, operação R$ 699,20/mês | Recalcula cenário e impede excesso individual semanal; não mede esforço nem prova viabilidade prática |
| python scripts/validate_docs.py | Rodada inicial: PASS com 18 IDs documentais únicos; rodada de prontidão: PASS com 19 IDs e 141 links locais; 7 rules, 4 skills e 17 IDs de casos planejados únicos; tabelas reconciliadas com JSON | Parser dos links inline e metadados simples utilizados neste repositório; não é parser universal nem teste de comportamento |
| SHA-256 antes/depois dos arquivos monitorados | Seis hashes preservados no [manifesto](source-hashes.json): dois PDFs, DOCX, template original, registro de aula e AGENTS | Comparação binária contra captura anterior às edições; manifesto é evidência local, não assinatura externa |
| Validador auxiliar quick_validate.py da skill-creator | Não iniciou: ModuleNotFoundError: No module named 'yaml' | PyYAML ausente. Metadados e nomes das quatro skills foram conferidos pelo validador local; não se declara PASS do auxiliar |
| git diff --check | Sem erro de whitespace no diff rastreado | Git rastreia somente README neste estado; a checagem não cobre sozinha os arquivos novos. O validador local lê docs/rules/skills independentemente do Git |

## Reproduzir e interpretar

Na raiz, com Python 3 disponível, executar python scripts/planning_report.py e python scripts/validate_docs.py. Os scripts não fazem chamadas externas, não exigem bibliotecas adicionais e não alteram decisões/status de aprovação. Fonte numérica: [planning.json](../09-GOVERNANCE/planning.json). A saída do validador informa contagem de links, capacidade e totais observados a cada rodada.

Revisão de consistência também conferiu: distinção R1 acadêmica/piloto; taxas substituindo Parte 1; não somar 110 h às 148 h; não duplicar semana 1 ou retries; todo contrato/ADR novo permanece proposta; stack específica não aparece nas skills reutilizáveis; cinco cenários de comportamento do template permanecem pendentes.

## Rodada adicional — prontidão para implementação

DOC-019 registra a leitura dos documentos pertinentes, nova extração textual da Parte 1 DOCX, análise pública do catálogo DESIGN.md, dois estilos, termos de uso e documentação primária de Bootstrap/React-Bootstrap, MUI e shadcn/ui. O link curto foi resolvido por leitura pública; nenhum conteúdo externo foi instalado ou incorporado. Esta rodada não repetiu a extração dos PDFs registrada na revisão anterior.

Checagem anterior à edição: PASS, 18 IDs e 126 links locais. Posterior: PASS, 19 IDs e 141 links, seis hashes preservados e planejamento sem alteração numérica. `git diff --check` não encontrou erros no diff rastreado. Uma checagem direta de espaços ao fim de linha nos quatro arquivos de diagnóstico/índice/estado/questões também passou, cobrindo arquivos ainda não rastreados. Foram acrescentadas Q10–Q13; todos os mapas, bibliotecas e componentes continuam propostas. Economia de créditos não foi medida.

## Rodada adicional — refinamento do piloto

DOC-020 registra DEC-P01–08 com evidência da mensagem do usuário e separa requisitos confirmados, referência provisória 30/30/40, propostas e lacunas. Pesquisa pública consultou PUC Minas e PPC UNIFACS; a Portaria FAPAM foi localizada em resultado indexado, com falha na abertura direta do PDF registrada como limite. O texto do PPC foi lido; a tentativa de screenshot da página 40 falhou, sem alegação de QA visual. Fontes primárias das bibliotecas sustentam comparação técnica, não economia medida ou compatibilidade homologada.

`Get-Command` encontrou node/npm no PATH; não encontrou php/composer/psql/docker, sem inventário completo de instalações ou serviços. Nenhuma dependência foi instalada. `python scripts/validate_docs.py` após as edições: PASS, 20 documentos com IDs únicos, 157 links locais, 7 rules, 4 skills, 17 casos TEST planejados, seis hashes preservados. Os sete cenários AC-P adicionais continuam planejados, fora da contagem TEST da baseline. Números do planejamento foram preservados e identificados como baseline a reestimar; não há gasto ou economia nova demonstrados. `git diff --check` passou no diff rastreado; a checagem direta de whitespace dos arquivos desta rodada foi executada separadamente.

## Rodada adicional — opções para fechar a R1

DOC-021 apresenta caminhos A/B/C e pacote F1–F8, todos como propostas. O briefing original Parte 2 teve as páginas 3, 4, 6, 7, 8 e 9 extraídas com pypdf pelo Python do runtime empacotado, localizado por load_workspace_dependencies. Conferidos: duas visões, contrato, três modelos distintos/dois ativos, equipe/capacidade, custos e entregáveis. Não houve render/QA visual nesta rodada. Bibliotecas UI foram reconferidas em fontes primárias; seleção/modelos/preços do harness não foram refeitos. Nenhuma opção foi registrada como aprovada.

`python scripts/validate_docs.py`: PASS, 21 documentos com IDs únicos, 166 links locais, seis hashes preservados e números da baseline inalterados. `git diff --check` e checagem direta de espaços ao fim das linhas nos quatro arquivos de opções/R1/índice/estado passaram. O prazo até meia-noite é informação do usuário; não demonstra entrega realizada. Nomes/papéis, registros individuais, escolhas e reconciliação de esforço permanecem pendentes.

## Rodada adicional — aprovações e consolidação da R1

DOC-022 registra as aprovações explícitas dos sete itens e a nova regra de notas. A resposta complementar confirma integrantes, atuação conjunta e nota interdisciplinar única para todas as disciplinas do período. A stack A e a abordagem de engenharia foram distinguidas de homologação, contratos finais, contratação e chamadas pagas. O exemplo acadêmico vigente é 15/25 + 18/30 + 21/35 + 6/10 = 60/100. A matriz anterior por papéis é baseline; não representa distribuição nominal já combinada.

PDF da R1 gerado localmente com ReportLab do runtime empacotado; oito páginas verificadas por pypdf e renderizadas por pypdfium2. Inspeção visual do contato das oito páginas e das páginas 2 e 8 em tamanho ampliado: tabelas/diagramas e rodapés legíveis, sem cortes ou sobreposições observados. O PDF declara pendências de pré-game, responsáveis e reestimativa, sem inventar contribuição ou execução de testes. Não houve instalação de dependências. O script de geração é documental, sem código de produto.

`python scripts/validate_docs.py` após a sincronização inicial: PASS, 22 documentos com IDs únicos, 179 links locais e seis hashes preservados. Checagem final incluindo PDF/script: PASS, 182 links locais; identidade, oito páginas e regra acadêmica também conferidas por extração, sem imprimir dados pessoais. Checagem de whitespace passou. Não houve reestimativa numérica; os valores preservados continuam explicitamente preliminares.

## Preparação do commit da R1

Por instrução do usuário, .gitignore exclui cinco originais de apoio, temporários/imagens de renderização, caches e configuração local. O PDF final da R1 permanece incluído. Links aos originais locais foram substituídos pelo catálogo DOC-023, sem remover os originais do computador. Validação passa a distinguir fonte obrigatória de apoio local opcional: verifica hash de todo original presente; informa arquivos opcionais ausentes em clone limpo, sem declarar seus hashes preservados nessa cópia.

Validação local: PASS, 23 documentos, 196 links locais e seis hashes conferidos. Validação em cópia montada apenas com arquivos elegíveis para o Git: PASS, mesmos documentos/links, hash obrigatório de AGENTS conferido e cinco originais opcionais explicitamente ausentes. `git diff --check` passou. `git check-ignore` confirmou exclusão de apoio/temporários e ausência de exclusão do PDF da entrega. Commit/push são verificados pelo Git após a publicação; esta seção não antecipa sucesso remoto.

## Limites restantes do produto

Casos de produto/harness [TEST-001–017](VALIDATION.md), chamadas de API dos modelos pelo projeto, permissões reais de sandbox, CI, restauração, carga, acessibilidade, integração ponta a ponta e carregamento das rules/skills no Cursor: **NOT_RUN**. PDF incremental da R1 produzido para revisão; dossiê final R4, registros individuais e defesa não produzidos. Um comando documental aprovado não valida esses itens.

Questões institucionais, nomes, escolha de modelos/harness, interface/reuso e autorizações seguem em [Q01–Q13](../09-GOVERNANCE/OPEN_QUESTIONS.md). O [estado](../00-QUICKSTART/PROJECT_STATUS.md) informa a próxima ação independente.

## Rodada adicional — casos, exceções e segurança

Em 25/11/2026 foram inspecionados o estado Git, quickstart, estado, governança, índice, spec, piloto, decisões aprovadas, questões, arquitetura, tarefas, validação, rules e skills pertinentes. Foram acrescentados DOC-024, DOC-025 e DOC-026: baseline de segurança, prontidão para começar hoje e catálogo de casos/exceções. Nenhum contrato protegido foi marcado como aprovado e nenhuma dependência foi instalada.

A primeira execução de `python scripts/validate_docs.py` falhou corretamente por colisão entre o novo catálogo e o DOC-023 existente. O novo documento foi renumerado para DOC-026 e a execução posterior passou: 26 documentos com IDs únicos, 208 links locais, 7 rules, 4 skills e 17 casos TEST da baseline. Nesta cópia, o hash obrigatório de AGENTS foi preservado e os cinco arquivos de apoio local opcionais foram reportados como ausentes; isso é esperado para a cópia publicável. `python scripts/planning_report.py` passou com 148 h, 12 h livres e R$ 21.994,53 na baseline histórica. `git diff --check` passou. Essas verificações cobrem estrutura documental e cálculos, não os 12 casos de uso, 10 exceções, 12 controles ou 12 abusos, que permanecem `NOT_RUN`.

## Rodada adicional — metodologia orientada por agentes

A conversa compartilhada indicada pelo usuário foi lida em 25/11/2026. Suas recomendações foram tratadas como proposta metodológica, não como fonte de novas regras do produto. O incremento criou oito documentos agrupados em vez de dezenas de arquivos vazios: política/restrições, mapa de contexto, workflow/impacto/handoff, engenharia/invariantes/estados, UI, gates, operações e registro vivo. AGENTS, quickstart, índice, estado, rules e README foram conectados a essas fontes.

O validador foi ampliado para exigir os oito documentos, conferir as três rotas obrigatórias em AGENTS e contar UC/EX/SEC/ABUSE. A primeira rodada falhou apenas porque o hash de AGENTS registrava a versão anterior; como a alteração foi autorizada nesta tarefa, o manifesto foi atualizado para o novo conteúdo. Rodada final: `PASS`, 47 arquivos Markdown/instruções, 34 documentos com IDs únicos, 263 links locais, 7 rules, 4 skills, 17 TEST, 12 UC, 10 EX, 12 SEC, 12 ABUSE e 8 documentos metodológicos. `planning_report.py` manteve 148 h/12 h livres/R$ 21.994,53. `git diff --check` passou. Nenhum teste de produto, IDE, CI, modelo ou ambiente foi executado.

## Rodada adicional — aprovação da fundação

Em 25/11/2026, o usuário aprovou explicitamente as recomendações D1–D7. DOC-035 registra FND-DEC01–07 como `APPROVED`, com evidência, limites e pendências. Segurança, arquitetura, padrões, operações, questões, prontidão, status, registro e índice foram sincronizados. A aprovação não foi ampliada para versões, gerenciador, bibliotecas, esquema completo, produção ou regras dos módulos ainda abertas.

`python scripts/validate_docs.py`: `PASS`, 48 arquivos Markdown/instruções, 35 documentos com IDs únicos, 266 links e todas as contagens anteriores preservadas. O validador passou a exigir sete FND-DEC únicas. `planning_report.py` manteve 148 h, 12 h livres e R$ 21.994,53. `git diff --check` passou. Nenhuma dependência foi instalada e nenhum teste de produto foi executado.

## Rodada adicional — pacote final e prompt executável

O usuário aprovou explicitamente o pacote final com `PACOTE FINAL ACEITO`. DOC-036 registra IMP-DEC01–08 e DOC-037 contém o prompt em seis fases: preflight, scaffold, modelo/migration, fatia vertical, verificação e handoff. TypeScript estrito substitui JavaScript puro sem alterar React/Node; dependências, segurança e ferramentas aprovadas foram sincronizadas. O prompt não instala PostgreSQL/Docker, não prossegue sem PostgreSQL fictício e não autoriza deploy.

`python scripts/validate_docs.py`: `PASS`, 50 arquivos Markdown/instruções, 37 documentos com IDs únicos, 274 links, 7 FND-DEC e 8 IMP-DEC. O validador também exige FASE A–F do prompt. `planning_report.py` preservou 148 h, 12 h livres e R$ 21.994,53; `git diff --check` passou. Nenhuma instalação, migration, aplicação ou teste de produto foi executado.

Histórico: 2026-11-25 — v1.0 IMP-DEC01–08 e prompt executável; v0.9 FND-DEC01–07; v0.7–0.8 metodologia/casos/segurança; 2026-11-19 — v0.1–0.6.
