# Plataforma estudantil e Agent Quickstart

Documentação da R1 acadêmica e fundação incremental de um quickstart reutilizável para agentes. A plataforma contempla faltas, notas e mensalidades; a IA apoia a engenharia. Comece pelo [quickstart](docs/00-QUICKSTART/QUICKSTART.md), confira o [estado](docs/00-QUICKSTART/PROJECT_STATUS.md) ou revise a [R1 e suas lacunas](docs/10-DELIVERIES/R1.md). O [índice](docs/00-QUICKSTART/DOCUMENTATION_INDEX.md) localiza fontes e documentos.

Para tarefas de desenvolvimento orientadas por IA, use o [mapa de contexto](docs/09-GOVERNANCE/CONTEXT_MAP.md), a [política de engenharia](docs/09-GOVERNANCE/AI_ENGINEERING_POLICY.md), o [workflow](docs/09-GOVERNANCE/DEVELOPMENT_WORKFLOW.md) e os [gates de qualidade](docs/07-QUALITY/QUALITY_GATES.md). Eles agrupam as recomendações prioritárias sem criar scaffolds ou declarar código inexistente.

Para iniciar a primeira fatia, preencha os responsáveis e use o [prompt executável](docs/00-QUICKSTART/IMPLEMENTATION_QUICKSTART_PROMPT.md). Ele faz preflight, interrompe sem PostgreSQL fictício disponível e não instala banco/Docker automaticamente.

Situação: [requisitos do piloto confirmados pelo usuário e propostas para revisão](docs/02-REQUIREMENTS/PILOT_DEFINITION.md), com caminho A e regras principais aprovados em [registro da R1](docs/09-GOVERNANCE/R1_APPROVED_DECISIONS.md), sem aplicação/harness implementados. A R1 acadêmica é distinta do piloto R1 do produto. A baseline simulada de 148/160 h tem custos rastreáveis, mas ainda não foi reestimada para os refinamentos de telas, lote, publicação e bolsas. Escolhas técnicas e execução dependem das decisões aplicáveis.

Com Python 3 disponível, execute na raiz:

```text
python scripts/planning_report.py
python scripts/validate_docs.py
```

Os comandos recalculam o cenário e verificam documentação local; não chamam modelos nem testam produto ou carregamento de skills na IDE. Consulte [resultados e limitações](docs/07-QUALITY/DOCUMENTATION_CHECKS.md). Sem dependências Python adicionais para esses scripts.

A entrega para revisão está no [PDF da R1](output/pdf/R1_Plataforma_Estudantil.pdf). Os originais de apoio e temporários ficam locais, conforme [.gitignore](.gitignore); consulte o [catálogo das fontes](docs/01-SOURCES/SOURCE_CATALOG.md).

## Execução local da aplicação

Outro integrante deve começar pelo [guia de instalação e continuidade](docs/00-QUICKSTART/CONTINUATION_GUIDE.md). Ele cobre versões, `npm ci`, criação do PostgreSQL fictício, todas as variáveis de ambiente, migrations, seed, fixture visual, validações e o ponto exato de retomada.

Na primeira execução, instale as dependências fixadas, copie `.env.example` para `.env` e preencha as variáveis locais. O arquivo `.env` é ignorado pelo Git e os comandos abaixo o carregam automaticamente, sem exigir configuração manual do terminal.

```text
npm ci
npm run db:migrate:deploy
npm run db:seed
npm run bootstrap:admin
npm run dev
```

O bootstrap solicita nome, login fictício e senha temporária sem receber a senha como argumento. Depois da criação do primeiro administrador, use apenas `npm run dev`; a interface fica em `http://127.0.0.1:5173` e a API em `http://127.0.0.1:3001`.

### Ambiente acadêmico de demonstração

Defina `DEMO_DEFAULT_PASSWORD` somente no ambiente local, aplique a migration e execute o seed. No PowerShell, `Read-Host` evita gravar a senha no histórico do terminal:

```powershell
$env:DEMO_DEFAULT_PASSWORD = Read-Host 'Senha das contas de demonstração'
npm run db:migrate:deploy
npm run db:seed
npm run db:demo:validate
npm run db:academic-flow:validate
```

O seed é transacional e idempotente. Ele cria ou reutiliza a FANS, Engenharia de Software, 4º período, turma noturna, seis disciplinas, seis professores, sete alunos e o coordenador Felipe de Paula. Contas preexistentes têm credenciais e permissões preservadas; correspondências ambíguas cancelam toda a transação. `db:academic-flow:validate` percorre notas, faltas, publicação interdisciplinar e isolamento pela API/Prisma reais dentro de uma transação PostgreSQL revertida ao final.

### Fixture local de QA visual

Defina `VISUAL_QA_PASSWORD` somente no `.env` local e execute `npm run db:visual-qa:fixture`. O comando é idempotente, preserva as credenciais das contas preexistentes e gerencia somente três identidades claramente fictícias (`qa.visual.aluno@example.test`, `qa.visual.professor@example.test` e `qa.visual.coordenador@example.test`). Os cenários sintéticos cobrem pendência, rascunho oculto, zero publicado, parcial, final, faltas de 0/2/4 horários e oferta sem vínculo docente. A senha nunca é impressa pelo comando.
