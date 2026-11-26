# Decisões aprovadas para a fundação técnica

> Identificador: DOC-035 | Versão: 1.1 | Status: APPROVED | Atualização: 2026-11-25

## Evidência e alcance

Responsável pela aprovação: usuário solicitante nesta conversa, nome não informado. Data: 25/11/2026, horário de São Paulo. Evidência: após receber as recomendações D1–D7, o usuário respondeu “Aceito suas recomendações, por favor documente elas.”

A aprovação autoriza documentar e implementar a fundação nos limites abaixo. Pacotes e critérios técnicos antes pendentes foram aprovados posteriormente em [IMP-DEC01–08](IMPLEMENTATION_APPROVED_DECISIONS.md). Continuam fora do alcance hospedagem/produção, dados reais e regras de faltas/notas/financeiro ainda abertas.

| ID | Decisão aprovada | Limites e consequências |
| --- | --- | --- |
| FND-DEC01 | Monorepo com workspaces: `apps/web` para React/MUI, `apps/api` para Node/Express e `packages/shared` somente quando houver reuso real; um lockfile e comandos pela raiz | Gerenciador e versões exatas ainda serão escolhidos. Não criar pacote compartilhado vazio ou acoplamento direto frontend–banco |
| FND-DEC02 | Sessão mantida no servidor; cookie de identificador `HttpOnly`, `Secure` em HTTPS e `SameSite=Lax`; CSRF nas mutações; 30 min de inatividade e máximo absoluto de 8 h; logout/desabilitação invalidam sessão; senha mínima de 12 caracteres sem composição artificial; Argon2id como direção; login/reset uniformes, limitação progressiva, reset de uso único e curta validade; sem token no `localStorage` | Biblioteca, parâmetros de Argon2id, janela/algoritmo de limitação e duração exata do reset serão definidos na implementação e verificados. CORS e canal do reset ainda exigem detalhe |
| FND-DEC03 | Sem cadastro público. Primeiro admin criado por comando local controlado, usando ambiente sem senha na linha de comando, permitido somente se não existir admin, auditado e com troca obrigatória no primeiro acesso; admins seguintes pela interface autorizada | Forma concreta de entrada segura da senha e procedimento de recuperação permanecem a detalhar; comando nunca imprime credencial |
| FND-DEC04 | API REST JSON em `/api/v1`; sucesso retorna recurso/coleção; erro uniforme com código, mensagem segura, campos inválidos permitidos e correlação; 401 sessão, 403 capacidade, 404 inexistente ou fora do vínculo, 409 concorrência/duplicidade/transição, 422 semântica, 429 limite, 500 interno sanitizado; paginação máxima inicial 50; filtros/ordenação em allowlist | Paths e payloads de cada recurso ainda serão especificados. 404 protege contra enumeração de recurso; 403 é usado para capacidade conhecida do papel |
| FND-DEC05 | PostgreSQL normalizado; UUID público; instantes em UTC com apresentação no fuso institucional; dinheiro em `numeric`; versão para concorrência otimista; timestamps e ativo/inativo aplicáveis; constraints para invariantes; mutação e auditoria na mesma transação; migrations imutáveis; seed fictício separado; sem exclusão física no piloto; idempotência em lote de faltas e confirmação financeira | Esquema/tabelas/índices, precisão monetária, fuso institucional e formato da chave de idempotência ainda serão detalhados. Retenção/eliminação pós-piloto permanece pendente |
| FND-DEC06 | Primeira fatia usa conta com nome, login/e-mail fictício, perfil único, hash de senha, estado ativo/desabilitado, troca obrigatória e timestamps; cadastros mínimos de curso, período, disciplina, aluno/vínculo e professor/vínculo; admin mantém vínculos; professor apenas consulta seus vínculos nessa fatia | Identificadores institucionais, campos adicionais e telas detalhadas continuam em Q11/Q13. Cadastro de avaliações entra na fatia de notas |
| FND-DEC07 | Cada tarefa identifica implementador, outro revisor técnico/segurança e responsável pelo aceite; ninguém aprova sozinho a própria mudança; migrations e alterações de acesso recebem revisão de pelo menos dois integrantes; release exige validação técnica e aceite funcional registrados | Nomes não foram atribuídos. Os papéis podem variar por tarefa, preservando independência mínima de revisão |

## Efeito imediato

FND-DEC01–07 resolvem a direção protegida da fundação; IMP-DEC01–08 resolvem o pacote de implementação e o processo de seleção das versões exatas. Antes da execução faltam preflight, PostgreSQL disponível e responsáveis nominais. A implementação precisa demonstrar UC-01/02, exceções, SEC e ABUSE aplicáveis.

Histórico: 2026-11-25 — v1.1 relação com IMP-DEC01–08; v1.0 aprovação explícita D1–D7.
