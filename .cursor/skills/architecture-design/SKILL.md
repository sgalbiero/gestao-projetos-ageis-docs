---
name: architecture-design
description: Prepara alternativas de arquitetura e ADRs com impactos em dados, interfaces, operação e custos; use para proposta estrutural antes da fundação.
---

# Objetivo e pré-requisitos

Produzir proposta revisável a partir de requisitos e restrições identificados. Não presume arquitetura, banco, linguagem ou harness específicos.

# Documentação necessária

Consulte [AGENTS](../../../AGENTS.md) e índice; leia apenas requisitos, decisões, plano e custos pertinentes à mudança. Verifique evidência de aprovação em vez de inferir pelo tempo verbal.

# Procedimento

1. Liste requisitos direcionadores, confiança/dados, capacidade da equipe e decisões já aprovadas.
2. Compare opções suficientes para decidir, incluindo reuso e solução simples quando aplicáveis. Explique esforço, custo, manutenção e limitações.
3. Desenhe componentes, limites de acesso, ambientes e fluxo de dados. Se houver IA na engenharia, desenhe esse fluxo separadamente do produto.
4. Descreva contratos lógicos, falhas, isolamento, estado e recuperação; não converta contrato proposto em API pública implementada.
5. Registre ADR com contexto, alternativas, recomendação, consequências, estado, papel responsável e evidência de aprovação ainda ausente ou existente.
6. Reconcile requisitos, tarefas, avaliações e custos; registre o que pode avançar enquanto escolhas aguardam o grupo.

# Conclusão e limites

Entregue diagrama, proposta e impacto que outra pessoa consiga revisar. Pare antes de implementar decisão protegida sem aprovação, conforme a governança do projeto. O template continua agnóstico; escolhas pertencem ao produto específico. Não confunda diagrama ou arquivo de instrução com sistema em execução.
