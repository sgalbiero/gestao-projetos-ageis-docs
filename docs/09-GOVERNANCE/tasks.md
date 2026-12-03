# Tarefas, equipe e releases

> Identificador: DOC-009 | Versão: 0.5 | Status: DRAFT | Atualização: 2026-12-02

## Equipe e premissas

Plano simulado, sem horas medidas; composição/atuação conjunta confirmadas pelo usuário, alocação ainda a revisar. Grupo confirmado: Vinicius Eduardo, Pedro Wincler, João Augusto e Júlio Martins, com atuação conjunta e sem cargos individuais fixos. A matriz abaixo conserva horas por frente de trabalho da baseline, não atribui essas frentes a pessoas. Acumular responsabilidades não cria capacidade. Taxas didáticas da [Parte 2](../01-SOURCES/SOURCE_CATALOG.md#src-02), p. 7, incluem encargos e indiretos.

Esta matriz é uma baseline acadêmica histórica, não uma lista atual de trabalho restante nem registro de horas executadas. O estado funcional vigente fica no [estado do projeto](../00-QUICKSTART/PROJECT_STATUS.md), a situação por capacidade no [registro](../00-QUICKSTART/PROJECT_REGISTRY.md) e a execução dos casos em [validação](../07-QUALITY/VALIDATION.md).

As tabelas numéricas abaixo preservam a baseline anterior aos refinamentos de [piloto funcional](../02-REQUIREMENTS/PILOT_DEFINITION.md). Não demonstram cobertura integral do escopo agora confirmado. Impactos para reestimar: T01/T02 — política de lote, publicação, benefícios e base UI; T04 — tela de contas/perfis e bootstrap; T05 — lançamento em lote; T06-N — etapas e publicação docente; T06-F — bolsa por curso/competência e saldo zero; T07/T08 — percurso dos quatro perfis. Nem o orçamento nem as dependências do harness foram alterados. Estimar a diferença após detalhar/selecionar soluções, sem supor que reuso já compensou o trabalho.

| Código / papel | Responsabilidade humana | Taxa | Horas propostas / capacidade |
| --- | --- | ---: | ---: |
| F — Produto / FDE | Descoberta, aceite com instituição, implantação e adoção | R$ 140/h | 32 / 40 |
| A — AI Engineer / harness | Contexto, roteamento, avaliações e limites | R$ 160/h | 38 / 40 |
| S — Software / integrações | Aplicação, APIs, dados e revisão técnica | R$ 110/h | 40 / 40 |
| P — Platform / LLMOps e qualidade | Isolamento, CI, segredos, operação e evidências | R$ 130/h | 38 / 40 |

Capacidade: 4 × 10 h × 4 semanas = 160 h-pessoa. Distribuição equilibrada ilustrativa da baseline: 37 h por integrante em quatro semanas (9,25 h/semana), ainda proposta, sem compromisso individual. Os responsáveis por tarefa/aceite serão acordados pelo grupo; não inventar titulares. Alocação proposta: **148 h**; saldo não comprometido **12 h**, distribuído F=8, A=2, S=0, P=2. Qualidade e segurança são compartilhadas. Apoio da IA não substitui horas humanas de preparação, execução assistida, revisão e correção.

## Backlog com dependências e conclusão

T01–T08 preservam os IDs iniciais; T06 é pai de T06-N/F e não recebe horas próprias. T03.1/2 e T07.1/2 são parcelas, não novas somas. Horas incluem revisão e correções locais previstas; T07 cobre integração/transversal, sem repetir teste de módulo.

| ID | Requisito e dependência | Dono humano / apoio IA propostos | Horas F/A/S/P (total) | Critério de conclusão |
| --- | --- | --- | --- | --- |
| T01 | R01–R03, Q02–Q05 | F / M01 organiza perguntas | 6/0/0/0 (6) | Regras e exemplos confirmados ou lacunas bloqueantes registradas |
| T02 | R01–R03, T01 | S / M01 compara alternativas | 2/2/4/0 (8) | Arquitetura/dados/contratos propostos, revisados e aprovados antes da fundação |
| T03 | Harness, T02 e Q06/Q07 | A / M01/M02 e M03 seletivo | 0/17/2/7 (26) | T03.1: triagem dos três adaptadores, dois ativos, isolamento e limites mínimos antes de uso; T03.2: consolidar revisão seletiva, evidências e robustez da retomada após feedback |
| T04 | RNF-01/02, T02 aprovado | S / M02 auxilia implementação | 0/0/4/4 (8) | Identidade e autorização por recurso, dados fictícios e negativas verificadas |
| T05 | R01, T04 e T03.1 | S / M01 planeja, M02 executa, M03 revisa | 4/4/8/6 (22) | Consultar/registrar/corrigir faltas, total e auditoria; testes de módulo e aceite do piloto |
| T06-N | R02, T04, contratos aprovados | S / mesmo fluxo | 4/4/8/6 (22) | Notas, pendências, limites e média segundo regra aprovada; testes de módulo |
| T06-F | R03, T04, Q04 resolvida | S / mesmo fluxo | 6/4/10/8 (28) | Cobranças/descontos/confirmação, negativas e auditoria; sem integração externa |
| T07 | R01–R03 e RNFs, incremental | P / síntese e revisão assistida | 0/0/2/6 (8) | T07.1: integração do piloto após T05; T07.2: três módulos, segurança e RNFs após T06 |
| T08 | RNF-05, T03 completo, T07.2 | F + P / síntese de evidências | 2/0/1/1 (4) | Aceite humano, suporte, versão e restauração demonstrada em dados fictícios |
| T09 | Coordenação, decisões e mudança, acompanha T01–T08 | F / M01 apoia análise | 6/2/0/0 (8) | Registro de decisões, revisão de custos/evento e preparação do dossiê |
| T10 | Quickstart, T02 e evidências de T03 | A / assistência documental | 2/5/1/0 (8) | Rules/skills da fase, links e estado consistentes, limitações de validação explícitas |
| Total | Não somar pais e parcelas | Quatro pessoas | 32/38/40/38 (148) | 12 h livres, baseline por frentes, sem reserva adicional de pessoas |

### Rastreabilidade da Task 2 — desempenho e demonstração

A correção do card de desempenho por matéria é requisito funcional de T06-N/T07.2: deve apresentar Etapas 1–3, Prova F interdisciplinar compartilhada, distinção entre pendência e zero e resultado parcial/final. Ela depende de T02 somente para o desenho aprovado de dados e contratos. A demonstração usa uma conta principal de aluno com as seis matérias completas e os docentes distribuídos conforme IMP-DEC22; Felipe de Paula mantém os perfis ativos de professor de POO II e coordenador. A Prova F é o componente interdisciplinar único de 10 pontos entre as etapas 2 e 3, sem criar recuperação ou quinto componente acadêmico.

Ponte com a Parte 1: R01 22 h + R02 22 h + R03 28 h + compartilhadas 38 h = 110 h. Compartilhadas: T01 6 + T02 8 + parcela de ambiente T03 4 + T04 8 + T07 8 + T08 4. Novas horas: restante de T03 22 + T09 8 + T10 8 = 38 h. Não somar 110 a 148. A redistribuição por papéis é nova estimativa, sem alegação de produtividade medida da IA.

## Alocação semanal por tarefa

Cada célula representa horas-pessoa F/A/S/P; zeros são trabalho não alocado. Linhas repetidas em semanas distintas dividem a mesma tarefa. Fonte numérica editável: [planning.json](planning.json); conferência por [planning_report.py](../../scripts/planning_report.py).

| Semana / parcela | F | A | S | P | Total |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1 — T01 | 6 | 0 | 0 | 0 | 6 |
| 1 — T02 | 2 | 2 | 4 | 0 | 8 |
| 1 — T03.1 | 0 | 7 | 2 | 6 | 15 |
| 1 — T04 | 0 | 0 | 4 | 4 | 8 |
| **Semana 1 / R0** | **8** | **9** | **10** | **10** | **37** |
| 2 — T03.2 | 0 | 6 | 0 | 1 | 7 |
| 2 — T05 | 4 | 4 | 8 | 6 | 22 |
| 2 — T07.1 | 0 | 0 | 2 | 2 | 4 |
| 2 — T09 | 4 | 0 | 0 | 0 | 4 |
| **Semana 2 / R1 incremental** | **8** | **10** | **10** | **9** | **37** |
| 3 — T03.2 | 0 | 4 | 0 | 0 | 4 |
| 3 — T06-N | 4 | 4 | 8 | 6 | 22 |
| 3 — T06-F (início) | 4 | 0 | 2 | 4 | 10 |
| 3 — T09 | 0 | 1 | 0 | 0 | 1 |
| **Semana 3 / R2 parcial** | **8** | **9** | **10** | **10** | **37** |
| 4 — T06-F (conclusão) | 2 | 4 | 8 | 4 | 18 |
| 4 — T07.2 | 0 | 0 | 0 | 4 | 4 |
| 4 — T08 | 2 | 0 | 1 | 1 | 4 |
| 4 — T09 | 2 | 1 | 0 | 0 | 3 |
| 4 — T10 | 2 | 5 | 1 | 0 | 8 |
| **Semana 4 / R2 conclusão** | **8** | **10** | **10** | **9** | **37** |

Dentro da semana 1, concluir T01/T02 e aprovação antes de T03.1/T04; só então demonstrar o fluxo vertical em base fictícia. Semana 2: T05 antes de T07.1 e aceite. Semana 3: notas e início financeiro podem compartilhar base aprovada; não dependem da conclusão de hardening opcional de T03.2. Semana 4: T06-F → T07.2 → T08; T09/T10 usam os saldos de seus papéis. Esta ordem é viabilidade lógica, não calendário diário demonstrado.

Caminho crítico: regras/aprovações → arquitetura → acesso → faltas/piloto → notas/financeiro → integração → liberação. Software tem 10 h em toda semana e nenhuma folga; falhas adicionais podem deslocar tarefas. As 12 h livres de outros papéis não são automaticamente intercambiáveis. Primeira alternativa: deslocar T10/documentação complementar (8 h), preservando governança e evidências essenciais; outra é negociar escopo/prazo. Não cortar controles de acesso para caber na janela.

## Releases do produto — proposta condicionada

| Incremento | Janela / horas F/A/S/P | Escopo e saída utilizável | Público e aceite mensurável | Aprovação / recuperação |
| --- | --- | --- | --- | --- |
| R0 — base | S1; 8/9/10/10 = 37 h | T01/T02/T03.1/T04; fluxo vertical fictício de acesso/consulta | Interno; dois modelos distinguíveis, negação de acesso e isolamento do executor evidenciados | Software + Platform revisam; grupo decide arquitetura; descartar patch não aceito preservando base |
| R1 — piloto | Fim S2; incremento 8/10/10/9 = 37 h | T05/T07.1 e parte T03.2/T09; faltas utilizáveis | Proposta: até 5 alunos fictícios + 1 professor, TEST-001/004/005/006/007/008/009/013 e controles de sandbox aplicáveis 100% aprovados; registrar feedback de cada percurso | Produto aceita, Software/Platform verificam; versão anterior validada; dados só conforme plano aprovado |
| R2 — recorte | S3–S4; 16/19/20/19 = 74 h | T06-N/F, T03.2 concluído, T07.2/T08/T09/T10; três funções integradas | Piloto controlado a confirmar; 100% dos casos aplicáveis, RNF-03/04/05 demonstrados, zero falha crítica aberta; decisões e custos revisados | Produto aceita, Platform/Software confirmam recuperação, grupo autoriza expansão; suspender escrita e restaurar apenas sob aprovação |

Custos incrementais com reserva, no cenário de [custos](../08-OPERATIONS/COSTS.md): R0 R$ 5.481,62; R1 R$ 5.515,83; R2 R$ 10.997,08. O piloto R1 acumulado utiliza 74 h e R$ 10.997,45; não somar novamente R0 ao custo incremental total. R1 inclui R0 funcionalmente, mas seu custo incremental é só S2.

Datas acadêmicas são separadas em [R1](../10-DELIVERIES/R1.md). Se Q02–Q08 não estiverem resolvidas, simular e documentar bloqueios; não declarar entrega funcional. A viabilidade é condicional às regras, habilidades e limites confirmados pelo grupo.

Histórico: 2026-12-02 — v0.5 card de desempenho e dados demonstrativos rastreados entre T02 e T06-N/T07.2; 2026-11-19 — v0.4 grupo e atuação conjunta confirmados; v0.1 backlog inicial; v0.2 dependências, 148 h, alocação por papel/semana e riscos de capacidade; v0.3 impactos do piloto identificados, baseline preservada sem reestimativa fictícia.
