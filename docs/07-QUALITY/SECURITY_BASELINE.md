# Baseline de segurança e privacidade do piloto

> Identificador: DOC-024 | Versão: 0.3 | Status: DRAFT | Atualização: 2026-11-25

## Conclusão da revisão

Há princípios úteis de menor privilégio, autorização por recurso, auditoria e proteção de segredos, mas ainda não existe implementação para revisar. FND-DEC02–05 aprovaram sessão, senha, erros, autorização, integridade e ausência de exclusão física no piloto; detalhes indicados abaixo continuam pendentes.

O piloto usa somente dados fictícios até existir política aprovada e ambiente autorizado. Pagamento fictício não reduz a exigência de integridade, autorização e auditoria.

## Ativos, fronteiras e ameaças prioritárias

| Ativo/fronteira | Ameaça relevante | Controle mínimo esperado |
| --- | --- | --- |
| Conta e sessão | Descoberta de conta, força bruta, fixação/roubo de sessão, CSRF | Respostas uniformes, limitação de tentativas, rotação/invalidação, cookie protegido se escolhido, defesa CSRF para mutações |
| API e IDs | IDOR/BOLA, elevação de privilégio, enumeração | Identidade e vínculo resolvidos no servidor em toda operação; política consistente de 403/404 |
| Entradas e interface | Injeção, XSS, mass assignment, upload/importação não solicitada | Esquemas de entrada por operação, campos permitidos, saída escapada, sem SQL concatenado; CSV/upload fora do escopo |
| Banco e transações | Corrupção, corrida, duplicidade, sucesso parcial | Constraints, versão/concorrência, transações e chaves de repetição onde aplicáveis |
| Auditoria e logs | Repúdio, vazamento de credencial/dado, adulteração | Evento consistente com mutação, acesso restrito, sanitização, ID de correlação e retenção aprovada |
| Benefícios e cobrança | Fraude de permissão, valor negativo, confirmação duplicada | Separação admin/financeiro, precisão fixa, transições explícitas e idempotência/reconciliação |
| Backup e ambiente | Cópia exposta, restauração não testada, segredo no Git/LLM | Dados fictícios, acesso mínimo, segredo fora de arquivos/prompts, cópia restrita e restauração demonstrada |
| Dependências e build | Pacote vulnerável ou adulterado | Lockfile, origem oficial, revisão de licença, auditoria de dependências e build reproduzível antes do gate |

## Matriz de autorização mínima

`Próprio/vinculado` é sempre resolvido pelo servidor. Célula vazia significa negar por padrão.

| Recurso/operação | Aluno | Professor | Financeiro | Administrador |
| --- | --- | --- | --- | --- |
| Conta/sessão própria | Entrar, sair, consultar identidade | Entrar, sair, consultar identidade | Entrar, sair, consultar identidade | Entrar, sair, consultar identidade |
| Contas e perfis |  |  |  | Criar/manter conforme contrato aprovado |
| Cadastros e vínculos acadêmicos |  | Consultar os vinculados |  | Manter o mínimo aprovado |
| Faltas | Consultar próprias | Consultar/manter vinculadas |  |  |
| Avaliações e notas | Consultar próprias publicadas | Criar/manter/publicar vinculadas |  |  |
| Cobranças e descontos | Consultar próprios |  | Consultar/manter autorizados |  |
| Benefícios/bolsas | Consultar os aplicados às próprias cobranças |  | Consultar efeito necessário à cobrança | Conceder/manter conforme política |
| Confirmação de pagamento | Consultar própria |  | Confirmar/ajustar por procedimento |  |
| Auditoria | Somente histórico próprio apresentado pelo caso de uso | Eventos necessários aos recursos vinculados, se aprovado | Eventos financeiros necessários, se aprovado | Eventos administrativos necessários, se aprovado |

O acesso direto ao repositório completo de auditoria não está aprovado para nenhum perfil. Suporte técnico e operação de banco são responsabilidades ambientais separadas, não um quinto papel de produto implícito.

## Pacote de decisões protegido

| ID | Proposta recomendada para aprovação | Alternativa/impacto | Estado |
| --- | --- | --- | --- |
| SEC-DEC01 | Sessão no servidor; cookie `HttpOnly`, `Secure` em HTTPS e `SameSite=Lax`; invalidação em logout/desabilitação; 30 min inativa/8 h absoluta | Biblioteca/armazenamento e rotação concreta serão verificados na implementação | APPROVED — FND-DEC02 |
| SEC-DEC02 | Defesa CSRF nas mutações; CORS somente para origem configurada, sem wildcard com credenciais | Origem vem de configuração validada; token bearer não foi selecionado | APPROVED — FND-DEC02, IMP-DEC07 |
| SEC-DEC03 | Mínimo 12 caracteres; Argon2id; cinco falhas/15 min iniciam bloqueio progressivo; reset pelo admin, token com hash, uso único/30 min e entrega fora do sistema | Parâmetros Argon2id e progressão são derivados de referência oficial/benchmark e registrados | APPROVED — FND-DEC02/03, IMP-DEC07 |
| SEC-DEC04 | Negar por padrão e checar papel + vínculo + conta; 403 para capacidade e 404 para recurso inexistente/fora do vínculo | Política deve ser uniforme e testada contra enumeração | APPROVED — FND-DEC04 |
| SEC-DEC05 | Sem exclusão física no piloto; correção/cancelamento mantém histórico | Retenção, exportação e eliminação pós-piloto continuam pendentes | APPROVED para piloto — FND-DEC05 |
| SEC-DEC06 | Logs sem senha, token, conteúdo sensível ou dados pessoais reais; eventos com ator, ação, recurso opaco, resultado, instante e correlação | Retenção e acesso final dos logs continuam pendentes | APPROVED para conteúdo — IMP-DEC07 e política operacional |

Argon2id foi aprovado como direção, sem biblioteca/parâmetros. Nenhuma versão, provedor, canal de reset ou ambiente fica aprovado por esta tabela. A implementação deverá registrar a escolha concreta e sua evidência.

## Requisitos verificáveis de segurança

| ID | Requisito/gate | Verificação planejada |
| --- | --- | --- |
| SEC-01 | Toda rota protegida nega sessão ausente, expirada e conta desabilitada | API direta; nenhum corpo/metadado protegido |
| SEC-02 | Toda leitura/mutação aplica autorização por recurso, não apenas por menu ou papel | Troca de IDs entre dois alunos e entre professor vinculado/não vinculado |
| SEC-03 | Campos não declarados não alteram papel, vínculo, valor, estado ou autor | Mass assignment com propriedades extras |
| SEC-04 | Entradas de texto, número, moeda, data e IDs são validadas no servidor; consultas são parametrizadas | Payloads inválidos e tentativas de injeção não mudam estado nem vazam erro interno |
| SEC-05 | Operação e auditoria são atômicas; concorrência/repetição não duplicam efeito | Falha de auditoria, duas versões e repetição de lote/pagamento |
| SEC-06 | Cookies/cabeçalhos/CORS/CSRF seguem o contrato aprovado e ambiente | Inspeção de resposta e mutação cross-site simulada |
| SEC-07 | Login/reset não permitem enumeração útil e limitam abuso automatizado | Conta existente/inexistente e rajada controlada com mesma classe de resposta |
| SEC-08 | Erro inesperado retorna correlação sem stack, SQL, caminho ou segredo | Injeção de falha e inspeção de resposta/log sanitizado |
| SEC-09 | Dependências têm lockfile, licença aceitável e nenhuma vulnerabilidade crítica aberta no gate | Instalação reproduzível e auditoria registrada; exceção exige decisão e prazo |
| SEC-10 | Repositório, build, evidências e prompts não contêm segredo nem dado pessoal real | Varredura local e revisão antes de commit/release |
| SEC-11 | Backup usa dados fictícios, acesso restrito e restauração testada | TEST-017 e inspeção de permissões do ambiente |
| SEC-12 | Falha crítica de acesso, integridade financeira ou exposição bloqueia release | Gate da validação com defeito, responsável e reteste registrados |

## Casos de abuso obrigatórios

| ID | Tentativa | Resultado seguro esperado |
| --- | --- | --- |
| ABUSE-01 | Aluno A troca o ID para consultar aluno B | Nenhum dado de B, inclusive existência, totais ou metadados |
| ABUSE-02 | Professor altera disciplina/aluno fora do vínculo | Negado; zero mutação e evento de segurança conforme política |
| ABUSE-03 | Admin chama diretamente confirmação financeira ou publicação de nota | Negado; privilégios não são herdados pelo papel admin |
| ABUSE-04 | Cliente envia `role=admin`, `paid=true`, valor final ou autor no payload | Campos ignorados/rejeitados; servidor deriva identidade, estado e cálculos |
| ABUSE-05 | Duas confirmações simultâneas ou repetição após timeout | No máximo um efeito; segunda operação reconcilia ou conflita sem duplicar |
| ABUSE-06 | Lote de faltas mistura linha válida e inválida | Nenhuma linha persiste; resposta indica correção sem expor dados externos |
| ABUSE-07 | Texto com script ou entrada de injeção chega a formulário/filtro | Conteúdo não executa nem altera consulta; erro seguro quando inválido |
| ABUSE-08 | Sessão antiga é usada após logout ou desabilitação | Sessão rejeitada em todos os módulos |
| ABUSE-09 | Rajada de login/reset em contas existentes e inexistentes | Limite aplicado sem revelar quais contas existem |
| ABUSE-10 | Erro do banco/auditoria é provocado durante mutação | Rollback completo; resposta sanitizada e correlação disponível |
| ABUSE-11 | Tentativa de reduzir bolsa, recalcular paga ou marcar isenta como paga | Transição rejeitada fora do procedimento aprovado; histórico preservado |
| ABUSE-12 | Agente, log ou evidência tenta incluir segredo/dado real | Execução bloqueada/sanitizada; incidente registrado sem repetir o conteúdo |

## Condição de saída

Antes de considerar a fundação pronta: parâmetros concretos registrados; SEC-01–12 ligadas a testes executáveis; ABUSE aplicáveis executados no ambiente versionado; zero falha crítica aberta; revisão humana nominal. Restauração permanece gate de liberação, não da fatia inicial. Documentação `PASS` não satisfaz esses gates.

Histórico: 2026-11-25 — v0.3 IMP-DEC07 e gates sincronizados; v0.2 FND-DEC02–05; v0.1 baseline inicial.
