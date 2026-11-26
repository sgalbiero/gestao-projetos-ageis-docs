# Arquitetura proposta da plataforma e da engenharia com IA

> Identificador: DOC-008 | Versão: 0.5 | Status: DRAFT | Atualização: 2026-11-25

## Aplicação — proposta específica da plataforma

R1-DEC01 aprovou React/JavaScript + Material UI Community, Node/Express e PostgreSQL. [IMP-DEC01](../09-GOVERNANCE/IMPLEMENTATION_APPROVED_DECISIONS.md) substitui JavaScript puro por TypeScript estrito, preservando React/Node. IMP-DEC02–06 aprovam npm workspaces, Vite, Node LTS/Express, Prisma, Zod, sessões PostgreSQL, OpenAPI e ferramentas de qualidade/teste. Versões exatas serão resolvidas no preflight oficial e fixadas no lockfile.

Refinamento de produto confirmado pelo usuário: [piloto](../02-REQUIREMENTS/PILOT_DEFINITION.md), DEC-P01–08. A tela de contas/perfis, bolsas administrativas, faltas em lote e publicação docente precisam refletir-se nos contratos/modelo. ADR-004 está APPROVED para o caminho A; demais alternativas ficam registradas como não selecionadas. Nenhuma dependência foi instalada. R1-DEC08 aprova a abordagem sequencial e H02 como referência, com homologação de modelos e controles ainda pendente.

Em 25/11/2026, [FND-DEC01–07](../09-GOVERNANCE/FOUNDATION_APPROVED_DECISIONS.md) aprovaram monorepo com `apps/web`, `apps/api` e compartilhamento somente quando real; sessão no servidor; bootstrap controlado; API `/api/v1`; fundamentos de persistência/transação; cadastros mínimos e segregação de revisão. Versões, gerenciador, bibliotecas e esquema físico completo permanecem pendentes.

No mesmo dia, IMP-DEC01–08 aprovaram o pacote executável e o [prompt de quick start](../00-QUICKSTART/IMPLEMENTATION_QUICKSTART_PROMPT.md). O preflight não instala PostgreSQL/Docker e interrompe se PostgreSQL fictício não estiver disponível.

~~~mermaid
flowchart LR
 U[Aluno / professor / financeiro] -->|HTTPS| F[Interface web proposta]
 ADM[Administrador: provisionamento mínimo] -->|HTTPS| F
 F -->|API: identidade da sessão| A[Servidor: autenticar, autorizar por recurso, validar]
 A --> M[Módulos: frequência / notas / cobranças]
 M -->|transação de alteração e auditoria| D[(Persistência proposta)]
 D --> B[Cópia restrita e restauração testada]
~~~

Limite de confiança: navegador não determina papel, aluno ou permissão; o servidor resolve identidade e vínculo e filtra cada recurso. Frontend não acessa banco. Administrador não recebe poder financeiro/acadêmico por inferência. Integrações externas e IA no produto não fazem parte do recorte. Separação lógica de módulos em um servidor é proposta econômica; microserviços adicionariam operação sem demanda demonstrada.

## Dados e contratos lógicos para revisão

Modelo conceitual: usuário/perfil, aluno/vínculo/curso/período, professor/disciplina/vínculo, avaliação/nota, lançamento de falta, cobrança/desconto/confirmação e evento de auditoria. FND-DEC05/06 aprovam UUID público, UTC, `numeric` para dinheiro, versão otimista, constraints, auditoria transacional, migrations imutáveis e seed separado. Tabelas, chaves internas, índices, precisão e retenção final ainda não são esquema físico aprovado.

Impactos conceituais a detalhar: curso/vínculo coberto pela bolsa, benefício percentual e alcance/vigência, aplicação do benefício na mensalidade, etapa acadêmica e registro de publicação. Administração concede benefício; financeiro mantém cobrança/confirmação segundo permissões. Bolsa de 100% usa Isento por bolsa, sem recebimento, e benefícios não acumulam; lote é atômico. Transições completas e repetição ainda exigem contrato. A prova interdisciplinar tem nota única compartilhada entre disciplinas do período: modelar avaliação transversal/associação, sem copiar notas independentes; responsável por sua publicação ainda a definir. Esses itens não são migrations ou contratos públicos selecionados.

| Operação lógica (não é API pública aprovada) | Entrada/identidade | Saída e falhas propostas |
| --- | --- | --- |
| Consultar faltas / notas / cobranças próprias | Sessão válida, disciplina/período ou referência opcional, paginação | Lista autorizada; total de faltas; notas/pendências; valores e situação. Lista vazia não é erro. Limite inicial proposto: 50 itens/página |
| Registrar/corrigir faltas e notas | Sessão de professor, vínculo autorizado, registro e versão esperada | Registro atualizado + auditoria em transação; entrada inválida rejeitada; concorrência não sobrescreve silenciosamente |
| Criar/ajustar cobrança ou desconto | Sessão do financeiro, referência, valor/justificativa e versão | Valor monetário de precisão fixa; regras configuradas; mutação inválida não altera cobrança |
| Confirmar pagamento manual | Financeiro autorizado, cobrança, chave de repetição e versão | Uma confirmação/auditoria; repetição não duplica efeito. Requisição interrompida exige reconciliação antes de repetir |

Convenção aprovada em FND-DEC02/04/05: REST JSON em `/api/v1`; sessão no servidor com cookie protegido e CSRF; 401 sem sessão, 403 sem capacidade do papel, 404 inexistente ou fora do vínculo, 409 para concorrência/duplicidade/transição, 422 para entrada semântica, 429 para limite e 500 sanitizado com correlação. Paginação máxima inicial de 50 e allowlist de filtros/ordenação. Payloads por recurso, CORS/origens, precisão monetária e formato da idempotência ainda serão especificados.

## Ambientes e verificação

Proposta: desenvolvimento local com dados fictícios; área isolada do harness sem credenciais de produção; homologação/piloto separado logicamente e com credenciais próprias. No cenário econômico, uma VM pequena de piloto hospeda app e banco, sem alta disponibilidade; não representa ambiente de produção aprovado. Sandbox e testes do harness ficam em equipamento local existente, com recursos a confirmar. Segredos ficam no ambiente autorizado, fora do Git e do contexto enviado a LLMs.

Integração proposta: validar contrato → testar módulo → testar autorização por recurso → integrar consultas → revisar auditoria e concorrência → medir RNFs → demonstrar restauração. Falha de segurança bloqueia release. Rollback de código aponta para versão previamente validada; dados não sofrem downgrade ou exclusão automática. Havendo escrita incompatível, suspender escrita e decidir correção/restauração com responsáveis e evidências.

## Engenharia com IA — fluxo proposto

~~~mermaid
flowchart LR
 H[Pessoa + spec e tarefa versionadas] --> G[Preflight determinístico: autorização / dados / limites]
 G --> O[Harness: estado e roteamento]
 O --> P[M01: plano]
 P --> E[M02: execução isolada]
 E --> T[Ferramentas locais e testes determinísticos]
 T --> V[M03: revisão quando acionada]
 T --> R[Revisão humana e critérios de release]
 V --> R
 R -->|falha e checkpoint| O
 R -->|aceite registrado| L[Integração / release humana]
~~~

Dois modelos ativos por tarefa; terceiro para revisão seletiva. Identificadores, alternativas de harness, compatibilidade e privacidade em [seleção](MODEL_HARNESS_SELECTION.md); limites e retomada no [contrato](HARNESS_CONTRACT.md). Rules e skills são instruções e procedimentos, não sandbox nem orquestração executável. O Python candidato para o harness não altera a stack proposta da aplicação.

## ADRs — direção aprovada e detalhes condicionados

| ID / contexto | Alternativas / proposta para revisão | Consequências e condição de aprovação |
| --- | --- | --- |
| ADR-001 — controle de tarefas em 160 h | Reusar Aider; estender Deep Agents SDK; construir loop próprio. Priorizar avaliação de extensão mínima do SDK com execução sequencial e sem delegação automática | Facilita integração com vários fornecedores; exige impor sandbox externo, limites e retirar ferramentas padrão excessivas. Se T03 não comprovar controles, manter simulação manual e replanejar, sem contratar plataforma gerenciada |
| ADR-002 — três modelos distintos | Trio de três provedores descrito na seleção; alternativa três modelos de um provedor após nova comparação | Diversidade e revisão cruzada versus três credenciais/políticas e integração. M01 planeja, M02 executa, M03 revisa; preço não demonstra qualidade. Requer TEST-014 e política de dados aprovada |
| ADR-003 — operação e liberação | Autonomia ampla versus execução isolada com testes e aprovação. Proposta: ferramentas mínimas, checkpoints, limite global e liberação humana | Acrescenta esforço de revisão já alocado; bloqueia mudança protegida/produção sem aprovação, exige rastros de testes e plano de recuperação |

R1-DEC08 aprova ADR-001 na direção H02 e ADR-003 na abordagem sequencial/revisão; ADR-002 está aprovado quanto aos papéis e uso de três modelos, não quanto a contratação/chamadas ou homologação do trio. As condições da tabela são preservadas. ADR-004, registrado no piloto, aprova a stack A.

Responsáveis propostos pela elaboração: AI Engineer (001–002), Platform e Software (003); aprovador: grupo, a identificar. Aprovações do usuário em 19/11/2026: registro R1-DEC01–08. Nome nominal do aprovador não informado; grupo atua em conjunto, sem titulares individuais definidos. Não confundir recomendação com aprovação. Ver [governança](../09-GOVERNANCE/GOVERNANCE.md) e [questões](../09-GOVERNANCE/OPEN_QUESTIONS.md).

Histórico: 2026-11-25 — v0.5 FND-DEC01–07 e IMP-DEC01–08 sincronizadas; 2026-11-19 — v0.1–0.4 evolução anterior.
