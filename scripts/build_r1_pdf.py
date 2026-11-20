"""Gera síntese incremental da R1; não executa produto ou harness."""
from pathlib import Path
from xml.sax.saxutils import escape
from reportlab.pdfgen import canvas
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak, Flowable
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_LEFT

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'output/pdf/R1_Plataforma_Estudantil.pdf'
OUT.parent.mkdir(parents=True, exist_ok=True)
styles = getSampleStyleSheet()
styles.add(ParagraphStyle(name='BodyR1', fontName='Helvetica', fontSize=10, leading=14, spaceAfter=8, textColor=colors.HexColor('#243247')))
styles.add(ParagraphStyle(name='SmallR1', fontName='Helvetica', fontSize=8, leading=11, spaceAfter=6, textColor=colors.HexColor('#334155')))
styles.add(ParagraphStyle(name='TitleR1', fontName='Helvetica-Bold', fontSize=25, leading=29, spaceAfter=18, textColor=colors.HexColor('#153B72')))
styles.add(ParagraphStyle(name='HeadR1', fontName='Helvetica-Bold', fontSize=16, leading=20, spaceAfter=14, textColor=colors.HexColor('#153B72')))
story=[]
def p(text, small=False): return Paragraph(text, styles['SmallR1' if small else 'BodyR1'])
def para(text, small=False): story.append(p(text,small))
def head(text): story.append(Paragraph(text,styles['HeadR1']))
def table(rows,widths):
    data=[[p(escape(str(c)),True) for c in row] for row in rows]
    t=Table(data,colWidths=widths,hAlign='LEFT',repeatRows=1)
    t.setStyle(TableStyle([('BACKGROUND',(0,0),(-1,0),colors.HexColor('#E7EFFA')),('VALIGN',(0,0),(-1,-1),'TOP'),('LINEBELOW',(0,0),(-1,0),1,colors.HexColor('#9EB7D8')),('LINEBELOW',(0,1),(-1,-1),.35,colors.HexColor('#D7DFE9')),('LEFTPADDING',(0,0),(-1,-1),7),('RIGHTPADDING',(0,0),(-1,-1),7),('TOPPADDING',(0,0),(-1,-1),7),('BOTTOMPADDING',(0,0),(-1,-1),7)]))
    story.extend([t,Spacer(1,12)])
def newpage(): story.append(PageBreak())
class Diagram(Flowable):
    def __init__(self, labels): Flowable.__init__(self);self.labels=labels;self.width=495;self.height=82
    def draw(self):
        n=len(self.labels);w=(495-(n-1)*14)/n
        for i,label in enumerate(self.labels):
            x=i*(w+14);self.canv.setFillColor(colors.HexColor('#EDF3FC'));self.canv.setStrokeColor(colors.HexColor('#537BAF'));self.canv.roundRect(x,17,w,52,6,fill=1)
            self.canv.setFillColor(colors.HexColor('#153B72'));self.canv.setFont('Helvetica-Bold',8)
            lines=label.split('|')
            for j,line in enumerate(lines):self.canv.drawCentredString(x+w/2,49-j*12,line)
            if i<n-1:
                self.canv.line(x+w,43,x+w+12,43);self.canv.line(x+w+9,46,x+w+12,43);self.canv.line(x+w+9,40,x+w+12,43)

story.append(Paragraph('Plataforma estudantil',styles['TitleR1']))
head('R1 - Arquitetura e planejamento inicial')
para('<b>19 de novembro de 2026 | Versão para revisão acadêmica</b>')
para('Piloto acadêmico funcional para consulta e gerenciamento de faltas, notas e mensalidades. Quatro perfis de acesso: aluno, professor, financeiro e administrador. Pagamentos são fictícios; operações, persistência, autorização e auditoria deverão funcionar.')
table([['Integrantes','Forma de atuação'],['Vinicius Eduardo','Atuação conjunta'],['Pedro Wincler','Atuação conjunta'],['João Augusto','Atuação conjunta'],['Júlio Martins','Atuação conjunta']],[240,255])
para('O grupo informou que trabalhará em conjunto, sem cargos individuais fixos. Produto/FDE, Engenharia de IA, Software e Plataforma/Qualidade são frentes compartilhadas; responsáveis por tarefa e aceite ainda serão acordados.')
para('<b>Decisões aprovadas pelo solicitante:</b> caminho A, direção visual, divisão dos cadastros, faltas por aula com lote atômico, publicação explícita, benefícios não cumulativos e engenharia sequencial. Registro canônico: R1_APPROVED_DECISIONS.md, R1-DEC01 a R1-DEC08.')
para('<b>Estado real:</b> documentação e planejamento. Não há aplicação/harness executáveis nem testes de produto realizados. A baseline de esforço/custo é preliminar para os refinamentos aprovados. Os quatro registros individuais de pré-game ainda não foram fornecidos.')
para('Entrega incremental conforme registro da aula de 19/11. O dossiê completo e as evidências evoluem nas próximas entregas; esta versão não representa homologação institucional ou liberação de produto.',True)
newpage();head('1. Escopo, regras e aceites')
table([['Módulo','Regra e resultado esperado'],['R01 - Faltas','Professor autorizado lança por aula, individualmente ou em lote. Lote válido é gravado por inteiro; erro impede gravação. Aluno consulta apenas os próprios registros e totais. Correções auditadas.'],['R02 - Notas','Professor cria avaliações autorizadas, revisa e publica em até sete dias corridos da prova. Atraso identificado e publicação tardia auditada permitida. Pendência difere de zero.'],['R03 - Mensalidades','Admin concede bolsas por curso ou competência. Aplica-se a maior redução elegível, sem acumulação. Financeiro confirma pagamento fictício; aluno consulta. Bolsa de 100% resulta em Isento por bolsa, sem recebimento.']],[110,385])
table([['Componente','Máximo','Exemplo'],['Etapa 1','25','15'],['Etapa 2','30','18'],['Interdisciplinar, entre etapas 2 e 3','10','6'],['Etapa 3','35','21'],['Total / mínimo por nota','100 / 60','60']],[315,90,90])
para('A interdisciplinar tem uma nota única aplicada a todas as disciplinas do período. A soma por disciplina usa essa nota uma vez. A distribuição 30/30/40 pesquisada anteriormente foi substituída pela orientação direta do usuário.')
para('Exemplos negativos: rejeitar 26/25, 36/35 e 11/10; impedir consulta de dados de outro aluno e mutação por professor sem vínculo. Resultado parcial não significa reprovação final. Recuperação, arredondamento e frequência final dependem de detalhamento.')
para('<b>Fora do recorte:</b> gateway, pagamentos reais, boletos automáticos, notificações externas, aplicativo nativo e IA ao estudante. Reprovação automática por frequência fica fora até confirmar a política.')
newpage();head('2. Arquitetura da aplicação')
story.append(Diagram(['Quatro perfis|Navegador','React / JS|Material UI','Node / Express|Regras e acesso','PostgreSQL|Dados e auditoria']))
para('<b>Direção aprovada:</b> aplicação web responsiva; um backend com módulos lógicos de identidade/cadastros, acadêmico e financeiro. Componentes gratuitos necessários, tema claro institucional, azul/cinza/branco, fonte do sistema e menu recolhível.')
table([['Limite / componente','Responsabilidade'],['Navegador','Apresentação, entrada de dados e feedback. Não determina permissões nem acessa o banco diretamente.'],['Servidor','Resolve identidade/vínculos, valida entradas e autoriza cada recurso/operação. Alteração e auditoria consistentes; repetição de confirmação sem duplicar efeito.'],['Dados','Usuários/perfis, cursos/períodos, disciplinas/turmas e vínculos, avaliações/notas, faltas, benefícios, mensalidades e auditoria. Modelo físico ainda será detalhado.'],['Avaliação interdisciplinar','Avaliação transversal e nota compartilhada por aluno/período; associação às disciplinas, sem cópias independentes. Responsável por publicar/corrigir a prova ainda a definir.'],['Ambientes','Desenvolvimento e demonstração com dados fictícios; executor isolado. Local de hospedagem e configuração exata ainda não escolhidos.']],[115,380])
para('Admin cria contas e mantém cadastros/vínculos; professor mantém avaliações autorizadas; financeiro mantém cobranças/confirmações. Um perfil por conta e uma instituição fictícia no piloto. Sem cadastro público; primeiro admin por bootstrap controlado.')
para('Reuso: biblioteca UI + composições de navegação, cabeçalho, filtros, tabelas, formulários e estados. Catálogo com código canônico e exemplos; componentes acadêmicos/financeiros específicos. Versões, payloads, sessão, senha/reset, retenção e exclusão ainda precisam de contrato.')
newpage();head('3. Arquitetura da engenharia com IA')
story.append(Diagram(['Pessoa + spec|Tarefa e aceite','Harness H02|Estado e limites','M01 / M02|Plano e execução','Testes + M03|Revisão e aceite']))
para('Abordagem aprovada: planejamento e execução sequenciais, execução isolada, testes determinísticos e revisão seletiva por risco. Um terceiro modelo não precisa participar de toda tarefa; revisão de LLM não comprova correção nem libera release.')
table([['Decisão','Escolha e consequência'],['ADR-001','Extensão mínima local do Deep Agents SDK (H02) como referência de planejamento. Reutiliza capacidades; controles externos e compatibilidade ainda devem ser demonstrados.'],['ADR-002','Três modelos distintos: M01 planeja, M02 executa e M03 revisa por risco. Papéis aprovados; IDs/provedores continuam candidatos sujeitos a política, disponibilidade e avaliação.'],['ADR-003','Ferramentas restritas, checkpoints, limites de execução e revisão humana. Falha crítica impede integração/liberação.'],['ADR-004','Caminho A aprovado: React/JS + Material UI Community, Node/Express e PostgreSQL. Laravel/Filament e shadcn/ui permanecem alternativas não selecionadas.']],[100,395])
table([['Candidato documentado','Papel','USD / milhão entrada-saída'],['OpenAI gpt-6.1-terra','M01 planejamento','1 / 5'],['Anthropic claude-sonnet-5-5','M02 execução','2 / 10'],['Google gemini-3.5-flash-lite','M03 revisão','0,30 / 2,50']],[245,120,130])
para('Preços são os catálogos registrados na pesquisa de 19/11/2026, não cobrança observada. Nenhuma API foi chamada pelo projeto. Confirmar IDs, conta, versões, política de dados e preços antes de usar. Não há contratação autorizada por este aceite.',True)
newpage();head('4. Contrato operacional e verificação')
table([['Bloco','Desenho a demonstrar antes de executar'],['Entrada/contexto','Tarefa e requisitos, versão/base da spec, aceite, caminhos permitidos, dados fictícios, decisões aplicáveis e limites. Contexto mínimo por tarefa.'],['Estado/retomada','Checkpoint com etapa, tentativas, versões, diff e saldos. Retomar somente após conferir base/spec e aprovações; não reiniciar orçamento.'],['Permissões','M01/M03 somente leitura. M02 altera checkout isolado e executa ferramentas permitidas. Segredos fora do contexto e do Git. Sandbox real ainda não demonstrada.'],['Sequência','Preflight, plano M01, escopo revisado, patch M02, testes, M03 por risco e revisão/aceite humanos. Sem paralelismo automático.'],['Limites propostos','15 min e USD 1 por tarefa; piloto USD 10. Chamada até 120 s; até 6 chamadas, 2 tentativas totais e 80k/20k tokens globais por tarefa. Tetos não são gasto previsto.'],['Falhas','Timeout/erro somente repete se houver saldo e sem mutação incerta. Conflito, segredo, segurança, orçamento ou incompatibilidade: interromper e investigar. Sem troca automática de fornecedor.'],['Verificação','Testes de regra, isolamento, auditoria, concorrência e falhas; seis ensaios de triagem dos modelos planejados. Evidência com esperado/observado e limites.'],['Recuperação','Patch não aceito não é integrado. Rollback de código para versão validada quando compatível; restauração/migração/exclusão conforme procedimento humano aprovado.']],[105,390])
para('O contrato é desenho operacional. Aprovar a abordagem não comprova ferramentas, sandbox, custo ou qualidade. Chamadas pagas e dados/provedores dependem das políticas aplicáveis. Para a R1, testes e simulação estão claramente separados de execução real.')
newpage();head('5. Equipe, capacidade e releases')
para('Vinicius Eduardo, Pedro Wincler, João Augusto e Júlio Martins atuarão em conjunto. Não foram atribuídos cargos individuais. A R1 registra frentes compartilhadas; liderança por tarefa e responsável pelo aceite ainda serão acordados.')
table([['Frente didática','Horas da baseline','Taxa fictícia'],['Produto / FDE','32','R$ 140/h'],['Engenharia de IA','38','R$ 160/h'],['Software / integrações','40','R$ 110/h'],['Plataforma / qualidade','38','R$ 130/h'],['Total / capacidade','148 / 160','Quatro pessoas x 10 h x 4 semanas']],[245,120,130])
para('A antiga matriz supunha um titular por frente. Com atuação conjunta, é necessário reconciliar a carga nominal. Divisão igual ilustrativa: 37 h por integrante em quatro semanas, 9,25 h/semana; é proposta de distribuição, não compromisso individual nem trabalho medido.')
table([['Release do produto','Janela simulada / objetivo','Baseline'],['R0 - Base','S1: arquitetura, ambiente, acesso e harness mínimo; fluxo vertical fictício verificável','37 h / R$ 5.481,62'],['R1 - Piloto','S2: faltas utilizáveis, autorização e feedback do público fictício','37 h / R$ 5.515,83'],['R2 - Recorte','S3-S4: notas e mensalidades integradas, correções e preparação operacional','74 h / R$ 10.997,08']],[95,285,115])
para('Gates: casos aplicáveis aprovados, zero falha crítica de acesso/finanças/dados, revisão humana e recuperação preparada. Público e aprovador nominal ainda serão definidos. Os refinamentos de lote, publicação, bolsas e interdisciplinar exigem revisão de escopo/esforço; 148 h não comprovam suficiência.')
para('Datas acadêmicas: R1 em 19/11; R2 e R3 em 26/11; R4 em 03/12. As quatro semanas simuladas do produto não são automaticamente esse intervalo. Fonte: registro da aula.',True)
newpage();head('6. Custos e viabilidade - baseline preliminar')
table([['Componente','Construção'],['Pessoas: horas por frente x taxa','R$ 19.900,00'],['IA: 80 chamadas, 812k entrada e 198k saída','R$ 15,83'],['Infraestrutura do cenário anterior','R$ 79,20'],['Base','R$ 19.995,03'],['Reserva financeira de 10%','R$ 1.999,50'],['Construção com reserva','R$ 21.994,53']],[345,150])
table([['Operação posterior, cenário anterior','Valor'],['Mensal: 5 h de suporte/manutenção + VM/backup','R$ 699,20'],['Três meses de operação','R$ 2.097,60'],['Construção + três meses','R$ 24.092,13'],['Construção com 50% mais tokens','R$ 22.003,23']],[345,150])
para('Premissas: USD 1 = R$ 5,50, hipótese de simulação; preços de catálogo registrados em 19/11. Tributos/spread de compra não cotados. VM/backup do cenário anterior não foram contratados e a suficiência não foi medida. A escolha de stack não aprovou hospedagem ou orçamento.')
para('Fórmulas: pessoas = soma das horas por frente x taxa; API = tokens de entrada/1 milhão x preço + saída/1 milhão x preço; total = base x 1,10. Reexecuções já incluídas no volume; não aplicar outro fator de retry. Fonte editável: planning.json e planning_report.py.')
para('<b>Limite material:</b> estes valores preservam a baseline anterior. O novo recorte e a atuação conjunta requerem reestimativa e reconciliação nominal. Não há economia de IA medida, custo novo aprovado nem garantia de caber em 148 h. Taxas são didáticas, não fatura do usuário.')
para('Fontes do catálogo: <link href="https://developers.openai.com/api/docs/models/gpt-6.1-terra">OpenAI</link>; <link href="https://platform.claude.com/docs/en/about-claude/pricing">Claude</link>; <link href="https://aistudio.google.com/docs/pricing">Gemini</link>; <link href="https://www.digitalocean.com/pricing/droplets">Droplets</link>; <link href="https://docs.digitalocean.com/products/backups/details/pricing/">Backup</link>. Condições e limitações completas em COSTS.md e MODEL_HARNESS_SELECTION.md.',True)
newpage();head('7. Evidências, mudança e próximos passos')
table([['Verificação planejada','Resultado esperado / responsável humano'],['Produto: faltas','Somar lançamentos corretos; lote inválido sem gravação parcial / frente Software'],['Produto: notas','25/30/35 + 10; nota única interdisciplinar consistente; pendência diferente de zero / Software e Produto'],['Produto: financeiro','Maior benefício, isenção sem recebimento, confirmação manual sem duplicação / Software e Produto'],['Autorização: aluno','Tentativa de acessar outro aluno não retorna dados / Plataforma e Software'],['Autorização: professor','Sem vínculo ou desabilitado não altera recurso / Plataforma e Software'],['Harness: timeout','Interrompe e preserva estado/saldo, sem integrar patch / IA e Plataforma'],['Harness: orçamento','Saldo insuficiente impede chamada/mutação / IA e Plataforma'],['Rastreabilidade','Requisito, tarefa, patch e teste vinculados; sem teste inventado / Produto e revisão conjunta']],[155,340])
para('Todos os casos de produto/harness permanecem NOT_RUN. Foram executadas apenas checagens documentais: links, IDs, metadados, cálculos e hashes das fontes. A simulação T05 descreve falha hipotética de filtro por aluno, bloqueio, correção e reteste planejado; não é execução observada.')
para('Evento hipotético +50% tokens: construção passa de R$ 21.994,53 a R$ 22.003,23 na mesma baseline. O exemplo de tarefa pode exceder o teto de entrada; reduzir contexto com critério ou interromper, sem aumentar limite automaticamente. Indisponibilidade de executor: parar e replanejar, sem fallback não homologado.')
para('<b>Pendências declaradas:</b> quatro registros reais de pré-game (até meia página por integrante, duas fontes aplicadas); responsáveis por tarefa/aceite; carga nominal e reestimativa; responsável por publicar/corrigir a interdisciplinar; contratos, versões e políticas de dados; ambiente e testes efetivos.')
para('Fontes: Parte 1 DOCX; briefing Parte 2 PDF (p. 3-9); registro de aula 19/11; decisões do solicitante nesta conversa; documentação primária de <link href="https://mui.com/material-ui/getting-started/">Material UI</link>, <link href="https://mui.com/x/introduction/licensing/">MUI X</link> e <link href="https://docs.langchain.com/oss/python/deepagents/overview">Deep Agents</link>. Rastreabilidade completa nos documentos do repositório.',True)

def footer(c,doc):
    c.setStrokeColor(colors.HexColor('#D5DEEC'));c.line(50,47,545,47)
    c.setFillColor(colors.HexColor('#64748B'));c.setFont('Helvetica',8)
    c.drawString(50,33,'R1 | Plataforma estudantil | 19/11/2026 | Revisão acadêmica')
    c.drawRightString(545,33,str(doc.page))
SimpleDocTemplate(str(OUT),pagesize=(595.28,841.89),rightMargin=50,leftMargin=50,topMargin=48,bottomMargin=62,title='R1 - Plataforma estudantil',author='Grupo de trabalho').build(story,onFirstPage=footer,onLaterPages=footer)
print('PDF gerado em output/pdf/R1_Plataforma_Estudantil.pdf')
