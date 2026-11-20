# Custos, capacidade e premissas rastreáveis

> Identificador: DOC-011 | Versão: 0.4 | Status: DRAFT | Atualização: 2026-11-19

## Natureza e base de cálculo

**Cenário simulado para aprovação, não contratação nem despesa realizada.** Preços de catálogo consultados em 19/11/2026. Fonte editável: [planning.json](../09-GOVERNANCE/planning.json); cálculo com Decimal em [planning_report.py](../../scripts/planning_report.py). Sem planilha, assinatura ou crédito gratuito presumido.

Após os refinamentos do usuário, esta composição é a baseline anterior, não orçamento validado para todas as novas telas/regras. [Definição do piloto](../02-REQUIREMENTS/PILOT_DEFINITION.md) compara reuso e caminhos de redução de custo: biblioteca UI pronta, possível demonstração local e ausência de gateway real. Economia de créditos/esforço não foi medida; a stack A foi aprovada em R1-DEC01, sem nova contratação ou redução numérica aprovada. Custos didáticos de horas humanas não equivalem à despesa efetiva do usuário e não são zerados pela intenção de o agente produzir o código. Bolsas e confirmações financeiras do produto são fictícias; não alteram este orçamento da engenharia.

Histórico da Parte 1: 110 h × R$ 100 + R$ 600 IA + R$ 300 infraestrutura = R$ 11.900; reserva R$ 1.190; total R$ 13.090. A Parte 2 substitui taxas e despesas genéricas por composição; não somar o orçamento antigo ao novo. Capacidade integral de 160 h custaria R$ 21.600 só em pessoas, mas não é a alocação proposta.

## Premissas: fato de catálogo versus hipótese

| ID | Valor / condição | Natureza e origem |
| --- | --- | --- |
| C01 | F R$ 140/h; A R$ 160/h; S R$ 110/h; P R$ 130/h | Taxas didáticas da Parte 2 p. 7, com encargos e indiretos |
| C02 | 148 h; F32/A38/S40/P38; 4 semanas consideradas um mês | Hipótese de alocação em [tarefas](../09-GOVERNANCE/tasks.md); inclui orientação/revisão da IA, integração, coordenação e correções previstas |
| C03 | US$ 1 = R$ 5,50 | Premissa de simulação, **não cotação de mercado**. Tributos de contratação, IOF e spread não cotados/não incluídos; não se afirma isenção |
| C04 | M01 US$ 1/5; M02 US$ 2/10; M03 US$ 0,30/2,50 por milhão de tokens entrada/saída | Catálogo de texto padrão, fontes e condições na [seleção](../03-ARCHITECTURE/MODEL_HARNESS_SELECTION.md). Tokens cobrados de raciocínio incluídos na hipótese de saída |
| C05 | SDK local sem licença paga; equipamentos existentes para sandbox, CI local e logs | Hipótese de custo incremental de licença/máquina local R$ 0. Confirmar disponibilidade. Energia, depreciação e internet não incrementais não estimadas; não representa custo econômico total |
| C06 | VM Basic Regular, 2 GiB/1 vCPU/50 GiB, US$ 12/mês; backup semanal adicional 20% = US$ 2,40/mês | Catálogos [Droplet](https://www.digitalocean.com/pricing/droplets) e [backup](https://docs.digitalocean.com/products/backups/details/pricing/). Proposta econômica para piloto, sem escolha/contratação aprovada |
| C07 | Um mês de construção: VM + backup = US$ 14,40 = R$ 79,20 | Hipótese conservadora de cobrança de mês cheio. Sem duplicar por release; 25%/25%/50% é rateio contábil, não tarifa semanal |
| C08 | R$ 0 adicionais para domínio, TLS, observabilidade paga, CI remoto e armazenamento externo | Não adotados neste cenário; acesso de teste e ferramentas locais/sem licença paga. Tráfego/disco dentro do pacote. Produção, redundância ou exigência institucional podem exigir nova cotação |
| C09 | Reserva financeira 10% do custo-base | Exigência didática da Parte 2 p. 8; não adiciona horas nem representa despesa |
| C10 | Operação após entrega: 5 h humanas/mês, mesma VM/backup; sem IA em produção | Hipótese para piloto de baixo volume, não SLA institucional. Mês de construção e meses de operação são períodos separados |

A VM agrega app/banco do piloto apenas para dimensionamento econômico; tamanho suficiente, segurança, residência e recuperação não foram medidos. Backup semanal não garante consistência transacional: T08 deve demonstrar cópia restaurável. RPO proposto de 7 dias não é recomendação de produção; se rejeitado, revisar frequência e custo. Não há custo oculto de serviço gerenciado de harness assumido.

## Mão de obra sem duplicação

| Papel | Horas | Cálculo | Custo |
| --- | ---: | --- | ---: |
| Produto/FDE | 32 | 32 × 140 | R$ 4.480,00 |
| AI Engineer | 38 | 38 × 160 | R$ 6.080,00 |
| Software | 40 | 40 × 110 | R$ 4.400,00 |
| Platform | 38 | 38 × 130 | R$ 4.940,00 |
| Total | 148 | Soma das parcelas semanais | **R$ 19.900,00** |

A ponte 110 h herdadas + 38 novas está em tarefas. Testes de módulo e correções previstas estão em T05/T06; T07 cobre integração, RNFs e segurança transversal. Preparar harness e ambiente é T03, sem cobrar novamente uma implantação de harness em cada funcionalidade. Reserva financeira e 12 h livres de capacidade são conceitos distintos; não multiplicar horas por 1,10.

## IA: unidades e volume propostos

Hipótese: 20 execuções de trabalho delimitadas (4 R0, 6 R1, 10 R2), distintas das tarefas macro T01–T10. Cada execução consome 1 chamada M01 (8.000 entrada/2.000 saída) e 2 M02 (12.000/3.000 **por chamada**, incluindo contexto repetido e ferramentas). Revisão M03 em 10 execuções (2/3/5 por release), 10.000/2.000 por chamada. Quatro correções extras M02 (1/1/2), 12.000/3.000. Seis chamadas de avaliação inicial no R0, duas por modelo, cada uma com 4.000/1.000.

Esses volumes incluem as tentativas e avaliações explicitadas, não consumo medido. A regra de revisão por risco deve caber nas dez revisões estimadas; se houver mais tarefas sensíveis, atualizar contagem e custo antes de executar. O limite máximo do contrato não é volume previsto. Não aplicar outro fator de retry ao total.

| Modelo | Chamadas (inclui eval/retry) | Entrada total | Saída total | Custo USD |
| --- | ---: | ---: | ---: | ---: |
| M01 | 22 | 168.000 | 42.000 | 0,3780 |
| M02 | 46 | 536.000 | 134.000 | 2,4120 |
| M03 | 12 | 108.000 | 22.000 | 0,0874 |
| Total | 80 | 812.000 | 198.000 | **2,8774** |

API = entrada/1.000.000 × preço entrada + saída/1.000.000 × preço saída. Total convertido: R$ 15,8257, exibido R$ 15,83. Sem cache/batch, ferramentas hospedadas ou créditos presumidos; se efetivamente cobrados, substituir pelo usage e preço corretos. O baixo gasto de tokens resulta de um cenário pequeno; não é prova de economia de esforço humano.

## Fechamento por incremento do produto

Valores calculados sem arredondamento intermediário; tabela mostra centavos. R0=S1, R1 incremental=S2, R2=S3+S4. Não somar custos acumulados a custos incrementais.

| Incremento | Pessoas | API | Infraestrutura | Base | Reserva 10% | Total |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| R0 | R$ 4.960,00 | R$ 3,49 | R$ 19,80 | R$ 4.983,29 | R$ 498,33 | **R$ 5.481,62** |
| R1 incremental | R$ 4.990,00 | R$ 4,59 | R$ 19,80 | R$ 5.014,39 | R$ 501,44 | **R$ 5.515,83** |
| R2 | R$ 9.950,00 | R$ 7,74 | R$ 39,60 | R$ 9.997,34 | R$ 999,73 | **R$ 10.997,08** |
| Construção | **R$ 19.900,00** | **R$ 15,83** | **R$ 79,20** | **R$ 19.995,03** | **R$ 1.999,50** | **R$ 21.994,53** |

API por release antes de converter: US$ 0,6354 / 0,8340 / 1,4080. R1 acumulado até S2 = R$ 10.997,45 e 74 h. Diferenças de um centavo entre soma de colunas exibidas e total decorrem de arredondar somente a apresentação.

## Operação mensal e três meses após entrega

| Componente | Premissa mensal | Mensal | Três meses |
| --- | --- | ---: | ---: |
| Suporte Produto | 1 h × R$ 140 | R$ 140,00 | R$ 420,00 |
| Manutenção Software | 2 h × R$ 110 | R$ 220,00 | R$ 660,00 |
| Operação Platform | 2 h × R$ 130 | R$ 260,00 | R$ 780,00 |
| VM + backup | US$ 14,40 × 5,50 | R$ 79,20 | R$ 237,60 |
| IA em produção | Não integra o produto | R$ 0,00 | R$ 0,00 |
| Total estimado | Sem reserva operacional adicional presumida | **R$ 699,20** | **R$ 2.097,60** |

As 5 h mensais são posteriores à entrega; não consomem nem duplicam T08/operação assistida da construção. Manutenção assistida por LLM não incluída: se adotada, estimar chamadas adicionais. Construção com reserva + três meses de operação = **R$ 24.092,13**, antes de tributos/encargos de compra não cotados. Não há usuários × chamadas de IA em produção pois não existe recurso de IA no produto.

## Sensibilidade: 50% mais tokens

Mantendo taxas, horas, câmbio, infraestrutura e número de execuções: API passa de US$ 2,8774 para US$ 4,3161 (R$ 23,73855). Aumento de R$ 7,91285 na base e R$ 8,704135 com reserva. Construção passa de **R$ 21.994,53 para R$ 22.003,23**. Operação mensal continua R$ 699,20 neste evento sem IA em produção. Isto não cobre aumento simultâneo de horas, preço ou câmbio.

A mudança e a indisponibilidade de 48 h têm impactos separados em [simulação](../10-DELIVERIES/SIMULATION_AND_CHANGE.md). Antes de aprovar orçamento, resolver Q01/Q06/Q07/Q08 e confirmar impostos, máquinas, catálogo, carga e critérios; não transformar totais condicionais em preço contratado.

Histórico: 2026-11-19 — v0.4 escolha de stack distinguida de orçamento/contratação; v0.1 fórmulas e referência histórica; v0.2 cenário calculável, fontes de catálogo, releases, operação e sensibilidade; v0.3 baseline distinguida do piloto refinado e hipóteses de redução de custo, sem economia inventada.
