# Prompts para setup local e continuidade de implementação

> Identificador: DOC-041 | Versão: 0.1 | Status: DRAFT | Atualização: 2026-11-29

Este documento reúne dois prompts reutilizáveis enviados para revisão do responsável pelo projeto. Use cada prompt como tarefa separada. O primeiro configura o ambiente; o segundo retoma implementação. A presença dos prompts não aprova mudanças protegidas nem substitui as decisões registradas no repositório.

Use a raiz do repositório aberto no workspace. Não fixe caminho pessoal, usuário do Windows ou pasta sincronizada em OneDrive no prompt compartilhado. Nunca inclua valores de .env, senhas, tokens ou credenciais.

## Prompt 1 — Configurar o projeto localmente

~~~text
Configure o projeto localmente no repositório aberto no workspace.

Objetivo:
Deixar dependências, PostgreSQL, configuração local, migrations e aplicação prontos para desenvolvimento. Não implemente funcionalidades nesta tarefa.

1. Leia:
   - AGENTS.md
   - docs/00-QUICKSTART/CONTINUATION_GUIDE.md
   - docs/00-QUICKSTART/PROJECT_STATUS.md

2. Inspecione antes de alterar:
   - git status --short --branch
   - versões de Node e npm
   - existência de package-lock.json
   - disponibilidade do PostgreSQL

3. Preserve integralmente o trabalho local existente. Não faça reset, checkout, limpeza ou reformatação ampla.

4. Instale dependências exclusivamente com npm ci, usando o package-lock.json versionado. Não adicione dependências.

5. Se .env não existir, copie .env.example para .env. Não coloque credenciais no .env.example versionado.

6. Configure localmente, sem revelar valores:
   - APP_ORIGIN=http://127.0.0.1:5173
   - API_PORT=3001
   - DATABASE_URL=postgresql://USUARIO:SENHA_URL_ENCODED@127.0.0.1:5432/gestao_projetos_ageis?schema=public
   - SESSION_SECRET: valor aleatório de pelo menos 32 caracteres
   - LOGIN_HMAC_KEY: outro valor aleatório, diferente, de pelo menos 32 caracteres
   - DEMO_DEFAULT_PASSWORD: senha fictícia local de 12 a 256 caracteres, se for executar o seed
   - VISUAL_QA_PASSWORD: outra senha fictícia local de 12 a 256 caracteres, se for executar o fixture visual

   Nunca imprima, registre ou envie valores secretos. Codifique caracteres especiais de usuário e senha para URL.

7. Confirme no PostgreSQL se o banco fictício gestao_projetos_ageis existe. Se não existir, crie um usuário exclusivo de desenvolvimento e o banco vazio. Não use dados reais nem repita comandos de criação às cegas.

8. Aplique somente migrations versionadas:
   - npm run db:migrate:deploy
   - npm run prisma:generate

   Não crie migration nesta tarefa. Se alguma migration falhar, pare, diagnostique e relate antes de alterar o banco ou o histórico.

9. Para preparar os dados fictícios, execute:
   - npm run db:seed
   - npm run db:demo:validate

10. Inicie com npm run dev e faça somente estes smoke checks:
   - http://127.0.0.1:5173 retorna 200
   - http://127.0.0.1:3001/health retorna 200 e {"status":"ok"}

Limites:
- Não execute a suíte integral nem inspeção visual completa.
- Não instale PostgreSQL, Docker, serviços externos ou runtimes automaticamente. Se faltar pré-requisito, registre o bloqueio e combine a instalação com o responsável pelo ambiente.
- Não contorne bloqueios de scripts de instalação do npm sem revisão e autorização.
- Não faça commit nem push.

Entrega:
- versões observadas;
- estado de PostgreSQL, banco e migrations;
- variáveis configuradas, sem valores;
- URLs e status dos smoke checks;
- bloqueios reais;
- confirmação de que nenhum código, schema ou migration foi alterado.
~~~

## Prompt 2 — Continuar uma implementação

~~~text
Continue a implementação no repositório aberto no workspace.

Leia AGENTS.md e somente este contexto obrigatório:
- docs/00-QUICKSTART/QUICKSTART.md
- docs/00-QUICKSTART/PROJECT_STATUS.md
- docs/00-QUICKSTART/PROJECT_REGISTRY.md
- docs/09-GOVERNANCE/OPEN_QUESTIONS.md
- docs/09-GOVERNANCE/DEVELOPMENT_WORKFLOW.md

Antes de alterar:
1. Registre git status --short --branch.
2. Preserve todo o trabalho existente.
3. Identifique uma única implementação independente, já aprovada e compatível com os contratos atuais.
4. Resuma o escopo e implemente sem aguardar confirmação, desde que não dependa de decisão protegida.

Restrições:
- Não implemente Q15 ou Q16 por suposição.
- Não altere stack, arquitetura, schema, migrations, autenticação, autorização, contrato público ou regra acadêmica sem aprovação humana explícita.
- Não transforme telas demonstrativas em integrações fictícias.
- Não invente endpoints, dados, preços, permissões ou requisitos.
- Não edite manualmente arquivos Prisma gerados.
- Não faça refatoração ampla fora do escopo.
- Não crie migration se o schema não precisar mudar.
- Se toda continuação depender de decisão protegida, pare e apresente no máximo três alternativas objetivas com impacto.

Forma de trabalho:
- Implemente uma fatia funcional por vez e faça a menor alteração coerente.
- Acrescente somente a regressão diretamente ligada ao comportamento alterado.
- Não reexecute testes já aprovados sem mudança posterior relevante.
- Após falha, corrija e repita o teste afetado uma única vez.

Política de testes:
- Durante a implementação, execute somente o teste do arquivo ou workspace afetado.
- Não rode npm test integral a cada edição.
- Não repita build, lint, typecheck ou formatação.
- Se alterou apenas web, ao terminar execute npm run test --workspace @gestao/web e npm run typecheck --workspace @gestao/web.
- Se alterou apenas API, ao terminar execute npm run test --workspace @gestao/api e npm run typecheck --workspace @gestao/api.
- Se alterou shared, execute os testes dos consumidores afetados.
- Execute npm run build uma vez no final.
- Execute lint e format:check uma vez no final.
- Execute docs:check somente se documentação foi alterada.
- Execute db:academic-flow:validate somente se alterou lógica acadêmica persistente.
- Inspecione visualmente somente as páginas modificadas, em um desktop e um mobile.

Entrega:
- funcionalidade implementada;
- arquivos alterados;
- requisito ou decisão aprovada utilizada;
- testes direcionados e resultados;
- limitações reais;
- decisões protegidas não implementadas;
- próximo passo funcional independente.

Não faça commit nem push sem solicitação explícita.
~~~

Histórico: 2026-11-29 — criação de prompts separados para setup local e continuidade de implementação, com caminhos locais substituídos pela raiz do workspace.

