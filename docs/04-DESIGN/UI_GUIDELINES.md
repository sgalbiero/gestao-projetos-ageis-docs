# Diretrizes de interface e experiência

> Identificador: DOC-031 | Versão: 0.1 | Status: DRAFT | Atualização: 2026-11-25

## Base aprovada e pendências

R1-DEC02 aprovou visual institucional claro, azul/cinza suave/branco, fonte do sistema, menu lateral recolhível e componentes/estados compartilhados. Material UI Community foi aprovado em R1-DEC01. Nome, logo, tokens finais, breakpoints e meta formal de acessibilidade permanecem pendentes em Q10.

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

O [PROJECT_REGISTRY](../00-QUICKSTART/PROJECT_REGISTRY.md) inicia sem componentes de código. Após a primeira implementação validada, cadastrar layout, cabeçalho de página, filtros, tabela/lista, estado de consulta, campo com erro, diálogo de confirmação e componentes de domínio comprovadamente reutilizados.

Histórico: 2026-11-25 — padrões de página, estados, formulários, tabelas, acessibilidade e catálogo consolidados a partir da direção visual aprovada.
