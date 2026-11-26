# Questões e decisões pendentes

> Identificador: DOC-013 | Versão: 0.6 | Status: DRAFT | Atualização: 2026-11-25

O usuário confirmou requisitos do piloto em 19/11/2026; evidência e alcance em [DEC-P01–08](../02-REQUIREMENTS/PILOT_DEFINITION.md). Posteriormente, o usuário aprovou caminho A e recomendações dos sete itens; [registro vigente](R1_APPROVED_DECISIONS.md). Serviços, contratos e políticas não abrangidos continuam pendentes. Uma decisão só passa a APPROVED com evidência, responsável e data, conforme [governança](GOVERNANCE.md). Confirmação de produto pelo usuário não é comprovação da política de sua faculdade.

| ID | Pergunta / decisão necessária | Quem deve responder (papel proposto) | Bloqueia | Trabalho que pode avançar |
| --- | --- | --- | --- | --- |
| Q01 | Integrantes e atuação conjunta confirmados; FND-DEC07 aprovou separação entre implementação, revisão e aceite, mas faltam nomes por tarefa e reconciliação de carga | Grupo | Compromisso de execução e defesa individual | Política de revisão já pode orientar o planejamento |
| Q02 | Aula e lote atômico aprovados; faltam calendário, duplicidade, concorrência/correção e acesso após encerramento. Reprovação automática por frequência fora deste piloto | Produto com instituição | Cálculo percentual, política de lote e histórico | Fichas dos dois modos e soma em dados fictícios |
| Q03 | Aprovados 25/30/35 + 10 interdisciplinar única por período, mínimo 60, cadastro/publicação docente em sete dias corridos e atraso auditado; faltam responsável da prova transversal, precisão, recuperação e publicação parcial | Produto com instituição | Detalhes de publicação e resultado final | Exemplos de soma/limites provisórios, pendência e zero |
| Q04 | Aprovados maior benefício sem acumular, Isento por bolsa e pagamento fictício manual; faltam vigência/reaplicação, fuso e transições de cancelamento/estorno | Produto com financeiro | Cálculos combinados e transições financeiras definitivas | Exemplos de benefício único e desenho da demonstração |
| Q05 | IMP-DEC05/07 resolveram sessão PostgreSQL, CORS, reset admin/30 min e limite inicial; faltam parâmetros concretos derivados no preflight, retenção/exportação/eliminação pós-piloto e ambiente de dados reais | Grupo com instituição | Dados reais e ciclo pós-piloto; não bloqueia primeira fatia fictícia | Executar preflight e testes de acesso |
| Q06 | IMP-DEC01–08 resolveram TypeScript, npm, Vite/MUI, Express, Prisma, Zod, OpenAPI, testes e processo de versões; faltam versões exatas observadas, schema/índices/payloads e homologação dos modelos | Grupo | PostgreSQL/responsáveis para executar; chamadas de modelos | Preflight oficial fixa versões e detalha schema nos limites aprovados |
| Q07 | Quais fornecedores, região, teto de gasto e política de dados são permitidos? | Grupo com instituição | Contratação, credenciais e envio de dados | Pesquisa pública; casos inteiramente fictícios |
| Q08 | Objetivo acadêmico funcional confirmado; faltam tamanho do piloto, instituição/unidades, suporte e aceite das metas de desempenho/recuperação | Produto e Platform | Aceite e liberação reais | Roteiro integrado proposto e plano de medição |
| Q09 | Como as quatro semanas simuladas se relacionam às datas acadêmicas? Os registros do pré-game já existem fora do repositório? | Grupo / professor | Dossiê final completo | Preparar estrutura e listar evidências faltantes |
| Q10 | Visual institucional claro e MUI aprovados; faltam nome/logo, tokens finais e meta/verificação de acessibilidade | Produto com responsável técnico | Fundação visual e seleção de dependências de interface | Proposta visual e comparação no piloto |
| Q11 | Jornadas principais dos quatro perfis mapeadas; detalhar campos, ações, estados, publicação, lote e navegação | Produto com usuários/instituição | Implementação das telas e aceites correspondentes | Fichas de casos de uso por rodada |
| Q12 | Quais componentes/padrões reutilizar e como manter catálogo, exemplos, origem/licença e regra de consulta pelo agente? | Software com Produto | Biblioteca local consistente e promessa de reuso | Inventário proposto; economia permanece hipótese |
| Q13 | FND-DEC06 aprovou campos/cadastros mínimos e admin como mantenedor dos vínculos; faltam identificadores/campos adicionais, telas detalhadas, carga inicial completa e responsável da interdisciplinar | Produto com instituição e Software | Fluxos posteriores e dimensionamento; não bloqueia modelo mínimo de acesso | Primeira fatia com cadastros fictícios mínimos |

Roteiro de respostas, alternativas e propostas em [prontidão para implementação](../00-QUICKSTART/IMPLEMENTATION_READINESS.md). Q06 também deve esclarecer se o início do produto manterá a dependência de T03.1/harness ou se haverá proposta de uso de ferramenta existente com revisão humana; nenhuma dependência foi alterada.

## Conflitos e interpretação registrada

- C01: a Parte 1 escreve a stack no futuro afirmativo; AGENTS.md e o template exigem aprovação. Resolvido para a direção técnica em R1-DEC01; versões e contratos ainda dependem de detalhe.
- C02: Parte 1 usa R$ 100/h, IA R$ 600 e infraestrutura R$ 300. A Parte 2 substitui taxas e exige composição de preços. O novo cenário substitui esses valores, sem somar os dois orçamentos.
- C03: R1 acadêmica não equivale ao piloto R1 do produto; quatro semanas simuladas não são automaticamente o intervalo de 19/11 a 03/12. Ver [R1](../10-DELIVERIES/R1.md).
- C04: o documento do template apresenta uma árvore ampla como objetivo final, mas também orienta incremento e ausência de arquivos vazios. Entregamos somente componentes úteis à fase atual; biblioteca completa e validação no Cursor continuam pendentes.
- C05: as quatro situações financeiras originais não distinguem cobrança zerada por bolsa de recebimento. A bolsa de 100% foi confirmada pelo usuário; o estado “Isento por bolsa” foi aprovado em R1-DEC07; transições completas ainda serão detalhadas, sem simular recebimento de dinheiro.
- C06: a regra de 60 pontos é do usuário; o PPC UNIFACS pesquisado usa outro corte. A referência 30/30/40 foi substituída por 25/30/35 + 10 interdisciplinar do usuário; não importar corte, frequência, recuperação ou calendário de outra instituição.

Histórico: 2026-11-25 — v0.6 IMP-DEC01–08 em Q05/Q06; v0.5 FND-DEC01–07; 2026-11-19 — v0.1–0.4 histórico anterior.
