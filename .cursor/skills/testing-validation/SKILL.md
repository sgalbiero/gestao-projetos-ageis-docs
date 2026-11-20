---
name: testing-validation
description: Executa verificações disponíveis e relata evidências reais e limitações; use para validar uma mudança ou revisar se os critérios de aceite são demonstráveis.
---

# Objetivo e entradas

Relacionar mudança, risco e evidência. Identifique versão, diff, requisito e critérios de aceite; consulte [AGENTS](../../../AGENTS.md), índice e estratégia de validação existentes.

# Procedimento

1. Determine se há código executável, scripts documentais, casos apenas planejados ou simulações. Escolha verificações proporcionais ao que realmente existe.
2. Confira autorização, ambiente, dados e ferramentas antes da execução. Não instale stack nem chame serviços pagos para preencher ausência de implementação.
3. Execute comandos/checks disponíveis; capture resultado, código de saída, versão e limitações sem dados sensíveis.
4. Em documentação, confira destinos de links, IDs, fontes/propostas, status e somas/capacidade quando pertinentes; isso não comprova funcionamento do produto.
5. Em produto/harness disponíveis, teste critérios relevantes e negativas, incluindo dados, acesso e limites aplicáveis. Registre falha e condição de reteste.
6. Atualize o registro de evidência e o estado, distinguindo PASS, FAIL, BLOCKED e NOT_RUN. Só atribua aprovação à pessoa que a concedeu.

# Conclusão

Entregue verificações executadas, resultados, falhas e o que ficou sem prova. Validação estrutural de skills não demonstra que o agente as carrega ou obedece; manter cenários de comportamento pendentes até observar execução real.
