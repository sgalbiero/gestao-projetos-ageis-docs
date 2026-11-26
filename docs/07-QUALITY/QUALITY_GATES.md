# Critérios de entrada, conclusão e gates de qualidade

> Identificador: DOC-032 | Versão: 0.1 | Status: DRAFT | Atualização: 2026-11-25

## Definition of Ready

Uma tarefa de implementação só inicia quando:

- objetivo, escopo e IDs de requisito/caso estão identificados;
- aceite inclui sucesso, negativa e exceções relevantes;
- decisões protegidas necessárias estão aprovadas;
- contratos, dados fictícios e dependências estão disponíveis ou explicitamente bloqueados;
- impacto em módulos, dados, segurança, UI, testes e operação foi analisado;
- arquivos/áreas permitidos e responsável humano de revisão/aceite estão definidos;
- comandos e ambiente de verificação são conhecidos;
- não há conflito documental não resolvido que mude o comportamento.

Item ausente gera `BLOCKED` apenas para o comportamento dependente; documentação, teste planejado e trabalho independente podem prosseguir.

## Definition of Done

Uma entrega só é concluída quando:

- todos os critérios aplicáveis foram demonstrados;
- arquitetura, invariantes, contratos e permissões no backend foram respeitados;
- estados de interface, erros, concorrência/repetição e acessibilidade pertinentes foram tratados;
- não há duplicação desnecessária ou dependência injustificada;
- testes unitários, integração/API, autorização, regressão e segurança aplicáveis passaram;
- lint/build/análise configurados passaram sem desativação oportunista;
- nenhum segredo/dado pessoal real foi incluído;
- migrations/rollback/observabilidade foram tratados quando aplicável;
- documentação, registro e evidências foram atualizados;
- zero falha crítica aberta; riscos e limitações estão explícitos;
- aceite humano exigido foi registrado para a versão/diff correto.

Código escrito ou tela visualmente pronta, isoladamente, não satisfaz Done.

## Gates

| Gate | Evidência obrigatória | Bloqueadores |
| --- | --- | --- |
| G0 — Especificação pronta | DoR, decisões e rastreabilidade | Regra/contrato protegido sem aprovação |
| G1 — Mudança local | Diff, testes de módulo, lint/build e revisão do escopo | Falha funcional, arquitetura/invariante violada |
| G2 — Integração segura | API/persistência, negativas, abuso, concorrência, auditoria e regressão | Falha crítica de acesso, integridade ou exposição |
| G3 — Candidato a release | E2E aplicável, RNFs aceitos, dependências, backup/rollback, observabilidade | Teste aplicável omitido, recuperação não demonstrada |
| G4 — Liberação | Aprovador nominal, versão, ambiente, plano e monitoramento | Autorização ausente ou risco crítico aberto |

Os gates de R0/R1/R2 em [VALIDATION](VALIDATION.md) continuam válidos para os incrementos acadêmicos e devem ser cruzados com G0–G4.

## Revisão técnica

O revisor confere: requisito e alternativas; impacto; imports/dependências; regra no lugar correto; autorização por recurso; validação/mass assignment; transação/concorrência/idempotência; erros/logs; acessibilidade/estados; testes e qualidade das asserções; migrations/compatibilidade; segredos; documentação. Achado tem prioridade, evidência, impacto, condição de correção e reteste.

## Regressão e rastreabilidade

| Capacidade | Regressão mínima quando afetada |
| --- | --- |
| Sessão/acesso | Quatro perfis, sessão inválida/desabilitada e troca de IDs |
| Faltas | Individual, lote atômico, total, correção e vínculo |
| Notas | Pendência/zero, limites 25/30/35/10, publicação e compartilhamento interdisciplinar |
| Financeiro | Redução, isenção, confirmação única, negativas e histórico |
| UI compartilhada | Loading/empty/error/forbidden/success/conflict, teclado e responsividade |
| Operação | Build, migration, backup/restore e rollback quando aplicável |

Cada evidência liga requisito → decisão/regra → tarefa → implementação/diff → teste → resultado. Enquanto não existir código, a coluna implementação permanece `N/A — não implementado`, nunca `PASS`.

## Dados de teste

Usar somente dados fictícios reconhecíveis, mínimos e reproduzíveis. Fixtures não contêm credencial real, CPF, endereço, contato ou dado acadêmico/financeiro de pessoa real. Cenários incluem contas de todos os perfis, dois alunos para isolamento, professor vinculado/não vinculado, estados financeiros e conflitos de versão. Seed de demonstração é separado de migration e não mascara ausência de persistência.

Histórico: 2026-11-25 — DoR, DoD, gates, revisão, regressão, rastreabilidade e dados de teste consolidados.
