# Opções para fechar a R1 acadêmica

> Identificador: DOC-021 | Versão: 0.2 | Status: DRAFT | Atualização: 2026-11-19

## Resultado da escolha

O usuário aprovou o caminho A e as recomendações dos sete itens da resposta, alterando notas para 25/30/35 + 10 interdisciplinar. A nota interdisciplinar é única para todas as disciplinas do período. Registro vigente: [decisões aprovadas](../09-GOVERNANCE/R1_APPROVED_DECISIONS.md). As opções abaixo são histórico da comparação anterior, e não pendências novamente abertas. A aprovação não abrange automaticamente todo detalhe hipotético deste arquivo.

## Objetivo, prazo e limites

O usuário informou entrega hoje, 19/11/2026, até meia-noite no horário de São Paulo. O [registro da aula](../01-SOURCES/SOURCE_CATALOG.md#src-05) define R1 como arquitetura/planejamento inicial; detalhamento do piloto e validação seguem nas entregas seguintes. O [briefing Parte 2](../01-SOURCES/SOURCE_CATALOG.md#src-02), p. 3–4 e 6–9, exige o desenho de produto e engenharia com IA, especificações, modelos/harness, equipe, releases, custos e evidências. A leitura desta rodada extraiu essas páginas com pypdf do runtime empacotado; não houve nova revisão visual ou produção de PDF final.

**Recomendação:** fechar hoje uma proposta técnica coerente e um conjunto pequeno de regras do piloto, com riscos e detalhamentos posteriores identificados. Não é necessário implementar o sistema para apresentar a R1 inicial. O briefing completo e a entrega final não devem ser confundidos com a etapa incremental da aula. Também não se declara o projeto pronto para implementação integral apenas por fechar esta proposta.

Este documento contém alternativas para decisão, não novas aprovações. As confirmações anteriores DEC-P01–08 continuam válidas em [definição do piloto](../02-REQUIREMENTS/PILOT_DEFINITION.md). Escolhas abaixo só passam a aprovadas com resposta explícita do responsável. Nenhuma dependência, regra, arquitetura, número do orçamento ou cronograma de execução foi alterado por esta comparação.

## Três caminhos de solução

| Caminho | Composição proposta | Benefício esperado | Custo/limite e recomendação |
| --- | --- | --- | --- |
| A — preservar JavaScript | React + Material UI/recursos Community; Node/Express; PostgreSQL; um backend com módulos lógicos | Componentes prontos e continuidade da proposta original; código visual personalizado limitado | Recomendado para fechar a R1 hoje. Requer implementar regras, autenticação e cadastros; reuso não comprova menor custo total |
| B — priorizar cadastros declarativos | Laravel + Filament; aplicação integrada; PostgreSQL como candidato já previsto | Formulários, listas e ações configuráveis podem reduzir código próprio dos painéis | Alternativa se aceitar mudar para PHP/Laravel. Rever plan/contratos/custos e preparar ambiente. Não é simples troca de biblioteca React |
| C — priorizar identidade personalizada | React + shadcn/ui; Node/Express; PostgreSQL | Componentes incorporados ao projeto, com liberdade de adaptação | Mais responsabilidade sobre código visual e atualizações; menor prioridade quando a meta é reduzir decisões de customização neste piloto |

Evidências e fontes primárias das bibliotecas estão na definição do piloto. Bootstrap permanece alternativa à base UI do caminho A, sem obrigatoriedade. Na inspeção anterior do PATH, node/npm foram encontrados e PHP/Composer não; isso favorece a avaliação de A, sem homologar ambiente ou afirmar que B é inviável. Nenhum caminho teve esforço ou economia medidos neste projeto.

### Conteúdo concreto do caminho A recomendado

- Frontend React, com JavaScript para preservar a proposta original. TypeScript pode ser discutido como alternativa; não é mudança automática necessária para a R1.
- Base Material UI e recursos Community necessários, tema pequeno, sem pressupor templates ou componentes pagos.
- Backend Node/Express com módulos lógicos de identidade/cadastros, acadêmico e financeiro; sem microserviços propostos para o piloto.
- Persistência PostgreSQL, ainda sujeita à escolha técnica; não tratar JSON em arquivo ou estado do navegador como substituto da persistência do produto.
- Aplicação web responsiva e um único produto com quatro perfis; implantação integrada/sob a mesma origem é candidata para reduzir configuração de ambientes.
- Sem gateway, serviços de pagamento, aplicativo nativo ou assistente de IA ao estudante no recorte. A IA participa da engenharia, como exige o trabalho.

## Decisões do pacote recomendado para o piloto

| Código | Opção recomendada | Alternativa e impacto | O que fica para detalhar |
| --- | --- | --- | --- |
| F1 — instituição e base visual | Uma instituição fictícia no piloto; tema claro institucional; azul, branco/cinza; fonte do sistema; menu lateral recolhível | Múltiplas instituições ou dois temas ampliam regras de isolamento e variações de interface | Nome/logo e validação de contraste; unidades reais não foram confirmadas |
| F2 — acesso | Admin cria contas e atribui um dos quatro perfis; uma função por conta no piloto; sem autocadastro público; primeiro admin por bootstrap local controlado | Vários perfis por conta exigem regras de acúmulo e navegação. SSO externo exige integração | Sessão de servidor com cookie HttpOnly e proteção CSRF é a proposta técnica; políticas de senha, reset e bootstrap ainda precisam de contrato |
| F3 — dados de apoio | Admin mantém cursos, períodos, disciplinas/turmas necessárias e vínculos; professor cadastra avaliações nas disciplinas autorizadas | Admin cadastrar todas as avaliações centraliza operação e aumenta dependência do professor sobre ele | Campos, relações e telas mínimas; não transformar cadastros de apoio em ERP acadêmico |
| F4 — faltas | Unidade por aula; lançamento individual e por seleção de alunos na tela; lote só é salvo inteiro se todas as linhas forem válidas | Salvar linhas válidas e rejeitar outras exige resultado parcial e retomada mais complexos; importação CSV acrescenta formato e erros próprios | Duplicidade, correção, carga/aulas; para a primeira versão propor total de faltas, sem automatizar reprovação por frequência até confirmar regra |
| F5 — notas | Manter 30/30/40 e corte de 60 já definidos provisoriamente; professor cria avaliações e publica explicitamente; prazo de sete dias corridos | Publicação ao salvar é mais simples, mas expõe nota antes da revisão; publicação em dias úteis exige calendário | Precisão, arredondamento, recuperação e várias avaliações por etapa; rascunho/publicação e aviso de atraso são propostas |
| F6 — benefícios | Benefícios não cumulativos: vale a maior redução monetária aplicável na mensalidade; percentual calculado sobre o original; admin concede bolsa por curso ou competência | Aplicar desconto sobre saldo após bolsa permite acumulação com fórmula própria | Vigência/cancelamento e autoridade para cada tipo de desconto; a comparação de desconto fixo está explicitada abaixo |
| F7 — financeiro | Confirmação manual fictícia pelo financeiro; cobrança de valor zero fica Isento por bolsa, sem recebimento; sem juros/multa automáticos propostos | Marcar zero como Pago confundiria isenção com recebimento; cálculo de juros/multa exige nova política | Campos de confirmação, datas/fuso e transições; não alterar cobrança paga sem procedimento aprovado |
| F8 — demonstração e dados | Dados inteiramente fictícios; percurso dos quatro perfis; demonstração local como primeira opção, com persistência real | Hospedagem facilita acesso externo, mas adiciona configuração/operação e custo a cotar | Tamanho do conjunto e infraestrutura; demonstração local não elimina custos econômicos nem comprova aceites |

Esses itens são PROPOSED. Exemplos de F4 e F5 não importam frequência ou recuperação de outra faculdade. Um único perfil por conta, uma instituição e sete dias corridos ainda não foram escolhidos pelo usuário. Definir esses limites no piloto não os torna regras institucionais reais.

### Escolha financeira F6 em detalhe

Com mensalidade fictícia de R$ 1.000, bolsa de 50% e desconto percentual de 10%:

| Política | Cálculo | Valor devido | Avaliação |
| --- | --- | ---: | --- |
| Maior benefício, sem acumular | Aplicar 50%, pois é maior que 10% | R$ 500 | Recomendada inicialmente: regra curta e previsível; precisa de escolha explícita |
| Acumulação sucessiva | Bolsa deixa R$ 500; desconto de 10% sobre esse saldo retira R$ 50 | R$ 450 | Mais flexível; definir base de cálculo e ordem para outros benefícios |

Uma bolsa de 100% deixa zero em ambos os exemplos; não gera entrada de dinheiro. A proposta F6 também faz o benefício mensal de 100% prevalecer sobre a bolsa de 50% de curso. Se for necessário substituir a bolsa por percentual menor em uma competência, isso exige outra regra explícita.

Para preservar descontos fixos já exemplificados na spec, a proposta F6 compara reduções em reais: em R$ 1.000, bolsa de 50% equivale a R$ 500; um desconto fixo autorizado de R$ 600 é maior e deixa R$ 400 devidos. Percentuais usam o valor original como base. Valores inválidos que excedam o original são rejeitados, sem saldo negativo. Tipos/limites concedidos pelo financeiro e vigência continuam sujeitos à decisão de acesso/negócio; este exemplo não cria autorização adicional.

Proposta de vigência para simplificar: benefícios afetam novas cobranças/competências cobertas; não alteram silenciosamente parcelas já pagas. Uma cobrança já emitida e não paga pode exigir ação explícita de reaplicar benefício, com auditoria, conforme política a decidir. Não criar todas as parcelas futuras do curso apenas para demonstrar bolsa de curso.

### Cadastro e publicação F3/F5 em detalhe

O admin organiza os vínculos que autorizam o professor e o aluno a aparecerem na disciplina. O professor cria a avaliação com etapa, data e pontuação máxima, lança notas e publica. O aluno vê somente notas publicadas e identifica avaliações pendentes conforme política de visibilidade ainda a detalhar. Admin não recebe permissão de publicar nota só por administrar a conta.

Proposta para atraso: destacar pendência/atraso e permitir publicação tardia auditada. Não bloquear permanentemente o professor nem publicar automaticamente nota não revisada. Prazo de uma semana é confirmação do usuário; contagem em dias corridos e comportamento de atraso são a proposta para fechar F5.

Para reduzir o primeiro incremento, propor uma avaliação por etapa na demonstração; permitir várias avaliações por etapa é alternativa válida, mas exige limites somados e fluxos adicionais. Não declarar recuperação, frequência ou aprovação final implementadas por conhecer apenas o corte de 60.

## Telas mínimas para descrever na R1

| Perfil | Contextos propostos, podendo usar abas/diálogos |
| --- | --- |
| Comum | Login, navegação por perfil, sair e sessão expirada |
| Aluno | Faltas por disciplina/período; notas/etapas; mensalidades com benefícios e situação |
| Professor | Disciplinas/alunos autorizados; faltas individual/lote; avaliações/notas/publicação |
| Financeiro | Mensalidades: lista/detalhe, criação/ajuste autorizado e confirmação manual |
| Admin | Usuários/perfis; cadastros/vínculos de apoio; bolsas por curso/competência |

Na R1 bastam propósito, ator, principais entradas/ações, acesso e resultado de cada contexto. Especificar também vazio, carregamento, erro e negação de acesso. Layout detalhado, todas as propriedades dos componentes, payloads finais e testes executados podem evoluir depois; não precisam ser inventados para preencher a entrega inicial.

## Engenharia com IA que a R1 precisa apresentar

O briefing pede três modelos distintos, pelo menos dois ativos; não exige três fornecedores ou três chamadas em toda tarefa. Recomenda-se manter os papéis já desenhados: planejamento M01, execução M02 e revisão M03 por risco. A matriz de [modelos/harness](../03-ARCHITECTURE/MODEL_HARNESS_SELECTION.md) contém os candidatos identificados; disponibilidade, preço e compatibilidade de versões precisam ser confirmados antes de execução. Não se refez a seleção de modelos nesta rodada.

| Opção de harness | Quando faz sentido | Recomendação para a R1 |
| --- | --- | --- |
| Ferramenta existente guiada por pessoa, candidata H01 | Reduz construção própria inicial, se demonstrar integração e controles exigidos | Alternativa de economia; não declarar sandbox/limite implementados apenas por instruções |
| Extensão mínima do SDK, candidata H02 | Mantém o cenário já dimensionado e permite explicitar estado, limites e adaptadores | Preservar como proposta de referência da R1 para evitar trocar também o orçamento hoje; continua pendente de homologação |
| Orquestrador próprio H03 | Só com necessidade que as anteriores não atendam | Não recomendado para este prazo; cenário atual aponta excesso de capacidade ao substituir T03 |

A aprovação do pacote de produto A/F1–F8 não aprova automaticamente os modelos, fornecedores ou chamadas pagas. Na R1 pode constar uma escolha proposta e seu protocolo de validação, separando desenho de execução. O contrato existente já especifica entrada/saída, contexto/estado, ferramentas, timeout/tentativas, teto de tokens/gasto, falhas, revisão e recuperação. Não remover a dependência do harness nem reduzir suas horas sem replanejar.

## O que fechar hoje e o que pode permanecer pendente

| Prioridade | Conteúdo para a R1 inicial | Estado e ação necessária |
| --- | --- | --- |
| Alta | Escopo e quatro perfis | Confirmados; explicitar limites propostos F1–F8 sem apresentá-los como aprovados |
| Alta | Tecnologias, duas visões e ADRs | Selecionar caminho de produto; manter engenharia com IA documentada e condições de validação |
| Alta | Equipe | Informar quatro integrantes reais e associação aos papéis: Produto/FDE, IA, Software e Plataforma/Qualidade; não confundir com perfis do aplicativo |
| Alta | Releases e capacidade | Manter R0/base, R1/piloto e R2/recorte como semanas simuladas; separar datas acadêmicas; revisar impacto dos requisitos refinados |
| Alta | Custos | Mostrar baseline como preliminar e limites; reconciliar escopo/tarefas antes de declarar viabilidade do piloto refinado |
| Alta | Riscos/aceites | Declarar casos planejados e simulação; nenhuma homologação ou teste de produto executado |
| Fonte humana | Pré-game | Quatro registros reais, até meia página, com pelo menos duas fontes e os itens pedidos; não gerar como se integrantes tivessem realizado o estudo |
| Posterior | Interface detalhada e contratos finais | Desenvolver na próxima rodada conforme o registro incremental; registrar responsáveis/pendências |

As tabelas existentes calculam 148/160 h, com Software em 40/40 h. Não há folga desse papel para presumir que lote, publicação e bolsas sejam adições gratuitas. Antes de congelar a nova baseline, analisar se são detalhamentos cobertos ou incrementos, redistribuir/reduzir trabalho quando justificável e recalcular. Se isso não for resolvido a tempo, a R1 deve declarar estimativa preliminar em revisão, sem afirmar que todo o novo recorte cabe comprovadamente nas 148 h. Não usar economia esperada de IA para inventar horas poupadas.

O registro da aula permite versão incremental na R1. Isso não autoriza afirmar aprovação do professor, atendimento integral da rubrica ou ausência de pendências. O PDF de 8–12 páginas é o formato do dossiê completo no briefing; preparar uma síntese legível nessa faixa para a R1 é opção de organização, sem afirmar que o registro da aula impõe o dossiê final hoje.

## Como responder sem reabrir todo o levantamento

Uma resposta possível: “Escolho caminho A e F1–F8; alterar F6 para acumulação sucessiva; integrantes e papéis: ...”. O responsável também pode aprovar só parte do pacote ou manter pendências explícitas. Aprovação deve identificar o que foi escolhido; este exemplo não é registro de aprovação.

Para consolidar a entrega, ainda são necessários nomes/papéis reais e registros do grupo que existirem. As escolhas estruturais dependem de confirmação conforme [AGENTS](../../AGENTS.md) e [governança](../09-GOVERNANCE/GOVERNANCE.md); esta rodada entrega opções concretas, sem executar tais escolhas. O prazo de meia-noite não substitui resposta ou evidência.

Histórico: 2026-11-19 — v0.2 resultado da escolha vinculado; conferência textual do briefing, alternativas e pacote recomendado para fechamento incremental da R1, sem novas aprovações ou execução de produto.
