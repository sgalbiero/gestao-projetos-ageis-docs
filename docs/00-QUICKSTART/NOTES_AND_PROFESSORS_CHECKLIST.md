# Checklist — visão geral de notas e professores

> Identificador: DOC-042 | Versão: 0.5 | Status: APPROVED | Atualização: 2026-12-03

Revisada e aprovada pelo usuário em 03/12/2026. A aprovação encerra a revisão final desta checklist, sem constituir revisão técnica independente do implementador ou autorização de release.

## Escopo confirmado

- [x] Registrar a composição máxima da Etapa 1: atividade em sala 5, prova 15 e interdisciplinar 5, total 25.
- [x] Registrar a composição máxima da Etapa 2: atividade em sala 5, prova 15 e interdisciplinar 10, total 30.
- [x] Tratar a Prova F como a nota interdisciplinar única de 10 pontos, aplicada a todas as matérias e posicionada entre as etapas 2 e 3.
- [x] Registrar a composição máxima da Etapa 3: atividade em sala 10 e prova 25, total 35.
- [x] Preservar o contrato acadêmico atual de quatro componentes: Etapa 1, Etapa 2, Interdisciplinar/Prova F e Etapa 3.
- [x] Não inventar notas individuais de atividade, prova ou interdisciplinar interna quando o contrato fornece apenas o total consolidado da etapa.

## Interface do aluno

- [x] Exibir total geral publicado sobre 100 pontos.
- [x] Exibir totalizador e estado de publicação de cada etapa na ordem Etapa 1, Etapa 2, Prova F e Etapa 3.
- [x] Exibir a composição máxima de cada etapa sem apresentá-la como nota individual obtida.
- [x] Destacar que a Prova F é única e vale para todas as matérias.
- [x] Preservar a distinção entre nota zero e nota pendente.
- [x] Manter acesso aos detalhamentos de notas e faltas a partir dos totalizadores.
- [x] Garantir leitura responsiva e sem dependência exclusiva de cor.

## Professores demonstrativos

- [x] Associar Matemática Discreta a Anderson.
- [x] Associar Economia a Hilton.
- [x] Associar Gestão de Projetos a Igor.
- [x] Associar Programação Orientada a Objetos II a Felipe de Paula.
- [x] Manter Felipe de Paula como coordenador de Engenharia de Software.
- [x] Associar Redes de Computadores a Jhones.
- [x] Associar Interação Humano-Computador a Saulo.
- [x] Desativar vínculos docentes anteriores incompatíveis sem excluir contas ou histórico.
- [x] Verificar idempotência do seed e ausência de contas docentes duplicadas.

## Testes e evidências

- [x] Atualizar a regressão web para total geral, ordem, Prova F, composição e pendência distinta de zero.
- [x] Atualizar a validação demonstrativa para conferir professor por disciplina e visão própria de cada docente.
- [x] Executar testes web focados.
- [x] Executar validação de tipos.
- [x] Executar lint e verificação de formatação.
- [x] Executar build.
- [x] Executar checagem documental e `git diff --check`.
- [x] Executar seed e validação PostgreSQL demonstrativa, se o ambiente local estiver configurado.

## Documentação e revisão

- [x] Registrar que a decisão atual substitui somente a centralização anterior de todas as ofertas em Felipe.
- [x] Atualizar estado e registro do projeto com resultados realmente observados.
- [x] Revisar o diff final para confirmar ausência de migration, novo endpoint ou ampliação de permissão.
- [x] Submeter a checklist em `IN_REVIEW` e registrar a aprovação final do usuário.

## Limpeza dos módulos demonstrativos

- [x] Remover Avisos do aluno, que não possui contrato ou persistência.
- [x] Remover Curso e turmas e Acompanhamento de notas da coordenação, preservando a Prova F real.
- [x] Remover Acompanhamento administrativo, preservando contas, estrutura acadêmica e bolsas reais.
- [x] Remover Acompanhamento financeiro, preservando mensalidades persistidas.
- [x] Remover indicadores, atividades e matérias fixas da página inicial por perfil.
- [x] Remover o componente e o catálogo genéricos de páginas demonstrativas sem consumidores restantes.
- [x] Preservar as seis matérias acadêmicas e somente os cenários técnicos necessários aos testes.
- [x] Atualizar regressões, documentação e gates após a remoção.

## Remoção da disciplina sintética de resultado final

- [x] Remover a disciplina artificial `QA-FINAL / Cenário sintético — Resultado final` do fixture.
- [x] Remover o curso `QA-VISUAL`, sua turma, oferta, matrícula, horários, notas e vínculos isolados.
- [x] Remover cobranças, confirmações e bolsas ligadas exclusivamente à matrícula sintética, bloqueando referências financeiras externas inesperadas.
- [x] Reaproveitar Gestão de Projetos no curso técnico `QA-CENARIOS` para testar resultado final.
- [x] Aplicar o fixture no PostgreSQL local e confirmar a ausência de `QA-FINAL` e `QA-VISUAL`.
- [x] Executar novamente os gates técnicos e documentais afetados.

## Limites explícitos

- O detalhamento de notas obtidas por atividade, prova e interdisciplinar interna à etapa não será persistido nesta mudança. Isso exigiria nova modelagem, contrato público e aprovação específica.
- Os dados de professores são demonstrativos e locais. Nenhuma credencial é registrada neste documento.
- A checklist registra execução técnica; o aceite visual e funcional final pertence ao usuário.
- A exclusão física de `QA-VISUAL` no PostgreSQL foi autorizada pelo usuário e aplicada com suas dependências sintéticas; a reaplicação sem a chave destrutiva confirmou idempotência e não recriou `QA-FINAL` ou `QA-VISUAL`.

## Inspeção autenticada final desta revisão

| Resolução | Perfil e percurso | Esperado | Observado | Resultado |
| --- | --- | --- | --- | --- |
| 1440×900 | Aluno fictício de QA → Notas e resultados → Gestão de Projetos | Total final, ordem Etapa 1/Etapa 2/Prova F/Etapa 3 e composição máxima sem subnotas inventadas | `82/100`; cartões em ordem; composições 5+15+5, 5+15+10, 10 e 10+25; Prova F descrita como nota única do período | `PASS` visual |
| 1440×900 | Aluno fictício de QA → IHC → notas | Nota zero publicada distinta de pendências | Etapa 1 exibiu `0/25` como publicada; Etapas 2 e 3 exibiram `—` e `Pendente`; Prova F exibiu `8/10` publicada | `PASS` visual |
| 390×844 | Aluno fictício de QA → IHC → notas | Leitura responsiva, mesma semântica e ausência de rolagem horizontal | Conteúdo permaneceu em uma coluna; largura rolável e largura cliente foram ambas 375 px; zero, pendências e Prova F permaneceram identificáveis | `PASS` visual |
| 1440×900 e 390×844 | Professor fictício de QA → Lançamento de notas → Matemática Discreta | Turmas vinculadas, formulários de nota/falta separados e limites legíveis | Duas ofertas sintéticas e um aluno de QA foram exibidos; nota usou limite 25 e falta usou limite 2; ação de falta permaneceu desabilitada sem data/valor; sem rolagem horizontal no mobile | `PASS` visual nos dados do fixture |
| 1440×900 e 390×844 | Coordenador fictício de QA → Prova F interdisciplinar | Um único formulário por turma, limite 10 e disciplinas apenas como contexto | Um formulário da Prova F apareceu antes dos seis accordions, com nota `8`, limite `0 a 10` e texto de lançamento único compartilhado; nenhuma publicação foi acionada; sem rolagem horizontal no mobile | `PASS` visual |
| 390×844 | Login e drawer móvel por teclado | Link de salto, Escape e retorno de foco | `Shift+Tab` alcançou “Ir para o conteúdo”; `Enter` moveu o foco ao conteúdo principal; o drawer fechou com `Escape` e o foco retornou a “Abrir navegação” | `PASS` de percurso por teclado; não é auditoria formal de acessibilidade |
| 1440×900 | Aluno fictício de QA → Gestão de Projetos, com API temporariamente indisponível | Erro textual, ação de repetição e recuperação | A tela exibiu “Não foi possível carregar notas e faltas” e “Tentar novamente”; após reiniciar a API, a repetição restaurou o resultado final `82/100` | `PASS` visual |
| 1440×900 | Aluno fictício de QA → Gestão de Projetos → faltas | Estado vazio sem converter ausência em erro | Total de faltas `0` e estado “Nenhuma falta registrada” foram exibidos | `PASS` visual |

### Limites da inspeção

- A troca Professor → Coordenador na identidade principal de Felipe ficou `NOT_RUN` no navegador: a credencial preexistente dessa conta é deliberadamente preservada pelo seed e não foi redefinida para contornar a limitação. A troca continua coberta por regressão web e pelo fluxo acadêmico PostgreSQL já registrado.
- A associação nominal Anderson/Matemática, Hilton/Economia, Saulo/IHC, Felipe/POO II, Igor/Gestão de Projetos e Jhones/Redes foi confirmada pelo seed, pelo validador PostgreSQL e pelos testes, mas não foi repetida nominalmente no navegador porque as contas principais preservam credenciais preexistentes. O fixture visual usa identidades sintéticas próprias e não substitui essa evidência.
- Nenhuma nota, falta ou Prova F foi gravada durante a inspeção. A API foi interrompida e reiniciada somente para exercitar erro e recuperação; o banco não foi modificado por esse percurso.

Histórico: 2026-12-03 — v0.5 registra a aprovação final do usuário, sem alegar revisão independente ou release; 2026-12-02 — v0.4 registra a inspeção autenticada final e seus limites; v0.3 registra a limpeza autorizada no PostgreSQL e sua reaplicação idempotente; v0.2 adiciona a retirada do cenário acadêmico artificial `QA-FINAL`; v0.1 checklist criada para implementação, validação e revisão do refinamento de notas e da distribuição docente.
