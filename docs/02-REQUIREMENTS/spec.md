# Especificação da plataforma

> Identificador: DOC-007 | Versão: 0.5 | Status: DRAFT | Atualização: 2026-12-02

## Origem e limites

Fonte: [Parte 1](../01-SOURCES/SOURCE_CATALOG.md#src-01), seções 1–2; aprofundamento pedido na [Parte 2](../01-SOURCES/SOURCE_CATALOG.md#src-02), p. 6. Regras R01.1–R03.9 abaixo são transcritas em síntese, com IDs preservados. Critérios adicionais e metas RNF são propostas de refinamento, sem aprovação institucional. Consulte [questões](../09-GOVERNANCE/OPEN_QUESTIONS.md).

Em 19/11/2026, o usuário confirmou o piloto acadêmico funcional e refinou requisitos em [definição do piloto](PILOT_DEFINITION.md), DEC-P01–08. O usuário aprovou posteriormente o caminho A, visual, cadastros, faltas, financeiro e abordagem de IA, conforme [decisões aprovadas da R1](../09-GOVERNANCE/R1_APPROVED_DECISIONS.md). A spec continua DRAFT nos contratos e detalhes pendentes. A referência pesquisada 30/30/40 foi substituída por regra direta do usuário: 25/30/35 + 10 de interdisciplinar compartilhada entre disciplinas do período.

O recorte tem três funcionalidades e recursos compartilhados de identidade, autorização e persistência. IA apoia a engenharia; não há assistente ao estudante no produto. Integração acadêmica/financeira, gateway, boletos automáticos, notificações e painel administrativo completo ficam fora do recorte. Entram a tela administrativa mínima de contas/perfis e a concessão de bolsas pelo administrador, sem acesso irrestrito implícito. Pagamentos da demonstração são fictícios, mas persistência, permissões e operações devem funcionar.

RF-ADM01 — Confirmado por DEC-P02: quatro perfis (aluno, professor, financeiro e administrador); admins criam contas/perfis pela tela do piloto. Aprovados: uma instituição fictícia, um perfil por conta, bootstrap controlado do primeiro admin; admin mantém cadastros/vínculos e professor cadastra avaliações autorizadas. Campos e contrato de autenticação continuam em Q05/Q13. Não se presume autocadastro público ou permissão global do admin.

## Regras preservadas e aceites

### R01 / F01 — Faltas

Valor: acompanhar ausências por disciplina, data e período letivo.

| IDs da fonte | Regra preservada |
| --- | --- |
| R01.1–R01.2 | Professor somente em disciplina com vínculo e autorização; aluno somente registros próprios. |
| R01.3–R01.5 | Lançamentos individuais com data, disciplina, quantidade, responsável, período e vínculo. Total deriva da soma dos lançamentos válidos, sem substituir o histórico por contador. |
| R01.6–R01.7 | Correções auditadas com responsável e data; encerramento de vínculo não apaga histórico, cujo acesso depende da instituição. |

Aceite proposto AC01: com duas faltas fictícias de quantidades 1 e 2 na mesma disciplina/período, consulta exibe ambos os lançamentos e total 3; outra disciplina não altera esse total. Professor autorizado corrige 2 para 1: consulta mostra total 2 e auditoria preserva a alteração. Professor desabilitado/sem vínculo não altera dados. Sem registros, exibir estado vazio; entrada inválida não persiste. Frequência percentual e limite dependem de Q02, sem fórmula inventada. Ver TEST-001, TEST-004–005 e TEST-009.

R01.8 — Confirmado por DEC-P03: permitir lançamento individual e em lote por professor autorizado. Lote mantém registros por aluno/data/disciplina, sem substituir histórico por contador. R1-DEC04 aprova unidade por aula e lote atômico: todas as linhas válidas ou nenhuma gravada. Duplicidade, concorrência e correção ainda precisam de contrato em Q02; reprovação automática por frequência fica fora deste piloto. Critério adicional planejado: AC-P02 do piloto.

### R02 / F02 — Notas

Valor: acompanhar notas por disciplina e avaliação, distinguindo resultados e pendências.

| IDs da fonte | Regra preservada |
| --- | --- |
| R02.1–R02.3 | Professor autorizado por disciplina; aluno somente notas próprias; notas individuais por avaliação, com histórico. |
| R02.4–R02.5 | Média segue pesos, limites e critérios institucionais; vínculo com aluno, avaliação, disciplina e período. |
| R02.6–R02.7 | Não corrigida é pendente, não zero; alterações auditadas com responsável e data. |

Aceite proposto AC02: avaliação sem nota aparece pendente; outra com zero aparece 0, sem confusão entre ambas. Valores fora da escala configurada são rejeitados no servidor sem alteração; professor autorizado pode corrigir com auditoria. Para o piloto, usar a soma e os limites aprovados abaixo; detalhes de arredondamento/recuperação seguem Q03. Não usar média simples como padrão implícito. Ver TEST-002, TEST-004–005 e TEST-010.

| ID de refinamento | Requisito confirmado para o piloto |
| --- | --- |
| R02.8 | R1-DEC05: 100 pontos por disciplina/período: etapas de 25, 30 e 35 e prova interdisciplinar de 10; mínimo de 60 por matéria, sem média geral entre matérias |
| R02.9 | DEC-P05 SUPERSEDED; R1-DEC05: somar 25/30/35 + 10. Interdisciplinar ocorre entre etapas 2 e 3 e tem nota única compartilhada por todas as disciplinas do período; não duplicar a nota em cópias independentes |
| R02.10 | R1-DEC06: professor revisa e publica explicitamente, em até sete dias corridos; atraso sinalizado, publicação tardia auditada permitida. Hora/fuso, publicação parcial e responsável por publicar a nota interdisciplinar compartilhada ainda exigem contrato |

Exemplo fictício do piloto: 15/25 + 18/30 + 21/35 + 6/10 = 60/100 atinge o mínimo por nota. Rejeitar 26 na etapa de 25, 36 na etapa de 35 e 11 na interdisciplinar. A mesma nota interdisciplinar de 6 aparece no cálculo de todas as disciplinas do período, sem somá-la duas vezes na mesma disciplina. Aprovação final depende também da política de frequência/recuperação ainda ausente. Pendências e resultado parcial devem ser distinguíveis, sem reprovação final antecipada. AC-P03/04 preservam os critérios; o estado de execução fica na [matriz de validação](../07-QUALITY/VALIDATION.md).

### R03 / F03 — Mensalidades

Valor: consultar valor original, descontos individuais, valor final, vencimento e situação.

| IDs da fonte | Regra preservada |
| --- | --- |
| R03.1–R03.3 | Apenas financeiro autorizado mantém cobranças; aluno consulta somente próprias; vínculo com período de referência. |
| R03.4–R03.6 | Cada desconto tem tipo, valor e responsável; situação conforme vencimento e confirmação; pagamento somente por autorizado ou integração validada. No recorte a confirmação é manual. |
| R03.7–R03.9 | Aluno não altera valores, descontos ou pagamento; mudanças auditadas; histórico preservado após encerramento do vínculo, com acesso institucional a definir. |

Situações da fonte: Pendente (sem confirmação e no prazo), Pago (confirmação autorizada), Vencido (prazo ultrapassado sem confirmação), Cancelado (cancelamento autorizado com justificativa). Transições, estorno e fuso são Q04; não criar exclusão para representar cancelamento.

| ID de refinamento | Requisito confirmado para o piloto |
| --- | --- |
| R03.10 | DEC-P06: confirmação manual de pagamento fictício pelo financeiro, persistida/auditada e demonstrável pela tela; sem pagamento real ou gateway |
| R03.11 | DEC-P07: administrador pode atribuir bolsa percentual até 100% para o curso todo do aluno ou por mensalidade. Isso acrescenta permissão administrativa específica de benefício, sem conceder manutenção financeira irrestrita |

Bolsa e desconto são identificados separadamente. Com benefício único: R$ 1.000 e 50% resulta em R$ 500; com 100%, em R$ 0. R1-DEC07 aprova não acumular e aplicar a maior redução elegível, calculando percentuais sobre o original; cobrança zerada por bolsa fica “Isento por bolsa”, sem recebimento. Vigência, reaplicação e transições completas ainda dependem de Q04. Benefício de 100% não representa recebimento de dinheiro. Preservar valor original e histórico; não recalcular parcelas pagas por inferência. Cenários adicionais em AC-P05/06.

Aceite proposto AC03: cobrança fictícia de R$ 100 com desconto monetário de R$ 10 apresenta R$ 90; desconto não pode gerar negativo e deve respeitar limites institucionais ainda pendentes. Confirmação autorizada atualiza a situação para Pago e gera auditoria. Falha não marca como pago. Cobrança paga não sofre alteração comum; ajuste exige procedimento autorizado. Funcionário desabilitado e aluno são impedidos de alterar inclusive por requisição direta. Ver TEST-003–004, TEST-011–012. O exemplo não estabelece política de descontos.

## Requisitos transversais propostos

| ID | Meta verificável para piloto fictício | Medição e dependência |
| --- | --- | --- |
| RNF-01 | Zero leituras/escritas entre alunos e zero mutações sem vínculo/permissão nos casos negativos | API direta, sessão ausente/expirada, aluno, professor e financeiro; T04/T07; TEST-004–005/011/013 |
| RNF-02 | 100% das alterações de faltas, notas e cobranças do conjunto de teste deixam autor, instante e mudança recuperável | Escrita e auditoria consistentes ou ambas sem efeito; T04–T07; TEST-009/012 |
| RNF-03 | p95 ≤ 2 s e erros inesperados < 1% nas consultas com 10 usuários simultâneos durante 5 min | Base fictícia: 100 alunos, 1.000 registros por módulo; ambiente/versionamento registrados; T07. Meta ainda não aprovada |
| RNF-04 | Fluxos de consulta operáveis por teclado, foco visível, rótulos e mensagens de erro acessíveis | Percurso manual dos três módulos; T05/T06/T07; alvo de conformidade formal ainda a decidir |
| RNF-05 | Restaurar cópia fictícia em ≤ 2 h; perda máxima proposta de 7 dias no piloto | Backup semanal e teste de restauração; T08; inadequação a produção exige revisar Q08, frequência e custos |
| RNF-06 | Nenhum segredo/dado pessoal real em prompts, exemplos ou evidências versionadas | Revisão de pacote e logs; política de retenção/localização em Q05/Q07; T03/T07 |

Sem meta de disponibilidade de produção assumida. Concorrência acadêmica, confirmação financeira única e validação monetária foram aprovadas e implementadas no recorte do piloto; ampliações continuam sujeitas aos contratos e aprovações protegidas. Carga, restauração, operação externa e acessibilidade formal permanecem sem aceite. Frequência, recuperação e reprovação completa ficam fora do piloto e bloqueiam somente cálculos futuros que dependam dessas regras.

Histórico: 2026-12-02 — v0.5 estado de execução e limites do recorte reconciliados com as decisões implementadas; 2026-11-19 — v0.4 aprovações da R1 e regra interdisciplinar compartilhada; v0.1 consolidação inicial; v0.2 regras da fonte, exceções, aceites e RNFs mensuráveis propostos; v0.3 requisitos do piloto confirmados pelo usuário, divisão provisória pesquisada e pendências preservadas.
