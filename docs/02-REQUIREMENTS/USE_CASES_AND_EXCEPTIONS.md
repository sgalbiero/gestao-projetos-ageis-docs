# Casos de uso e catálogo de exceções do piloto

> Identificador: DOC-026 | Versão: 0.1 | Status: DRAFT | Atualização: 2026-11-25

## Objetivo e estado

Este catálogo consolida os comportamentos aprovados na [spec](spec.md) e no [piloto](PILOT_DEFINITION.md). Ele não aprova contratos de API, autenticação, retenção ou regras institucionais ainda abertas. Os fluxos marcados como proposta só podem orientar implementação após a decisão protegida correspondente.

**Fatos aprovados:** quatro perfis e um perfil por conta; uma instituição fictícia; admin cria contas e vínculos; faltas individuais e em lote atômico por aula; notas 25/30/35 + 10 interdisciplinar compartilhada; publicação docente em sete dias corridos; benefício não cumulativo; confirmação financeira fictícia e auditada.

**Evidência observada:** não há aplicação, banco, sessão, API ou teste de produto executável. Todos os casos abaixo estão `NOT_RUN`.

## Atores e fronteiras

| Ator | Capacidades confirmadas | Restrições obrigatórias |
| --- | --- | --- |
| Aluno | Consultar as próprias faltas, notas e mensalidades | Não consulta outro aluno nem altera registros acadêmicos, financeiros, contas ou benefícios |
| Professor | Manter faltas e avaliações/notas somente nos vínculos autorizados | Não opera cobrança, benefício ou conta; desabilitado ou sem vínculo não lê nem escreve o recurso |
| Financeiro | Manter cobranças/descontos autorizados e confirmar pagamento fictício | Não altera nota, falta, perfil ou bolsa; desabilitado não opera |
| Administrador | Criar contas/perfis, manter cadastros/vínculos mínimos e conceder benefícios | Não recebe poderes acadêmicos ou financeiros por inferência |
| Sistema | Validar, autorizar no servidor, persistir e auditar de forma consistente | Navegador não decide identidade, vínculo ou permissão; falha não pode produzir sucesso parcial oculto |

## Casos de uso

| ID | Ator e objetivo | Pré-condições | Fluxo de sucesso observável | Exceções e negativas obrigatórias | Rastreabilidade |
| --- | --- | --- | --- | --- | --- |
| UC-01 | Pessoa entra e encerra uma sessão | Conta ativa e credencial válida; contrato de sessão aprovado | Identidade e único perfil resolvidos pelo servidor; saída invalida a sessão | Credencial inválida, conta desabilitada, sessão ausente/expirada, repetição e tentativa automatizada não revelam existência da conta; política depende de Q05 | RF-ADM01, RNF-01, TEST-013 |
| UC-02 | Admin cria conta, perfil e vínculo mínimo | Admin autenticado; dados de apoio válidos | Conta com um perfil é criada, ação auditada e novo usuário acessa apenas seus fluxos | E-mail/identificador duplicado, perfil inválido, referência inexistente, segundo perfil, admin sem permissão e falha de auditoria não deixam criação parcial | R1-DEC03, AC-P01, Q05/Q13 |
| UC-03 | Operador autorizado prepara dados acadêmicos mínimos | Cadastros e responsabilidade aprovados | Período, curso, disciplina, aluno, professor e vínculos necessários ficam consistentes | Referência duplicada/inativa, vínculo conflitante, período encerrado e operação sem permissão são rejeitados; campos/carga inicial dependem de Q13 | R1-DEC03, Q13, T01/T02 |
| UC-04 | Professor registra ou corrige falta individual | Sessão ativa; vínculo com disciplina/período/aluno | Lançamento por aula persiste; correção altera total e preserva antes/depois, autor e instante | Data/quantidade inválida, duplicidade, professor sem vínculo, aluno fora do vínculo, registro concorrente e falha de auditoria não alteram estado; política de duplicidade/correção depende de Q02 | R01, AC01, TEST-001/005/009 |
| UC-05 | Professor registra faltas em lote | Mesmo vínculo de UC-04; seleção explícita | Todos os lançamentos válidos são gravados individualmente numa única operação; alunos não selecionados não mudam | Seleção vazia não implica presença/falta; uma linha inválida, duplicidade ou conflito rejeita todo o lote; repetição deve ter resultado previsível conforme contrato de Q02 | R01.8, R1-DEC04, AC-P02 |
| UC-06 | Professor cria avaliação, lança/revisa e publica notas | Vínculo docente; etapa e período válidos | Nota respeita máximo da etapa; rascunho difere de publicado; publicação registra instante e aluno passa a vê-la | 26/25, 31/30, 36/35 e publicação sem permissão são rejeitadas; pendência não vira zero; atraso é sinalizado e auditado, não bloqueado; precisão, correção pós-publicação e parcialidade dependem de Q03 | R02, R1-DEC05/06, AC-P03/04, TEST-002/010 |
| UC-07 | Responsável publica nota interdisciplinar compartilhada | Responsável e período autorizados, ainda a definir em Q03 | Uma única nota de 0 a 10 participa uma vez do total de cada disciplina vinculada | 11/10, período incorreto, cópias independentes, dupla soma e alteração sem versão são rejeitados; ausência mantém resultado parcial | R02.9, R1-DEC05, AC-P03, Q03 |
| UC-08 | Aluno consulta situação acadêmica própria | Sessão de aluno e vínculo existente | Faltas por disciplina/período, notas publicadas, pendências e total parcial/final autorizado são exibidos | Troca de ID não expõe outro aluno; lista vazia é estado válido; vínculos encerrados seguem política ainda pendente; não declarar reprovação final sem frequência/recuperação definidas | R01/R02, RNF-01, TEST-001/002/004 |
| UC-09 | Admin concede benefício | Admin autorizado; aluno/curso ou mensalidade válidos | Percentual de 0 a 100, alcance, concedente e histórico persistem; maior redução elegível é aplicada | Percentual fora da faixa, referência inválida, acumulação, redução de benefício por inferência e recálculo silencioso de parcela paga são rejeitados; vigência/reaplicação/reversão dependem de Q04 | R03.11, R1-DEC07, AC-P06 |
| UC-10 | Financeiro cria/ajusta cobrança ou desconto | Financeiro ativo; aluno e competência válidos | Valor original, redução aplicada, valor final e estado ficam consistentes e auditados | Valor negativo, precisão inválida, alteração comum de paga/isenta, referência duplicada, concorrência e usuário sem permissão não alteram estado; transições dependem de Q04 | R03, AC03, TEST-011/012 |
| UC-11 | Financeiro confirma pagamento fictício | Cobrança devida e versão atual; contrato de repetição aprovado | Uma confirmação produz `Pago`, auditoria e persistência após reinício | Repetição não duplica efeito; timeout exige reconciliação antes de repetir; aluno/admin não confirmam; cobrança isenta não vira paga; estorno/cancelamento dependem de Q04 | R03.10, AC-P05, TEST-003/012 |
| UC-12 | Aluno consulta mensalidades próprias | Sessão de aluno | Exibe original, redução, final, vencimento e situação; 100% aparece `Isento por bolsa`, não `Pago` | Troca de ID não expõe terceiro; dados ausentes não são zero; valores e histórico não podem ser alterados pelo cliente | R03, R1-DEC07, TEST-004/011 |

## Exceções transversais

| Código | Condição | Resultado exigido | Evidência mínima planejada |
| --- | --- | --- | --- |
| EX-01 | Sem sessão, sessão expirada ou conta desabilitada | Nenhum dado protegido e nenhuma mutação; resposta uniforme conforme contrato | TEST-005/011/013 |
| EX-02 | Papel correto, mas recurso fora do vínculo | Negar no servidor sem revelar dados do recurso; 403 ou 404 depende de decisão | TEST-004/005 e caso de enumeração |
| EX-03 | Entrada inválida ou referência inexistente | Nenhuma gravação parcial; erro de campo seguro e acionável | AC01/02/03 e AC-P02/03/06 |
| EX-04 | Versão concorrente | Não sobrescrever silenciosamente; informar conflito e exigir atualização | TEST-013 |
| EX-05 | Requisição repetida ou resposta perdida | Operação idempotente quando aplicável ou reconciliação antes de nova tentativa | UC-05/11, TEST-012 |
| EX-06 | Auditoria ou transação falha | Mudança de negócio e auditoria ficam ambas sem efeito | TEST-009/012 |
| EX-07 | Dependência indisponível ou erro inesperado | Sem detalhes internos; ID de correlação sanitizado; estado anterior preservado | Cenário de falha a acrescentar na execução |
| EX-08 | Lista vazia, pendência ou valor zero | Estados semanticamente distintos e acessíveis; nenhum é tratado como erro implícito | TEST-001/002 e UC-12 |
| EX-09 | Lote contém uma linha inválida | Rejeitar todo o lote e indicar linhas a corrigir, sem sucesso parcial | R1-DEC04, AC-P02 |
| EX-10 | Operação destrutiva ou política ausente | Não oferecer exclusão física; bloquear e encaminhar para decisão de retenção/correção | Q05 e baseline de segurança |

## Cobertura e lacunas

Os casos cobrem os quatro perfis e os três módulos, incluindo sucesso, autorização negativa, validação, concorrência, repetição, atomicidade e falha de auditoria. Ainda bloqueiam implementação completa: Q02 (duplicidade/correção de faltas), Q03 (responsável e correção da interdisciplinar), Q04 (vigência e transições financeiras), Q05/Q06 (sessão, API e dados), Q10/Q11/Q13 (detalhe visual, campos e carga inicial). A [baseline de segurança](../07-QUALITY/SECURITY_BASELINE.md) complementa os abusos e os gates.

Histórico: 2026-11-25 — catálogo inicial consolidado a partir dos requisitos, decisões e casos planejados; nenhuma execução de produto declarada.
