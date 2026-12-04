# Diretrizes de interface e experiência

> Identificador: DOC-031 | Versão: 0.9 | Status: DRAFT | Atualização: 2026-12-03

## Base aprovada e pendências

R1-DEC02 aprovou visual institucional claro, azul/cinza suave/branco, fonte do sistema, menu lateral recolhível e componentes/estados compartilhados. Material UI Community foi aprovado em R1-DEC01. IMP-DEC11 selecionou a direção Campus Nítido para a fundação atual. Nome e logo oficiais, aceite da meta formal e verificação completa de acessibilidade permanecem pendentes em Q10.

## Direção Campus Nítido

- Paleta base: azul institucional `#123A5A`, azul de ação `#17679B`, fundo `#F3F6F9`, superfície branca e texto principal `#15293A`; estados semânticos são definidos no tema, sempre acompanhados por texto/ícone.
- Tipografia: família do sistema, títulos de página responsivos, pesos contidos e botões sem caixa alta forçada.
- Geometria: escala de espaçamento MUI de 8 px, raios de 9–12 px, bordas suaves e sombra baixa apenas para separar superfícies relevantes.
- Shell: sidebar de 264 px recolhível para 80 px no desktop, drawer temporário em largura inferior a `md`, cabeçalho de contexto e conteúdo limitado a 1180 px.
- Formulários e listas: seções nomeadas, campos em uma coluna no mobile e até duas no desktop, ajuda textual persistente, ação principal única e linhas com divisores discretos.
- Área do aluno: a visão inicial combina saudação/contexto com um redirecionador para a página dedicada de matérias; a mesma página também é acessível pela sidebar. Nela, os vínculos carregam automaticamente, aparecem um abaixo do outro e só oferecem expansão quando há detalhe real. Notas, faltas e avisos não usam exemplos como se fossem dados reais e dependem de contrato próprio.
- Navegação orientada a tarefas: notas e faltas do aluno ficam dentro da matéria; notas e faltas do professor ficam dentro da turma/disciplina. O menu não cria destinos diferentes que renderizam o mesmo conteúdo. O início contém identificação e atalhos, sem repetir páginas operacionais completas.
- Detalhamento contextual do aluno: cada etapa funciona como acordeão e revela a nota consolidada publicada, percentual, data e os pontos obtidos/máximos de atividade em sala, prova e interdisciplinar quando persistidos. Registro legado sem divisão permanece identificado apenas como consolidado; o total geral continua informativo. O total de faltas abre um diálogo com resumo e histórico, sem criar outra página nem perder a matéria selecionada. O diálogo fecha de modo previsível e devolve o foco ao card acionador.
- Mensalidades do aluno: a primeira leitura separa valor em aberto e quantidade resolvida; economia acumulada só aparece quando existe bolsa aplicada. O histórico usa um card por competência, em ordem decrescente, com valor e situação em destaque; vencimento e curso aparecem sempre, enquanto valor original, percentual e economia só aparecem na competência efetivamente beneficiada. A ausência de bolsa não é apresentada como `0%` nem como oportunidade perdida. Cores de situação sempre aparecem acompanhadas por texto.
- Professor e coordenador: a visão inicial redireciona para página dedicada; disciplinas usam acordeões para manter contexto em telas estreitas; nota e falta possuem campos e ações separados; coordenação não recebe ação de faltas nem componentes docentes.
- Módulos sem contrato ou persistência não aparecem na navegação autenticada. A página inicial apresenta somente áreas integradas e cobertas pelos testes; cenários técnicos `QA-*` permanecem restritos à preparação e validação do ambiente.
- Foco e navegação: skip link, `aria-current`, foco movido ao conteúdo após navegação interna, controles nomeados e foco visível centralizado no tema.

Esses valores são o contrato visual da primeira fatia aprovada, não um logo ou identidade institucional final. Mudança estrutural de direção ou nova dependência requer nova decisão; ajustes locais de contraste e acessibilidade podem ser corrigidos sem reabrir a direção.

## Padrões de página

| Padrão | Estrutura mínima |
| --- | --- |
| Login | Identificação, credencial, envio, erro uniforme, recuperação conforme política e acessibilidade de teclado |
| Listagem/consulta | Título, contexto/filtros, resultado, paginação quando necessária, ações autorizadas e estados completos |
| Cadastro/edição | Título, seções, campos rotulados, ajuda necessária, erros próximos ao campo, salvar/cancelar e prevenção de duplicidade |
| Grade acadêmica | Disciplina/período e data/avaliação visíveis, linhas por aluno, limites, revisão e confirmação; não usar tabela inacessível como única interação |
| Detalhe financeiro | Original, redução, final, vencimento, situação, benefício e histórico autorizado; ação crítica com resumo/confirmação |
| Diálogo | Título, consequência, ação principal específica, cancelar, foco inicial/retorno e fechamento previsível |

## Estados obrigatórios de interface

Toda página/ação relevante considera:

| Estado | Comportamento esperado |
| --- | --- |
| Loading | Indicar processamento sem apagar contexto; impedir reenvio incompatível |
| Empty | Explicar ausência de registros e oferecer ação autorizada quando aplicável |
| No results | Diferenciar filtro sem resultado de ausência total; permitir limpar filtros |
| Error | Mensagem segura e acionável; preservar entrada quando possível; correlação para suporte |
| Forbidden | Não expor dado/recurso; não oferecer ação que será sempre negada |
| Offline/indisponível | Informar falha de conexão; não declarar mutação concluída; orientar reconciliação |
| Success | Confirmar exatamente o que mudou; atualizar fonte de dados sem duplicar ação |
| Disabled | Explicar condição quando necessário; não usar apenas cor |
| Conflict/stale | Informar que os dados mudaram e exigir atualização antes de sobrescrever |
| Partial/pending | Distinguir nota parcial, pendência, zero e resultado final |

## Interação, formulários e tabelas

- A interface mostra somente ações plausíveis ao perfil, mas o backend continua autorizando cada requisição.
- Campos têm rótulo persistente, formato/exemplo útil e erro textual; placeholder não substitui rótulo.
- Validação imediata melhora a experiência, mas a validação canônica ocorre no servidor.
- Duplo clique/envio repetido não cria duplicidade; botão indica progresso e o servidor mantém proteção própria.
- Tabelas têm cabeçalhos semânticos, ordem/filtro identificáveis, paginação e alternativa responsiva legível.
- Em telas estreitas, tabelas com muitas colunas reorganizam cada linha em pares rótulo/valor; a ação essencial não depende de rolagem horizontal.
- Ações por linha mantêm contexto do recurso e confirmação para consequências financeiras/administrativas.
- Lote exige seleção explícita, resumo antes de confirmar e retorno de linhas inválidas sem gravação parcial.
- Mensagens usam vocabulário do domínio e evitam códigos internos; ID de correlação pode ser mostrado para suporte.

## Acessibilidade e responsividade

- Todos os fluxos principais operam por teclado com ordem lógica e foco visível.
- Diálogos contêm foco, anunciam título/erro e devolvem foco ao acionador.
- Texto/ícone acompanham cor; contraste é medido na implementação.
- Campos, tabelas e alertas usam semântica/nomes acessíveis; mudanças importantes são anunciadas.
- Zoom e tamanhos de tela não podem ocultar ação essencial ou forçar rolagem bidimensional desnecessária.
- Menu lateral é recolhível sem perder acesso, estado ou foco; conteúdo principal recebe foco adequado na navegação.
- `RNF-04` e a meta formal continuam sujeitos a aceite; não alegar conformidade sem percurso e ferramenta registrados.

## Catálogo e tokens

Antes de criar componente, consultar Material UI e o registro de componentes. Adaptador local só é criado quando padroniza comportamento repetido do produto. Cada componente compartilhado registra finalidade, props/entradas, eventos, estados, acessibilidade, exemplo e limites. Tokens finais serão centralizados no tema quando aprovados; valores ilustrativos do piloto não viram contrato silenciosamente.

O [PROJECT_REGISTRY](../00-QUICKSTART/PROJECT_REGISTRY.md) é o catálogo canônico dos componentes existentes. Shell, cabeçalho de página, seção de conteúdo e estado compartilhado já possuem reuso real. Filtros, tabela, diálogo de confirmação ou componentes de domínio só entram quando houver caso implementado e segundo uso compatível; não criar catálogo aspiracional.

Histórico: 2026-12-03 — v0.9 hierarquia visual das mensalidades do aluno; v0.8 detalhamento contextual de notas e faltas na matéria; v0.7 navegação orientada a tarefas e tabelas móveis empilhadas; 2026-12-02 — v0.6 navegação limitada a módulos integrados e testáveis; 2026-11-29 — v0.5 padrão anterior para esqueletos; v0.4 página dedicada de matérias, atalho e lista em coluna única; v0.3 visão inicial do aluno; v0.2 Campus Nítido, tokens, shell e catálogo real; 2026-11-25 — v0.1 padrões de página, estados, formulários, tabelas e acessibilidade.
