# Diagnóstico para iniciar a implementação

> Identificador: DOC-019 | Versão: 0.2 | Status: DRAFT | Atualização: 2026-11-19

Este diagnóstico retrata o estado anterior à resposta do usuário sobre o piloto funcional. Para confirmações e propostas atuais, consulte [definição do piloto](../02-REQUIREMENTS/PILOT_DEFINITION.md) e [spec](../02-REQUIREMENTS/spec.md). Perguntas respondidas não devem ser feitas novamente como se estivessem em aberto; detalhes restantes continuam em OPEN_QUESTIONS. As evidências de ausência de aprovação abaixo pertencem ao diagnóstico inicial, não anulam DEC-P01–08.

## Conclusão e natureza deste documento

O projeto tem uma base documental útil, mas ainda não oferece decisões suficientes para um agente implementar o produto funcional sem presumir comportamentos importantes. As prioridades são: aprovar a fundação técnica e de acesso; detalhar os fluxos por perfil; definir como os dados de apoio entram no sistema; escolher a base visual; e transformar o reuso pretendido em componentes concretos com contratos e exemplos.

Não é necessário adicionar novas grandes funcionalidades nem desenhar todo o produto futuro. É necessário detalhar as operações que tornam faltas, notas e mensalidades utilizáveis. Também não é necessário concluir todas as telas antes de iniciar uma primeira fatia: basta resolver as decisões compartilhadas e as dependências dessa fatia, preservando os bloqueios das demais.

**Fato observado:** não há aplicação, biblioteca local de componentes, manifesto de dependências do produto, ambiente demonstrado ou aprovação humana registrada. **Propostas:** todos os mapas de telas, componentes, opções de bibliotecas e sequência abaixo. **Hipótese:** o reuso poderá diminuir geração repetida e retrabalho; economia de créditos e esforço ainda não foi medida. Este diagnóstico não aprova stack, permissões, regras institucionais ou expansão do escopo.

## Base da leitura

Inspeção do estado Git e arquivos presentes; [quickstart](QUICKSTART.md), [estado](PROJECT_STATUS.md), [índice](DOCUMENTATION_INDEX.md), [bootstrap](AGENT_BOOTSTRAP.md), [diretrizes originais](../01-SOURCES/SOURCE_CATALOG.md#src-04), [evolução do template](TEMPLATE_EVOLUTION.md), AGENTS e rules/skills pertinentes. A [Parte 1 original](../01-SOURCES/SOURCE_CATALOG.md#src-01) foi lida por extração do texto XML, especialmente recorte, requisitos, stack e perfis. Foram confrontados [spec](../02-REQUIREMENTS/spec.md), [plan](../03-ARCHITECTURE/plan.md), [questões](../09-GOVERNANCE/OPEN_QUESTIONS.md), [governança](../09-GOVERNANCE/GOVERNANCE.md), constituição, tarefas, validação, custos, seleção/contrato do harness, R1 e simulação. Os briefings PDF permanecem fontes localizadas pelo índice; não houve nova extração ou revisão visual desses PDFs nesta rodada.

A árvore contém documentação e scripts documentais, sem código de aplicação. O Git já tinha README modificado e vários arquivos não rastreados; essas alterações foram preservadas. As referências externas abaixo foram consultadas em 19/11/2026. Não houve instalação, importação de estilos, execução de produto, protótipo ou ensaio de compatibilidade.

## O que já existe e o que falta

| Área | Evidência atual | Falta antes da implementação correspondente |
| --- | --- | --- |
| Escopo | F01/R01 faltas, F02/R02 notas, F03/R03 mensalidades; integrações e painel administrativo completo fora do recorte | Confirmar se o recorte continua válido e escolher a primeira fatia |
| Regras | Registros individuais, isolamento por aluno, professor vinculado, financeiro autorizado, histórico/auditoria e pendente diferente de zero | Exemplos e parâmetros institucionais de faltas, médias, descontos e transições; Q02–Q04 |
| Perfis | Aluno, professor, financeiro e administrador mínimo mencionados | Matriz recurso × operação × vínculo, múltiplos perfis, provisionamento e acesso após encerramento; Q05 |
| Telas e jornadas | Comportamentos descritos na spec, sem inventário de telas ou navegação | Fluxos por ator, campos, ações, destinos e estados; Q11 |
| Dados de apoio | Entidades conceituais no plan e necessidade de vínculos na Parte 1 | Quem fornece alunos, disciplinas, turmas se aplicáveis, períodos, avaliações e autorizações; Q13 |
| Visual | RNF-04 propõe teclado, foco, rótulos e erros acessíveis | Identidade, tokens, layout, responsividade, componentes e meta de acessibilidade; Q10 |
| Reuso | Procedimentos de agente e template documental | Biblioteca UI escolhida, componentes de aplicação, exemplos de uso e regra para consultar antes de criar; Q12 |
| Tecnologia | React/JavaScript, Node/Express e PostgreSQL propostos | Aprovação ou alternativa, versões, ferramentas e convenções; Q06 |
| Contratos e dados | Modelo conceitual e operações lógicas propostos | Esquema/constraints, transações/auditoria, sessão, contratos de API, erros, concorrência e repetição; Q05/Q06 |
| Execução e qualidade | Backlog, RNFs e 17 casos planejados; scripts documentais | Instalação reproduzível, dados fictícios, comandos reais de desenvolvimento/build/testes, verificações aplicáveis e evidências |

O cadastro de avaliações é uma lacuna especialmente relevante: a nota depende da avaliação, mas ainda não se decidiu quem a cria e define data, valor máximo e peso. Da mesma forma, registrar faltas exige definir a origem das datas/aulas e dos vínculos. Um formulário isolado não resolve essas dependências.

## Biblioteca enviada: DESIGN.md

O link compartilhado levou ao [designmd.app.br](https://designmd.app.br/), catálogo de especificações visuais em Markdown e tokens YAML. Ele é distinto da [especificação DESIGN.md mantida no repositório google-labs-code](https://github.com/google-labs-code/design.md), que descreve o formato. O catálogo ajuda a fornecer uma referência visual persistente para o agente. Não é uma biblioteca de componentes executáveis nem define regras acadêmicas, permissões ou contratos do produto.

**Avaliação proposta:** aproveitar o formato e uma referência de estilo como ponto de partida para um DESIGN.md próprio, revisado e versionado. Não carregar o catálogo inteiro em cada tarefa. Os [recursos de API/MCP anunciados pelo site](https://designmd.app.br/developers) não precisam integrar a aplicação para aproveitar um arquivo local; não foram instalados nem testados.

Dois exemplos foram inspecionados:

| Referência | Possível utilidade | Problemas observados que exigem adaptação |
| --- | --- | --- |
| [Minimalism & Swiss Style](https://designmd.app.br/library/minimalism-swiss-style) | Hierarquia visual e organização para consulta de informação | Usa #000000 como cor primária e depois o proíbe; tokens de raios e descrição de cantos não coincidem; contém diretrizes de hero e seções de landing page que não especificam as telas operacionais |
| [Flat Design Corporativo](https://designmd.app.br/library/flat-design-corporativo) | Referência institucional, cores semânticas e formulários | O tamanho de h1 varia entre tokens e escala textual; o token surface é verde, enquanto a prosa o aplica genericamente a cartões; também traz instruções de landing page e animações a revisar para o produto |

As indicações de acessibilidade presentes em exemplos são orientações declaradas, sem medição por este projeto. A combinação final de cores, foco, erros, tabelas e diálogos precisa ser verificada. Os [termos do catálogo](https://designmd.app.br/termos-de-uso) declaram CC BY 4.0 para os arquivos e exigem atribuição; preservar origem/licença e indicar adaptações ao incorporar conteúdo. Isso não equivale à licença do repositório que especifica o formato. Nenhum arquivo externo foi incorporado nesta rodada.

## Bootstrap e alternativas para código pronto

Design system é o conjunto de decisões e padrões do produto. DESIGN.md documenta uma parte dessas decisões. Uma biblioteca UI entrega código de interface; componentes do produto combinam esse código com seus fluxos. As três coisas podem trabalhar juntas.

| Opção, condicionada à stack | Código que pode ser reaproveitado | Impacto para este projeto |
| --- | --- | --- |
| [Bootstrap](https://getbootstrap.com/docs/5.3/getting-started/introduction/) e, se React for confirmado, [React-Bootstrap](https://react-bootstrap.github.io/docs/getting-started/introduction/) | Grid, formulários, botões, navegação, diálogos e outros elementos | Caminho plausível se a equipe quer Bootstrap. React-Bootstrap reimplementa as interações em React e não depende de bootstrap.js, conforme a [documentação](https://react-bootstrap.github.io/docs/getting-started/why-react-bootstrap/). Requer estilos Bootstrap, tema próprio e composição das telas |
| [Material UI](https://mui.com/material-ui/getting-started/) | Conjunto de componentes React com tema e padrões visuais | Alternativa se a prioridade for um kit abrangente. Sua linguagem visual influencia o produto. [MUI X](https://mui.com/x/introduction/licensing/) separa recursos Community de Pro/Premium comerciais; listar funcionalidades necessárias antes de escolher extras |
| [shadcn/ui](https://ui.shadcn.com/docs) | Código de componentes distribuído para incorporar e adaptar no projeto | Aproxima-se do desejo de possuir código pronto local. Traz responsabilidade por alterações e atualizações desse código; seu [setup Vite](https://ui.shadcn.com/docs/installation/vite) inclui configuração própria e Tailwind. Comparar esforço com a familiaridade da equipe |

**Recomendação provisória, sem seleção:** se React e a preferência por Bootstrap forem confirmados, começar avaliando React-Bootstrap + tema local + componentes compartilhados de aplicação. Se a prioridade for possuir e adaptar o código dos elementos visuais, avaliar shadcn/ui. MUI é outra alternativa para uma base abrangente. Escolher uma base principal reduz decisões concorrentes; misturar vários kits exige uma necessidade concreta.

Bootstrap não entrega, por si só, a tabela de lançamento de notas, cálculos institucionais ou autorização. A própria [documentação de acessibilidade do Bootstrap](https://getbootstrap.com/docs/5.3/getting-started/accessibility/) atribui parte do resultado à implementação e personalização. Nenhuma opção foi instalada ou teve compatibilidade de versões verificada. A seleção deve registrar versão, dependências, licença e impacto; usar lockfile na fundação.

## Proposta de reuso em camadas

1. **Base visual:** biblioteca escolhida, tema/tokens e componentes básicos já fornecidos. Usar diretamente o que servir; criar adaptadores apenas quando acrescentarem comportamento ou padrão útil.
2. **Composições da aplicação:** estrutura de navegação, cabeçalho de página, barra de filtros, apresentação de lista/tabela, paginação, estados de carregamento/vazio/erro e confirmação de ação.
3. **Componentes do domínio:** seleção de período/disciplina, apresentação de nota pendente ou zero, quantidade de faltas, valores monetários, situação da cobrança e histórico autorizado. O servidor continua responsável por regras e permissões; o componente apresenta dados e ações permitidas.

Exemplo ilustrativo: consultas de faltas, notas e mensalidades podem compartilhar cabeçalho, filtros e estados da consulta; as colunas e ações pertencem a cada módulo. Não transformar os três em uma tela genérica com dezenas de exceções. Uma confirmação financeira precisa de comportamento próprio para envio repetido ou resultado incerto, mesmo que reutilize um diálogo visual.

Para cada componente compartilhado, registrar: finalidade, arquivo/importação, entradas, eventos, variações, estados, acessibilidade, exemplo mínimo e limites de uso. Exemplos executáveis com dados fictícios e verificação de comportamentos relevantes ajudam mais do que copiar trechos soltos em vários documentos. Uma galeria local pode bastar inicialmente; Storybook é opção a avaliar, não pré-requisito.

**Fluxo proposto para o agente:** consultar o catálogo e procurar implementação existente → reutilizar → estender quando compatível → criar somente se houver lacuna → atualizar catálogo/exemplo e validação pertinente. Referenciar o código canônico, evitando duplicar a implementação nos documentos. Reutilizar também formatação de datas/moeda, cliente de API, tratamento de erros e fixtures de teste, conforme a stack aprovada. Regras institucionais não devem ser copiadas entre telas.

Começar com componentes locais ao repositório. Publicar um pacote ou criar um registry próprio só se outros projetos demonstrarem a necessidade. O quickstart genérico pode orientar esse processo; estilos, stack e componentes estudantis permanecem específicos deste produto ou de um starter explicitamente escolhido.

**Economia a verificar:** comparar tarefas de composição semelhantes e registrar tempo, tokens/custo quando disponíveis, tentativas e correções. Reuso ainda exige contexto, leitura, integração e testes; não há percentual de economia comprovado.

## Mapa funcional para revisar, sem impor número de páginas

Cada linha representa uma jornada ou contexto; lista, detalhe e edição podem compartilhar página, aba ou diálogo após desenho. IDs UI abaixo identificam propostas de discussão, não requisitos aprovados nem rotas públicas.

| ID / ator | Jornada já necessária ou candidata | Decisões de tela e comportamento ainda ausentes |
| --- | --- | --- |
| UI-01 / todos | Entrar, sair e lidar com sessão expirada; acesso compartilhado previsto | Origem das contas, identificação usada, recuperação se aplicável, redirecionamento, múltiplos perfis e mensagens de erro |
| UI-02 / aluno | Encontrar as três consultas | Menu ou página inicial; necessidade de resumo; período padrão; não presumir dashboard com indicadores novos |
| UI-03 / aluno | Consultar faltas próprias por disciplina/período e lançamentos | Campos, filtros, ordenação, detalhe e regra para percentual/limite ainda pendente em Q02 |
| UI-04 / aluno | Consultar notas por disciplina/avaliação, distinguindo pendência e zero | Valor máximo, pesos visíveis, publicação se houver e média somente conforme Q03 |
| UI-05 / aluno | Consultar cobranças próprias e valores/descontos/vencimento/situação | Lista/detalhe, referência, filtros e histórico visível; pagar online, baixar boleto e comprovantes não entram automaticamente |
| UI-06 / professor | Selecionar disciplina e alunos autorizados | Existência de turma como entidade, período e forma de selecionar os alunos; origem dos vínculos |
| UI-07 / professor | Registrar e corrigir faltas | Entrada individual ou em lote, unidade, data/aula, duplicidade, justificativa de correção e limite temporal |
| UI-08 / professor | Selecionar avaliação, registrar e corrigir notas | Quem cadastra avaliações, escala, pesos, rascunho/publicação se aplicáveis, lançamento individual ou em lote, salvar parcial e conflitos |
| UI-09 / financeiro | Localizar aluno/cobrança autorizados e consultar detalhe | Busca, campos necessários e filtros; listagem global exige escopo de acesso definido |
| UI-10 / financeiro | Criar/ajustar cobrança e descontos | Referência, vencimento, tipos de desconto, limites, justificativas, arredondamento e edição de registro pago |
| UI-11 / financeiro | Confirmar pagamento e cancelar cobrança conforme autorização | Dados exigidos, confirmação, repetição, falha incerta, transições válidas, justificativa; estorno depende de regra aprovada |
| UI-12 / administrador mínimo | Prover usuários, perfis e vínculos necessários | Operação por tela restrita, comando administrativo ou carga fictícia no piloto; quais cadastros entram no recorte; não conceder acesso acadêmico/financeiro irrestrito |
| UI-13 / operadores autorizados | Consultar histórico de alterações quando necessário | Quem vê o quê e em qual contexto; auditoria persistida não implica painel geral de auditoria |

Uma tabela completa de permissões deve decidir leitura/criação/correção/confirmação/cancelamento por recurso e vínculo. O aluno continua restrito aos próprios dados pelas regras existentes. Permissão de manutenção não implica acesso a todos os dados; administrador não herda permissões financeiras por padrão. Confirmar se pessoas podem acumular perfis e como a interface representa isso.

Para cada jornada selecionada, preencher uma ficha: ator e objetivo; gatilho/entrada; precondições e permissão; campos e obrigatoriedade; fluxo principal; alternativas/erros; validações; resultado e auditoria; navegação; estados; exemplo positivo e negativo; vínculo R01/R02/R03/RNF → caso de uso → aceite → tarefa → teste. Não é preciso atribuir IDs de teste novos antes de especificar seus resultados esperados.

Estados mínimos a decidir onde aplicáveis: carregando, sem registros, filtro sem resultado, erro com tentativa novamente, sem permissão, sessão expirada, campo inválido, salvando, sucesso, edição concorrente e alterações não salvas. Em finanças, distinguir erro confirmado de resultado desconhecido antes de permitir repetir uma ação. Mensagens e cor isolada não devem ser o único meio de comunicar situação.

## Informações para você fornecer

Pode responder por blocos, marcando o que é obrigatório, preferência ou algo que deseja que seja proposto. Exemplos numéricos devem ser fictícios. Respostas de estilo não serão tratadas como aprovação de regras de acesso ou cálculos.

| Bloco | Regras/perguntas para responder | Documento que a resposta permitirá preparar |
| --- | --- | --- |
| 1. Objetivo e limite | Protótipo acadêmico, piloto funcional ou uso real? Uma instituição ou várias/unidades com dados separados? Mantemos só as três funções? Qual primeira jornada deve funcionar de ponta a ponta? Qualquer expansão deve entrar agora ou depois? | Recorte confirmado e prioridade de implementação |
| 2. Perfis e dados de apoio | Quem cria as contas? Existem múltiplos perfis por pessoa? Quem cadastra disciplinas, períodos, vínculos, alunos e avaliações? Para o piloto, aceitamos carga fictícia ou precisamos de telas? Como ficam vínculos encerrados? | Matriz de acesso e plano de provisionamento/cadastros |
| 3. Visual | Nome/logo/cores existentes? Links ou exemplos aprovados? Preferência institucional, minimalista ou outra? Tema claro, escuro ou ambos? Celular é prioritário? Menu lateral ou superior? Telas mais compactas ou espaçosas? Há exigência de acessibilidade? | DESIGN.md, tokens e padrões UI/UX para revisão |
| 4. Biblioteca e padrões técnicos | Bootstrap é obrigatório ou exemplo? Quer avaliar React-Bootstrap, MUI ou shadcn/ui? Confirmamos React/JS + Node/Express + PostgreSQL ou deseja alternativas? Há preferência JS/TS, ferramentas e hospedagem? | Decisões técnicas com alternativas, impacto e aprovação explícita |
| 5. Faltas | Falta por aula, hora ou dia? Como registrar a data/aula? Lançamento individual ou turma/lote? Como corrigir? Há justificativa/abono? Como calcular frequência e limite? Exemplo aprovado de soma e percentual | Casos de uso de faltas e parâmetros de cálculo |
| 6. Notas | Quem cria avaliações? Escala, pesos, arredondamento, recuperação e aprovação? Nota salva fica visível imediatamente? Entrada individual ou em lote? Exemplo aprovado com pendência, zero e média | Casos de uso de notas e tabela de exemplos |
| 7. Mensalidades | Quem cria cobranças e com qual referência? Desconto fixo/percentual/cumulativo? Limites, arredondamento, vencimento/fuso? Confirmação manual exige quais campos? Como cancelar, estornar ou ajustar uma cobrança paga? Exemplo completo aprovado | Estados/transições e casos de uso financeiros |
| 8. Experiência e alcance | Campos/filtros essenciais de cada consulta? Precisa de resumo inicial? Listas/detalhes/formulários ou outra preferência? Impressão/exportação/comprovante entram agora? Quais mensagens e confirmações espera? | Inventário de telas, navegação e esboços dos fluxos prioritários |
| 9. Operação e aceite | Apenas dados fictícios neste início? Quantidade de usuários, navegadores/dispositivos, recuperação e suporte esperados? Quem revisa/aceita? O agente trabalhará na ferramenta existente ou é necessário construir o harness proposto antes? | Ambiente e critérios de aceite da primeira fatia; revisão do plano |

Nos blocos 5–7, regras não conhecidas podem ficar explicitamente pendentes; os fluxos dependentes não devem receber um padrão inventado. Posso propor opções, mas a escolha institucional precisa de confirmação. Exportação, abono, publicação de notas e estorno são perguntas de descoberta, não inclusão automática de funcionalidades.

## Quando o agente poderá começar

**Fundação de interface:** exige stack/base visual e escopo autorizados, tokens e contratos iniciais dos componentes/estados de referência, dados fictícios definidos e preparação do ambiente reproduzível. Uma demonstração visual não prova autenticação ou regras do produto.

**Primeira funcionalidade integrada:** exige ainda autenticação/autorização, modelo/contrato e regras aplicáveis aprovados; ficha do fluxo e aceite com exemplos; dados de apoio disponíveis; tarefas pequenas e comandos verificáveis. Proposta de fatia: acesso → consulta de faltas do aluno → registro/correção por professor autorizado → total e auditoria → negativas de acesso. A escolha é do responsável de produto; percentual só entra com Q02 resolvida.

Os documentos atuais vinculam T05 a T03.1 do harness. Decidir em Q06 se esse caminho será mantido ou se uma ferramenta existente com revisão humana será proposta para iniciar o produto. Não se deve eliminar essa dependência silenciosamente, nem confundir construção do produto com construção do orquestrador de IA.

Após as respostas: atualizar spec e questões com evidência de decisões; preparar mapa de casos de uso/telas e DESIGN.md; registrar escolhas de biblioteca/stack/dados/acesso; revisar tarefas e esforço; então implementar a base autorizada e uma fatia validável. Nem todas as seis skills restantes do template precisam virar arquivos para começar, mas o procedimento de implementação/revisão adotado deve estar claro. Completar e validar o template reutilizável é um objetivo distinto.

O planejamento atual é simulado em 148/160 h e Software está sem folga. Design system completo, novos cadastros, telas adicionais, biblioteca compartilhada entre projetos ou troca de stack não têm custo incremental demonstrado. Avaliar aproveitamento das tarefas atuais e reestimar antes de prometer cobertura; as 12 h livres não são intercambiáveis automaticamente entre papéis.

## Evidência e limites desta rodada

Foi executado `python scripts/validate_docs.py` antes da edição: PASS, 18 documentos com IDs únicos, 126 links locais e seis hashes de fontes preservados. A checagem posterior desta entrega fica registrada em [checagens documentais](../07-QUALITY/DOCUMENTATION_CHECKS.md). O script valida documentação/cálculos, sem testar produto, biblioteca UI, acessibilidade, IDE ou economia de créditos. Não houve modificação dos originais nem alteração de escopo/arquitetura aprovada.

Histórico: 2026-11-19 — v0.1 diagnóstico de prontidão, análise do catálogo DESIGN.md e alternativas UI, propostas de reuso/jornadas e roteiro para receber regras; v0.2 retrato inicial identificado e ligação às respostas do usuário.
