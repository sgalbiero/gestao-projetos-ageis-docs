# Piloto acadêmico funcional — decisões e propostas

> Identificador: DOC-020 | Versão: 0.3 | Status: DRAFT | Atualização: 2026-12-02

## Atualização aprovada para a R1

Prevalecem as [decisões aprovadas da R1](../09-GOVERNANCE/R1_APPROVED_DECISIONS.md): caminho A, visual, cadastros, lote atômico por aula, publicação em sete dias corridos, benefícios não cumulativos e Isento por bolsa. A distribuição vigente é **25 + 30 + 35 + 10 interdisciplinar**, com nota única de até 10 aplicada a todas as disciplinas do período, entre etapas 2 e 3. O usuário também informou quatro integrantes com atuação conjunta, sem cargos individuais fixos. As propostas e a pesquisa abaixo são o histórico da rodada anterior; não reabrem escolhas já aprovadas.

## Objetivo e evidência de decisão

Fonte primária de produto: resposta do usuário nesta conversa em 19/11/2026, iniciada por “O objetivo 1 seria um piloto funcional”. O usuário descreveu um protótipo acadêmico com funcionamento completo no recorte, quatro perfis, administração por tela, faltas individuais/em lote, publicação docente, pontuação e bolsas. Responsável pela confirmação: usuário solicitante nesta conversa; nome não informado. Esta confirmação define requisitos do piloto, sem constituir validação da instituição de ensino ou aprovação da stack.

Este documento complementa a [spec](spec.md). Regras explicitamente fornecidas estão identificadas abaixo; detalhamentos adicionais continuam propostas. A implementação não começou.

| Decisão | Estado / evidência | Alcance |
| --- | --- | --- |
| DEC-P01 — objetivo | APPROVED pelo usuário: “protótipo acadêmico” e “100% funcional” | Piloto integrado e demonstrável dentro do escopo acordado; não significa sistema de gestão universitária completo ou produto validado |
| DEC-P02 — perfis e contas | APPROVED pelo usuário: aluno, professor, financeiro, administrador; admins criam contas/perfis; tela para o piloto | Administração mínima por interface entra no recorte; não autoriza acesso irrestrito aos módulos |
| DEC-P03 — faltas | APPROVED pelo usuário: individual e em lote | Dois modos de lançamento; unidade, repetição, edição e consistência do lote ainda precisam de detalhamento |
| DEC-P04 — notas | APPROVED pelo usuário: 100 pontos por período, três etapas, mínimo de 60, publicação pelos professores em até uma semana da prova | Interpretação de trabalho: pontuação por disciplina/período, compatível com a spec; confirmar terminologia do período, regras de frequência, arredondamento e recuperação |
| DEC-P05 — divisão provisória | SUPERSEDED por R1-DEC05 | Pesquisa 30/30/40 preservada somente como histórico; vigente: 25/30/35 + 10 interdisciplinar compartilhada |
| DEC-P06 — financeiro demonstrativo | APPROVED pelo usuário: pagamento fictício, sem pagamento real, confirmação manual na tela do financeiro | Persistência, autorização e auditoria devem funcionar; nenhum banco/gateway é necessário para movimentar dinheiro |
| DEC-P07 — bolsas | APPROVED pelo usuário: admin atribui bolsa até 100% para o curso todo ou percentual por mensalidade | Benefício abrangente e benefício de uma competência; acumulação com outros descontos, vigência e efeito retroativo continuam pendentes |
| DEC-P08 — direção de custo | APPROVED como objetivo: maximizar produção pelo agente, reduzir custo e reutilizar código; Bootstrap não obrigatório | Não aprova biblioteca/arquitetura nem comprova economia ou autonomia sem revisão |

O estado DRAFT do documento reflete os detalhes ainda em discussão. Não invalida os requisitos explicitamente confirmados nesta tabela. Nenhuma ausência de resposta equivale à aprovação de uma proposta.

## Pesquisa sobre distribuição das notas

Consulta em 19/11/2026, somente referências institucionais para as regras citadas:

| Fonte | Evidência localizada | Uso neste piloto |
| --- | --- | --- |
| [FAPAM, Portaria 401/2024](https://www.fapam.edu.br/storage/app/media/uploaded-files/1104401-suspensao-da-avaliacao-global-ag-como-parte-da-avaliacao-da-aprendizagem-do-regulamento-do-sistema-de-avaliacao-da-faculdade-catolica-de-para-de-minas-fapam-e-da-outras-providencias.pdf) | Resultado indexado da portaria descreve substituição do modelo anterior por duas etapas de 30 e uma de 40 pontos | Corrobora a divisão como exemplo de instituição privada; o PDF não abriu diretamente nesta rodada, portanto o alcance é o texto indexado, sem comprovar vigência atual |
| [UNIFACS, PPC de Educação Física](https://estaticos.animaeducacao.com.br/medias/20251023093811/PPC_BACH_Educa%C3%A7%C3%A3o_F%C3%ADsica_UNIFACS_Universidade_Salvador_Pres.pdf) | p. 40–42: avaliações de 30, 30 e 40 pontos; aprovação por nota a partir de 70 nesse curso | Sustenta a divisão escolhida, mas não se importa seu corte de aprovação, modalidades de prova ou recuperação |
| [PUC Minas, Normas Acadêmicas — avaliação](https://www.pucminas.br/normasacademicas/site/Paginas/avaliacao.aspx) | Escala de 0–100, aproveitamento pela soma e mínimo de 60 na graduação, junto de frequência; distribuição estabelecida no plano de ensino | Mostra que limite e distribuição não precisam ser iguais entre instituições; não se importa a regra de frequência nem o prazo de divulgação |

Esta amostra documental não permite calcular uma média representativa das faculdades particulares. A escolha de 30/30/40 é um padrão de referência encontrado em fontes e adequado à estrutura de três etapas solicitada, não uma conclusão estatística.

### Modelo vigente de notas

| Etapa | Composição máxima | Máximo | Exemplo fictício |
| --- | --- | ---: | ---: |
| 1 | Atividade em sala 5 + prova 15 + interdisciplinar 5 | 25 | 15 |
| 2 | Atividade em sala 5 + prova 15 + interdisciplinar 10 | 30 | 18 |
| Prova F interdisciplinar, entre 2 e 3 | Nota única aplicada a todas as matérias | 10 | 6 |
| 3 | Atividade em sala 10 + prova 25 | 35 | 21 |
| Total | Soma das quatro linhas | 100 | 60 |

O contrato vigente persiste uma nota consolidada para cada linha da tabela. A composição interna
define os limites e pode ser apresentada na interface, mas não autoriza inventar notas obtidas por
atividade ou prova sem modelagem e contrato adicionais.

O resultado por nota é a soma das três etapas e da nota interdisciplinar compartilhada; não se divide o total por três e não se calcula uma média entre disciplinas para aprovar cada matéria. O exemplo atinge o mínimo acadêmico informado pelo usuário. A aprovação final completa depende também da regra de frequência e de eventuais recuperações, ainda não definidas. Enquanto existirem avaliações pendentes, o sistema deve distinguir resultado parcial de resultado final; não converter pendência em zero nem declarar reprovação definitiva antecipadamente.

Proposta de detalhamento para reduzir complexidade: uma avaliação representativa por etapa na primeira demonstração, com prova/data e nota individual por aluno; ampliar para várias atividades em cada etapa se necessário. A quantidade de avaliações por etapa e quem cadastra cada avaliação precisam de confirmação. Se houver várias, o limite se aplica ao conjunto da etapa, e não a cada avaliação isoladamente.

Publicação: o professor é o ator autorizado informado. O prazo de uma semana vem do usuário, não das fontes pesquisadas. Proposta: sete dias corridos após a data da prova, com indicação visual de atraso; rascunho e publicação explícita separados. Não aplicar bloqueio de lançamento tardio nem publicação automática sem decisão. Confirmar dias corridos/úteis, horário/fuso, se publicação pode ser parcial e como corrigir após publicar. O sistema precisa registrar quando foi publicada, não apenas quando a nota foi editada.

## Visual e base de implementação — propostas

**Direção visual recomendada:** portal acadêmico institucional, tema claro inicial, navegação lateral no desktop e recolhível no celular, conteúdo legível e tabelas adequadas a lançamento. Uma identidade simples reduz decisões por tela e permite aproveitar a aparência nativa da biblioteca. Não é necessário copiar integralmente um estilo do catálogo DESIGN.md.

| Elemento | Proposta inicial para revisão |
| --- | --- |
| Marca | Nome e logo ainda pendentes; não inventar nome institucional |
| Cores | Primária azul #1D4ED8; fundo #F8FAFC; superfícies #FFFFFF; texto #0F172A |
| Situações | Sucesso #166534; atenção #92400E; erro #B91C1C, sempre acompanhados de texto/ícone pertinente |
| Fonte | Pilha de fontes do sistema, corpo de 16px, sem dependência de download de fonte para a demonstração |
| Ritmo | Espaçamentos de 4/8/12/16/24/32px e raio de 8px como referência, mapeados ao tema da biblioteca |
| Navegação | Menu por perfil e ações conforme permissão; identificação visível do usuário e saída da sessão |
| Consulta | Filtros por período/disciplina ou competência, tabela/lista, detalhe quando necessário e estados consistentes |
| Qualidade | Teclado, foco visível, rótulos e mensagens; validar contraste e responsividade na implementação, sem alegar conformidade já verificada |

### Alternativas e recomendação de custo

| Alternativa | Reuso documentado | Consequência / posição proposta |
| --- | --- | --- |
| React + Material UI e recursos Community | [Material UI](https://mui.com/material-ui/getting-started/) oferece componentes React e temas; [MUI X](https://mui.com/x/introduction/licensing/) distingue Community de recursos comerciais | Recomendação inicial para este repositório: preserva a direção React/Node proposta e limita código visual próprio. Não resolve sozinho autenticação, regras, cadastros ou auditoria. Evitar dependências Pro/Premium sem necessidade e autorização |
| React + React-Bootstrap | [React-Bootstrap](https://react-bootstrap.github.io/docs/getting-started/introduction/) fornece elementos React com estilos Bootstrap | Alternativa viável, especialmente se houver familiaridade; as composições de telas continuam sendo trabalho do produto |
| React + shadcn/ui | [shadcn/ui](https://ui.shadcn.com/docs) distribui código para adaptar localmente | Vantagem para controle do código e identidade personalizada; aumenta a responsabilidade por mudanças e atualizações. Não há medição de que consuma menos créditos aqui |
| Laravel + Filament, como aplicação integrada | [Filament](https://filamentphp.com/docs/5.x/introduction/overview) fornece painéis, formulários, tabelas e ações configuráveis; [Laravel](https://laravel.com/docs/authorization) oferece autorização por recurso | Candidato forte para reduzir código próprio de cadastros. Troca a proposta React/Express por PHP/Laravel, exige decisão arquitetural e preparação do ambiente. Operações de lote, política acadêmica e bolsas ainda precisam de implementação/testes |

A inferência de economia vem de menos código personalizado e menos integrações para manter, não de benchmark de custo. O núcleo do [Filament tem licença MIT](https://github.com/filamentphp/filament/blob/5.x/LICENSE.md); extensões pagas não são necessárias por inferência. A [documentação de desenvolvimento com IA](https://filamentphp.com/docs/5.x/introduction/ai) descreve orientação para agentes via Laravel Boost e identifica Blueprint como extensão premium. Não se propõe comprar Blueprint nem instalar ferramentas nesta rodada.

Evidência local: `Get-Command` encontrou node/npm no PATH; não encontrou php, composer, psql ou docker. Isso não comprova instalação ausente em todos os locais nem serviço de banco inexistente. Favorece começar a avaliação pela rota JavaScript, sem comprovar ambiente pronto. Nenhuma versão compatível foi homologada.

**ADR-004 — APPROVED pelo usuário em R1-DEC01:** usar biblioteca UI pronta e tema pequeno, com preferência inicial React + Material UI Community mantendo backend/dados ainda propostos no plan; alternativa Laravel + Filament se o grupo priorizar cadastros declarativos e aceitar mudança de stack. Contexto: piloto com quatro perfis e necessidade de diminuir código repetido. Consequências: MUI preserva a direção original, mas exige composição dos fluxos; Filament pode reduzir infraestrutura de telas, mas adiciona setup/revisão da arquitetura. Elaborado pelo agente em 19/11/2026; aprovador previsto: usuário/grupo; caminho A aprovado pelo usuário solicitante em 19/11/2026; evidência no registro de decisões. Nome nominal do solicitante não informado. Alternativas B/C não selecionadas; versões e contratos ainda a detalhar. Não altera ADR-001–003 nem seleciona o banco.

### Como reduzir custo sem depender de uma promessa de autonomia

- Reutilizar componentes reais e exemplos locais; não gerar botões, tabelas e formulários básicos do zero em cada tarefa.
- Começar com tema claro e uma base UI. Galeria simples basta; pacote publicado e registry próprio não são necessários agora.
- Concentrar a implantação do piloto conforme arquitetura a aprovar; avaliar demonstração local com persistência real antes de contratar hospedagem. Uso de máquina existente não elimina custos de equipamento, energia ou tempo.
- Usar dados fictícios preparados e roteiro de demonstração repetível. Pagamento manual demonstrativo não precisa de serviço financeiro externo.
- Automatizar build/testes determinísticos e reutilizar fixtures. Revisão por outro modelo deve seguir o risco/contrato aprovado; não acrescentar chamadas por cada pequeno ajuste visual.
- Manter o custo do produto separado da atividade acadêmica de harness/três modelos. Uma eventual mudança de dependência de T03.1 precisa ser revisada; a obrigação acadêmica não foi removida.

O agente pode produzir o código e executar verificações após decisões suficientemente delimitadas. Isso não garante que implementará tudo corretamente sem ciclos de correção; decisões protegidas e liberação continuam humanas conforme governança. Os custos/hora do planejamento são simulação acadêmica, não fatura a pagar pelo usuário. Substituir trabalho manual por geração de código não permite simplesmente zerar as horas didáticas de revisão, testes e responsabilidades.

## Fluxos por perfil e telas do piloto

| Perfil | Fluxos confirmados | Composição de tela proposta |
| --- | --- | --- |
| Aluno | Consultar somente suas faltas, notas e mensalidades, conforme regras existentes | Entrada + navegação; três consultas com filtros; detalhe de cobrança e benefícios aplicados |
| Professor | Lançar/corrigir faltas individualmente/em lote em vínculos autorizados; publicar notas | Disciplinas/alunos autorizados; lançamento individual e grade de lote; avaliações/notas com publicar e prazo |
| Financeiro | Operar cobranças e descontos autorizados, confirmar recebimento fictício manualmente | Lista/detalhe de mensalidades, criação/ajuste e confirmação com auditoria |
| Administrador | Criar contas/perfis pela tela e atribuir bolsas até 100% ao curso ou por mensalidade | Usuários/perfis e benefícios; cadastros de apoio e vínculos na medida necessária ao piloto, a confirmar |

Não são quatro aplicativos independentes: são quatro experiências de acesso sobre dados/regras compartilhados, com interface e servidor aplicando as permissões correspondentes. Proposta inicial: telas reutilizam estrutura, campo com erro, filtros, tabela, diálogo, estados da consulta e apresentação de situação. Grades de notas/faltas e cálculo de benefício são específicos do domínio.

O admin não recebe automaticamente permissão de confirmar pagamentos ou alterar notas. A concessão de bolsa é uma operação administrativa específica autorizada pelo usuário; não se confunde com manutenção direta de cobranças. Primeiro admin e criação de dados acadêmicos iniciais exigem procedimento de bootstrap definido, sem cadastro público implícito.

### Faltas em lote

Registrar em lote não muda o princípio de persistir lançamentos por aluno/data/disciplina. Proposta: selecionar disciplina/período/data, marcar apenas alunos selecionados, revisar e confirmar; ausência de seleção não deve registrar falta nem presença implicitamente. Definir se uma linha inválida rejeita o lote inteiro ou se o usuário corrige linhas antes de confirmar; não aceitar sucesso parcial silencioso. Repetição, duplicidade, concorrência e correção precisam do mesmo resultado previsível do modo individual. CSV/importação não foi solicitado e não entra automaticamente.

### Bolsas e mensalidades fictícias

IMP-DEC17 resolveu o recorte financeiro do piloto: administrador concede bolsa por curso com vigência ou por mensalidade aberta; prevalece o maior percentual elegível, 100% produz `Isento por bolsa` e snapshots existentes não são recalculados. Revogação por curso afeta somente cobranças futuras. O financeiro cria cobrança manual, cancela com justificativa e confirma pagamento fictício uma única vez; pagamento e cancelamento são terminais e não há estorno nesta fatia. Vencimento usa a data civil de São Paulo. Aluno consulta somente as próprias cobranças.

Essas operações usam versão observada, idempotência, autorização por papel/vínculo, auditoria e transação. Ampliações como estorno, recálculo retroativo, combinação adicional de benefícios ou integração de pagamento continuam fora do piloto e exigem nova decisão protegida.

## Critérios de demonstração e estado

Os cenários abaixo preservam os critérios de demonstração aprovados. A execução atual é parcial ou integral conforme a matriz em [validação](../07-QUALITY/VALIDATION.md); inspeção final, revisão independente e gates de release continuam separados. IDs AC-P não alteram a contagem dos casos TEST existentes.

| ID / rastreabilidade | Demonstração esperada |
| --- | --- |
| AC-P01 / DEC-P02, T04, RNF-01 | Admin cria usuário/perfil pela tela; nova conta acessa somente os fluxos autorizados; aluno não cria conta/perfil por requisição direta; procedimento do primeiro admin documentado |
| AC-P02 / DEC-P03, R01, T05 | Professor autorizado lança individualmente para A e em lote para A/B; alunos consultam totais corretos; lote não afeta aluno não selecionado e correção mantém histórico; erro/repetição seguem política aprovada |
| AC-P03 / DEC-P04/05, R02, T06-N | Notas 15/25 + 18/30 + 21/35 + 6/10 resultam em 60/100; 26/25, 36/35 e 11/10 são rejeitados; nota interdisciplinar única reflete-se nas disciplinas do período; pendência difere de zero; não há mistura entre disciplinas/períodos |
| AC-P04 / DEC-P04, R02, T06-N | Professor publica nota e aluno passa a vê-la conforme política aprovada; instante de publicação fica registrado; cenário no prazo e cenário atrasado demonstram o comportamento escolhido |
| AC-P05 / DEC-P06, R03, T06-F | Financeiro confirma mensalidade fictícia de R$ 500; aluno vê Pago após nova consulta e após reiniciar a aplicação; repetição não duplica o recebimento e aluno não confirma pagamento |
| AC-P06 / DEC-P07, R03, T06-F | Admin concede 50% ao vínculo do curso e 100% em uma competência de exemplo separada; valores finais corretos, demais competências preservadas e histórico auditado; aplicação depende da política de acumulação/vigência aprovada |
| AC-P07 / DEC-P01, RNF-01/02 | Percurso com quatro contas fictícias demonstra isolamento, persistência, validações e negativas de acesso; somente os dados financeiros são fictícios, não a execução das permissões |

“100% funcional” deve ser verificado contra escopo e critérios acordados, sem atalhos como menu de troca de papel em lugar de login, estados fixos em tela ou dados que desaparecem ao recarregar. O percurso integrado de referência continua sendo: admin cadastra contas/vínculos → professor lança faltas/notas → aluno consulta → admin concede bolsa → financeiro confirma parcela devida → aluno consulta novamente. A execução técnica distribuída desses passos não substitui o percurso final, a revisão independente e o aceite nominal sobre a mesma versão.

## Pendências para a próxima rodada

O recorte técnico/visual, acesso, cadastros mínimos, lote, notas/publicação e financeiro fictício foram decididos e implementados nos limites das decisões aprovadas. Permanecem: inspeção autenticada da composição final de notas/professores, revisão técnica/segurança independente, matriz nominal de SEC/ABUSE, carga e acessibilidade formais, backup/restore, harness/modelos, CI/deploy, operação externa e aprovador de release. Quantidade de instituições/unidades, tamanho do piloto externo, recuperação, frequência/reprovação e política pós-piloto continuam fora do recorte ou sem confirmação institucional.

Impacto em [tarefas](../09-GOVERNANCE/tasks.md) e [custos](../08-OPERATIONS/COSTS.md): a baseline de 148 h continua disponível como cenário anterior; não prova cobertura de telas administrativas, lote, publicação e bolsas agora esclarecidos. Não houve reestimativa nem aprovação de novo orçamento. O [diagnóstico anterior](../00-QUICKSTART/IMPLEMENTATION_READINESS.md) permanece histórico; este documento resolve parte de suas perguntas sem encerrar todas as lacunas.

Histórico: 2026-12-02 — v0.3 critérios e pendências reconciliados com IMP-DEC17/22 e com a matriz de validação; 2026-11-19 — v0.2 registro atualizado de aprovações; requisitos confirmados pelo usuário, referência provisória 30/30/40 pesquisada, proposta visual e comparação técnica, jornadas e aceites para lapidação do piloto.
