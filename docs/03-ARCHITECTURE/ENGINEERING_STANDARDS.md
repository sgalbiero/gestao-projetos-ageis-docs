# Padrões de arquitetura e engenharia

> Identificador: DOC-030 | Versão: 0.3 | Status: DRAFT | Atualização: 2026-11-25

## Escopo e autoridade

R1-DEC01 aprovou React/Node/MUI/PostgreSQL; IMP-DEC01 substitui JavaScript puro por TypeScript estrito. FND-DEC01 e IMP-DEC02–06 aprovam monorepo npm, `apps/web` com Vite/MUI, `apps/api` com Express, Prisma/PostgreSQL, Zod, sessão PostgreSQL, OpenAPI, testes e qualidade. `packages/shared` só existe com reuso real. Versões exatas são fixadas após preflight oficial.

## Limites e dependências

| Área lógica | Responsabilidade | Pode depender de | Não pode conter |
| --- | --- | --- | --- |
| Interface web | Apresentação, interação e estado de tela | Contratos do cliente, componentes, tema | SQL, segredo, autorização final, regra financeira/acadêmica canônica |
| Entrada HTTP | Parse, autenticação, autorização inicial, validação e resposta | Casos de aplicação e contratos | Regra de negócio extensa, SQL direto, confiança em papel/autor do payload |
| Aplicação | Orquestrar caso de uso, transação e políticas | Domínio e portas de persistência/auditoria | Dependência de componente web ou detalhe de transporte |
| Domínio | Invariantes, cálculos e transições | Tipos/regras do próprio domínio | HTTP, UI, banco ou fornecedor externo |
| Infraestrutura | Persistência, sessão, logs e adaptadores | Contratos/portas internos e bibliotecas aprovadas | Decisão de permissão ou regra inventada |

Essa divisão interna permanece proposta coerente com o backend modular; a organização de alto nível do monorepo está aprovada. A estrutura interna concreta será registrada antes do scaffold.

## Contratos entre módulos

- `identidade/acesso` resolve conta ativa, perfil e vínculo; nenhum módulo aceita identidade fornecida pelo cliente.
- `cadastros` mantém referências e vínculos mínimos usados por frequência, notas e financeiro.
- `frequência` não altera avaliação, cobrança ou benefício.
- `notas` usa avaliações/etapas e não deriva frequência ou situação financeira.
- `financeiro` mantém cobrança/confirmação; `benefícios` concede redução administrativa sem herdar permissão financeira.
- `auditoria` recebe eventos na mesma unidade transacional da mutação; acesso aos eventos obedece política própria.
- Chamadas entre módulos usam interfaces explícitas; acesso cruzado direto a tabelas internas exige justificativa e revisão.

## Invariantes do domínio

| ID | Condição permanente | Fonte/estado |
| --- | --- | --- |
| INV-001 | Usuário nunca lê ou altera recurso sem papel, vínculo e estado de conta válidos no servidor | Aprovado: RNF-01/R1-DEC03 |
| INV-002 | Aluno acessa apenas seus próprios dados | Aprovado: R01–R03 |
| INV-003 | Admin não herda poder acadêmico/financeiro; financeiro não concede bolsa; professor não opera cobrança | Aprovado: R1-DEC03/07 |
| INV-004 | Correção preserva autor, instante e antes/depois; falha de auditoria não deixa mutação parcial | Requisito proposto: RNF-02 |
| INV-005 | Lote de faltas é atômico e persiste registros individuais somente para selecionados | Aprovado: R1-DEC04 |
| INV-006 | Nota pendente é distinta de zero e resultado parcial não é reprovação final | Aprovado: R1-DEC05/06 |
| INV-007 | Cada disciplina soma no máximo 25 + 30 + 35 + a única nota interdisciplinar de até 10 | Aprovado: R1-DEC05 |
| INV-008 | Benefícios não acumulam; aplica-se a maior redução elegível sobre o original | Aprovado: R1-DEC07 |
| INV-009 | Bolsa de 100% gera `Isento por bolsa`, nunca recebimento `Pago` | Aprovado: R1-DEC07 |
| INV-010 | Repetição/concorrência não produz duplicação ou sobrescrita silenciosa; lote e confirmação usam idempotência | Aprovado: FND-DEC05 |
| INV-011 | Encerramento/cancelamento não apaga histórico por inferência | Regras preservadas; retenção final pendente |
| INV-012 | Cliente não define valor final, situação, autor, perfil ou permissão | Baseline de segurança |

## Estados e transições

| Entidade | Estados conhecidos | Transições/limites |
| --- | --- | --- |
| Conta | Ativa, desabilitada, troca obrigatória de senha | Desabilitada perde próxima operação; primeiro admin por bootstrap controlado; reativação ainda depende de procedimento |
| Nota | Pendente, rascunho com valor, publicada | Publicação é explícita; correção pós-publicação e publicação parcial dependem de Q03 |
| Cobrança | Pendente, Vencida, Paga, Cancelada, Isenta por bolsa | `Pago` só por confirmação; `Isenta` não vira paga; cancelamento/estorno/reversão dependem de Q04 |
| Benefício | Proposto conceitualmente como ativo/inativo por vigência | Vigência, reaplicação, cancelamento e retroatividade dependem de Q04 |
| Execução do harness | RECEIVED → PREFLIGHT → PLANNED → RUNNING → VERIFYING → WAITING_REVIEW → ACCEPTED | BLOCKED/FAILED em falha; ACCEPTED requer evidência humana |

Transições não descritas são negadas até decisão. Não usar exclusão física para representar estado.

## Erros, transações e compatibilidade

- Erros têm código estável, mensagem segura, detalhes de campo permitidos e ID de correlação; nunca stack, SQL, segredo ou existência de recurso não autorizado.
- A política 401/403/404/409/422/429/500 e `/api/v1` foi aprovada em FND-DEC04; cada recurso ainda precisa de payload/código específico.
- Toda mutação crítica valida estado/versão dentro da transação e grava auditoria na mesma unidade de sucesso.
- Lote de faltas e operações financeiras não admitem sucesso parcial silencioso.
- Retry automático é permitido apenas para operação comprovadamente segura/idempotente e dentro dos limites.
- Mudança incompatível de contrato requer versão/migração de consumidores, plano de rollback e aprovação; não é silenciosa.
- Precisão monetária e arredondamento são definidos no contrato; ponto flutuante binário não é fonte canônica de dinheiro.

## Implementação de referência

Ainda não existe código de produto. Portanto, nenhuma pasta ou módulo é declarado referência. Após a primeira fatia aprovada e validada, registrar no [catálogo do projeto](../00-QUICKSTART/PROJECT_REGISTRY.md) os exemplos canônicos de endpoint, formulário, autorização, erro, transação e teste. Até lá, estes padrões e os contratos aprovados são a referência; exemplos genéricos externos são apenas inspiração.

Histórico: 2026-11-25 — v0.3 IMP-DEC01–08 sincronizadas; v0.2 FND-DEC01–07; v0.1 padrões iniciais.
