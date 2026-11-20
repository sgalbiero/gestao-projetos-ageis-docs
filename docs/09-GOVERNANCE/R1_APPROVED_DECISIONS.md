# Decisões aprovadas para a R1

> Identificador: DOC-022 | Versão: 1.1 | Status: APPROVED | Atualização: 2026-11-19

## Evidência e alcance

Responsável pela aprovação: usuário solicitante nesta conversa, nome não informado. Data: 19/11/2026, horário de São Paulo. Evidência: resposta “1, A; 2, ACEITO; 3, ACEITO; 4, RECOMENDAÇÃO ACEITA; 5, 25 / 30 / 35 + 10 PTS DE PROVA INTERDISCIPLINAR QUE OCORRE ENTRE A SEGUNDA E TERCEIRA ETAPA; 6, ACEITO; 7, ACEITO”. A numeração corresponde aos sete itens da resposta imediatamente anterior, não a uma aprovação indiscriminada de todas as alternativas dos documentos.

| ID | Decisão aprovada | Limite e impacto |
| --- | --- | --- |
| R1-DEC01 | Caminho A: React/JavaScript, Material UI com recursos gratuitos necessários, Node/Express e PostgreSQL; um backend com módulos lógicos | Aprova direção técnica do produto. Versões, esquema físico, payloads públicos e ambiente executável ainda serão detalhados; não instala dependências |
| R1-DEC02 | Visual institucional claro: azul, cinza suave e branco; fonte do sistema; menu lateral recolhível; componentes/estados compartilhados | Aprova direção visual e reuso. Nome/logo, valores finais dos tokens e QA de acessibilidade continuam pendentes |
| R1-DEC03 | Uma instituição fictícia e um perfil por conta no piloto; admin cria contas/perfis e mantém cadastros/vínculos necessários; professor cadastra avaliações autorizadas; primeiro admin por bootstrap controlado | Sem autocadastro público, acúmulo implícito de perfis ou superpoder financeiro/acadêmico do admin. Contrato de sessão e políticas de senha/reset ainda precisam de detalhe |
| R1-DEC04 | Falta por aula, individual ou lote por seleção; lote grava tudo somente quando válido; persistência individual e histórico | Não há sucesso parcial silencioso. Total de faltas no piloto; reprovação automática por frequência fica fora até confirmação da regra. Duplicidade/concorrência ainda exigem contrato |
| R1-DEC05 | Etapa 1: 25; etapa 2: 30; etapa 3: 35; prova interdisciplinar: 10, entre etapas 2 e 3; total 100; mínimo por nota 60 | Substitui 30/30/40. Resultado soma quatro componentes. Confirmação complementar do usuário: nota única aplicada a todas as disciplinas do período |
| R1-DEC06 | Professor lança, revisa e publica explicitamente; prazo de sete dias corridos após a prova; atraso sinalizado e publicação tardia auditada permitida; pendência diferente de zero | Mantém a recomendação do item 5, alterada apenas na pontuação pelo usuário. Precisão/arredondamento, recuperação e correções finais permanecem para detalhamento |
| R1-DEC07 | Benefícios não cumulativos: aplicar a maior redução elegível; admin concede bolsa por curso/mensalidade; 100% gera Isento por bolsa, sem recebimento; financeiro confirma manualmente pagamentos fictícios | Histórico preservado, sem recalcular parcelas pagas silenciosamente; sem juros/multas automáticos no piloto. Vigência/reaplicação e transições completas serão detalhadas |
| R1-DEC08 | Engenharia sequencial com planejamento M01 e execução M02 ativos; revisão M03 por risco, testes verificáveis e revisão humana; manter extensão mínima do harness H02 como referência de planejamento | Aprova abordagem. Não aprova contratação, envio de dados, chamadas pagas ou afirma compatibilidade/execução dos IDs candidatos; a matriz e ensaios continuam a validar |

Uma avaliação representativa por etapa foi aceita como simplificação da primeira demonstração; a prova interdisciplinar acrescenta o quarto componente. A nota é única e compartilhada por todas as disciplinas do período, conforme resposta complementar; sua associação deixou de ser pendência. Responsável pela publicação/correção dessa avaliação transversal ainda deve ser detalhado.

## Aceite acadêmico atualizado — planejado

Exemplo fictício: 15/25 + 18/30 + 21/35 + 6/10 = 60/100. Ordem cronológica: etapa 1 → etapa 2 → interdisciplinar → etapa 3. Nota 26 na etapa de 25, 36 na etapa de 35 ou 11 na interdisciplinar é inválida. Pendência não é zero e resultado parcial não é reprovação final. Nenhum cenário foi executado.

DEC-P05 da definição anterior passa a SUPERSEDED. As referências pesquisadas de 30/30/40 ficam como histórico da investigação; não são mais regra do piloto. A nova distribuição é fornecida diretamente pelo usuário, sem comprovação documental da faculdade.

## Pendências sem reabrir decisões aprovadas

Integrantes confirmados: Vinicius Eduardo, Pedro Wincler, João Augusto e Júlio Martins. Atuação conjunta, sem cargos individuais fixos; os quatro compartilham Produto/FDE, IA, Software e Plataforma/Qualidade. Pendentes: registros reais de pré-game e responsáveis operacionais por tarefa/aceite; contratos finais e políticas de dados; versões/ambiente e ensaios dos modelos; reestimativa das tarefas refinadas. A baseline de 148 h não foi aprovada nem demonstrada como suficiente pelo aceite do pacote. Também não se escolheu hospedagem ou autorizou contratação.

As decisões orientam [spec](../02-REQUIREMENTS/spec.md), [plan](../03-ARCHITECTURE/plan.md), [piloto](../02-REQUIREMENTS/PILOT_DEFINITION.md) e [R1](../10-DELIVERIES/R1.md). Status APPROVED deste registro não transforma esses documentos inteiros, seus RNFs ou testes planejados em aprovados/executados.

Histórico: 2026-11-19 — registro da aprovação explícita dos sete itens e correção da distribuição acadêmica para 25/30/35 + 10 interdisciplinar.
