import type { Page } from './AppShell.js';

export interface ModulePageDefinition {
  eyebrow: string;
  title: string;
  description: string;
  actionLabel: string;
  filterLabel: string;
  filterOptions: string[];
  metrics: { label: string; value: string; detail: string; tone?: 'success' | 'warning' }[];
  columns: [string, string, string, string];
  rows: [string, string, string, string][];
  filterValues?: string[];
  form: {
    label: string;
    helper: string;
    validation?: { min: number; max: number };
  };
}

export const modulePages: Partial<Record<Page, ModulePageDefinition>> = {
  'student-results': {
    eyebrow: 'Área do aluno',
    title: 'Notas e resultados',
    description: 'Acompanhe avaliações publicadas e o andamento acadêmico do período.',
    actionLabel: 'Simular consulta detalhada',
    filterLabel: 'Situação',
    filterOptions: ['Todas', 'Parcial', 'Final', 'Pendente'],
    metrics: [
      {
        label: 'Média parcial',
        value: '68,4',
        detail: '4 matérias com publicação',
        tone: 'success',
      },
      { label: 'Avaliações publicadas', value: '11', detail: 'de 16 previstas' },
      { label: 'Pendências', value: '5', detail: 'não contam como zero', tone: 'warning' },
      { label: 'Acima de 60', value: '4/6', detail: 'resultado ainda parcial' },
    ],
    columns: ['Matéria', 'Etapas publicadas', 'Resultado', 'Situação'],
    rows: [
      ['Gestão de Projetos', 'Etapas 1 e 2', '68/100', 'Parcial'],
      ['Economia e Finanças', 'Etapas 1 e 2', '61/100', 'Parcial'],
      ['Matemática Aplicada', 'Todas as etapas', '78/100', 'Final'],
      ['Engenharia de Software', 'Etapa 1', '22/100', 'Pendente'],
      ['Experiência do Usuário', 'Todas as etapas', '84/100', 'Final'],
    ],
    form: { label: 'Matéria para consulta', helper: 'A consulta é local e não altera notas.' },
  },
  'student-attendance': {
    eyebrow: 'Área do aluno',
    title: 'Faltas e frequência',
    description:
      'Consulte faltas próprias por matéria e encontro, sem cálculo automático de reprovação.',
    actionLabel: 'Filtrar período',
    filterLabel: 'Matéria',
    filterOptions: ['Todas', 'Gestão de Projetos', 'Matemática Aplicada', 'Economia e Finanças'],
    metrics: [
      { label: 'Faltas registradas', value: '4', detail: 'horários ausentes' },
      { label: 'Encontros com falta', value: '2', detail: 'no período 2/2026', tone: 'warning' },
      { label: 'Matérias sem faltas', value: '4', detail: 'de 6 matérias', tone: 'success' },
      { label: 'Último registro', value: '18 nov', detail: 'Matemática Aplicada' },
    ],
    columns: ['Data', 'Matéria', 'Horários ausentes', 'Registro'],
    rows: [
      ['18/11/2026', 'Matemática Aplicada', '2 de 4', 'Registrada'],
      ['05/11/2026', 'Economia e Finanças', '2 de 4', 'Registrada'],
      ['29/10/2026', 'Gestão de Projetos', '0 de 4', 'Presença'],
      ['22/10/2026', 'Experiência do Usuário', '0 de 4', 'Presença'],
    ],
    form: {
      label: 'Intervalo demonstrativo',
      helper: 'Escolha um período para aplicar à visualização.',
    },
  },
  'student-notices': {
    eyebrow: 'Área do aluno',
    title: 'Avisos',
    description: 'Central demonstrativa de comunicados acadêmicos e lembretes do período.',
    actionLabel: 'Marcar todos como lidos',
    filterLabel: 'Origem',
    filterOptions: ['Todas', 'Coordenação', 'Professor', 'Instituição'],
    metrics: [
      { label: 'Não lidos', value: '2', detail: 'de 5 avisos', tone: 'warning' },
      { label: 'Acadêmicos', value: '3', detail: 'sobre aulas e avaliações' },
      { label: 'Institucionais', value: '2', detail: 'comunicados gerais' },
      { label: 'Mais recente', value: 'Hoje', detail: 'publicado às 09:20' },
    ],
    columns: ['Assunto', 'Origem', 'Publicação', 'Situação'],
    rows: [
      ['Revisão da Etapa 2', 'Professor', 'Hoje, 09:20', 'Não lido'],
      ['Semana interdisciplinar', 'Coordenação', 'Ontem, 16:40', 'Não lido'],
      ['Atualização do calendário', 'Instituição', '25/11/2026', 'Lido'],
      ['Material complementar', 'Professor', '22/11/2026', 'Lido'],
      ['Atendimento da coordenação', 'Coordenação', '20/11/2026', 'Lido'],
    ],
    form: { label: 'Confirmação', helper: 'A leitura será alterada apenas nesta demonstração.' },
  },
  'professor-grades': {
    eyebrow: 'Área do professor',
    title: 'Lançamento de notas',
    description: 'Revise a grade da turma e simule o salvamento de um rascunho local.',
    actionLabel: 'Novo rascunho',
    filterLabel: 'Etapa',
    filterOptions: ['Todas', 'Etapa 1', 'Etapa 2', 'Etapa 3'],
    metrics: [
      { label: 'Alunos', value: '7', detail: 'turma QA-ES-4N' },
      { label: 'Preenchidas', value: '6', detail: 'Etapa 2' },
      { label: 'Pendente', value: '1', detail: 'requer revisão', tone: 'warning' },
      { label: 'Publicadas', value: '1/3', detail: 'etapas da disciplina', tone: 'success' },
    ],
    columns: ['Aluno', 'Etapa', 'Nota', 'Situação'],
    rows: [
      ['Aluno QA 01', 'Etapa 2', '26,00 / 30', 'Rascunho'],
      ['Aluno QA 02', 'Etapa 2', '24,50 / 30', 'Rascunho'],
      ['Aluno QA 03', 'Etapa 2', '—', 'Pendente'],
      ['Aluno QA 04', 'Etapa 2', '28,00 / 30', 'Rascunho'],
    ],
    form: {
      label: 'Nota demonstrativa',
      helper: 'Informe um valor entre 0 e 30. Nada será persistido.',
      validation: { min: 0, max: 30 },
    },
  },
  'professor-attendance': {
    eyebrow: 'Área do professor',
    title: 'Controle de faltas',
    description: 'Faça a chamada visual da turma e confira registros anteriores.',
    actionLabel: 'Abrir chamada de hoje',
    filterLabel: 'Situação',
    filterOptions: ['Todos', 'Presentes', 'Com falta', 'Não registrado'],
    metrics: [
      { label: 'Alunos', value: '7', detail: 'turma QA-ES-4N' },
      { label: 'Presentes', value: '5', detail: 'chamada atual', tone: 'success' },
      { label: 'Com falta', value: '1', detail: '2 de 4 horários', tone: 'warning' },
      { label: 'Não registrado', value: '1', detail: 'aguardando chamada' },
    ],
    columns: ['Aluno', 'Presença', 'Horários', 'Situação'],
    rows: [
      ['Aluno QA 01', 'Presente', '4 de 4', 'Confirmado'],
      ['Aluno QA 02', 'Parcial', '2 de 4', 'Com falta'],
      ['Aluno QA 03', 'Presente', '4 de 4', 'Confirmado'],
      ['Aluno QA 04', '—', '—', 'Não registrado'],
    ],
    filterValues: ['Presentes', 'Com falta', 'Presentes', 'Não registrado'],
    form: {
      label: 'Data do encontro',
      helper: 'A chamada simulada vale apenas até sair desta sessão.',
    },
  },
  'coordinator-courses': {
    eyebrow: 'Área da coordenação',
    title: 'Curso e turmas',
    description: 'Visão consolidada do curso, das turmas e dos vínculos docentes.',
    actionLabel: 'Ver composição da turma',
    filterLabel: 'Período',
    filterOptions: ['Todos', '2/2026', '1/2026'],
    metrics: [
      { label: 'Turmas ativas', value: '4', detail: 'Engenharia de Software' },
      { label: 'Alunos vinculados', value: '126', detail: 'dados de demonstração' },
      { label: 'Disciplinas ofertadas', value: '22', detail: 'no período 2/2026' },
      { label: 'Vínculos completos', value: '21/22', detail: '1 requer atenção', tone: 'warning' },
    ],
    columns: ['Turma', 'Período', 'Alunos', 'Situação'],
    rows: [
      ['ES-2-MANHÃ', '2º período', '34 alunos', 'Ativa'],
      ['ES-4-NOTURNO', '4º período', '32 alunos', 'Ativa'],
      ['ES-6-NOTURNO', '6º período', '29 alunos', 'Ativa'],
      ['ES-8-MANHÃ', '8º período', '31 alunos', 'Atenção'],
    ],
    filterValues: ['2/2026', '2/2026', '2/2026', '2/2026'],
    form: { label: 'Turma', helper: 'Selecione uma turma para abrir a composição demonstrativa.' },
  },
  'coordinator-results': {
    eyebrow: 'Área da coordenação',
    title: 'Acompanhamento de notas',
    description: 'Acompanhe publicações e pendências das turmas sob sua responsabilidade.',
    actionLabel: 'Gerar lembrete local',
    filterLabel: 'Situação',
    filterOptions: ['Todas', 'Em dia', 'Pendente', 'Atenção'],
    metrics: [
      { label: 'Publicação', value: '78%', detail: 'etapas previstas' },
      { label: 'Em dia', value: '17', detail: 'disciplinas', tone: 'success' },
      { label: 'Pendentes', value: '4', detail: 'aguardando publicação', tone: 'warning' },
      { label: 'Sem lançamento', value: '1', detail: 'requer acompanhamento' },
    ],
    columns: ['Disciplina', 'Turma', 'Publicação', 'Situação'],
    rows: [
      ['Gestão de Projetos', 'ES-4-NOTURNO', '2 de 3 etapas', 'Em dia'],
      ['Matemática Aplicada', 'ES-4-NOTURNO', '3 de 3 etapas', 'Em dia'],
      ['Arquitetura de Software', 'ES-6-NOTURNO', '1 de 3 etapas', 'Pendente'],
      ['Estágio Supervisionado', 'ES-8-MANHÃ', '0 de 3 etapas', 'Atenção'],
    ],
    form: {
      label: 'Mensagem de lembrete',
      helper: 'A confirmação visual não envia mensagens reais.',
    },
  },
  'admin-academic': {
    eyebrow: 'Administração',
    title: 'Estrutura acadêmica',
    description: 'Consulte a organização demonstrativa de cursos, períodos, turmas e ofertas.',
    actionLabel: 'Simular novo cadastro',
    filterLabel: 'Tipo',
    filterOptions: ['Todos', 'Curso', 'Turma', 'Período letivo', 'Disciplina'],
    metrics: [
      { label: 'Cursos ativos', value: '3', detail: 'catálogo acadêmico' },
      { label: 'Turmas', value: '12', detail: 'no período 2/2026' },
      { label: 'Ofertas', value: '64', detail: 'disciplinas vinculadas' },
      { label: 'Pendências', value: '2', detail: 'vínculos incompletos', tone: 'warning' },
    ],
    columns: ['Código', 'Estrutura', 'Vínculo', 'Situação'],
    rows: [
      ['ES', 'Engenharia de Software', '8 períodos', 'Ativo'],
      ['ES-4-N', 'Turma do 4º período', '32 alunos', 'Ativa'],
      ['2/2026', 'Período letivo', '64 ofertas', 'Ativo'],
      ['ARQ-06', 'Arquitetura de Software', 'Professor pendente', 'Atenção'],
    ],
    filterValues: ['Curso', 'Turma', 'Período letivo', 'Disciplina'],
    form: {
      label: 'Nome do cadastro',
      helper: 'A ação demonstra validação sem alterar a estrutura real.',
    },
  },
  'admin-reports': {
    eyebrow: 'Administração',
    title: 'Acompanhamento',
    description: 'Monitore contas, vínculos acadêmicos e eventos de auditoria da demonstração.',
    actionLabel: 'Exportar visão local',
    filterLabel: 'Categoria',
    filterOptions: ['Todas', 'Conta', 'Vínculo', 'Auditoria'],
    metrics: [
      { label: 'Contas ativas', value: '184', detail: 'todos os perfis', tone: 'success' },
      { label: 'Alunos', value: '152', detail: '82,6% das contas' },
      { label: 'Alertas', value: '3', detail: 'requerem conferência', tone: 'warning' },
      { label: 'Eventos hoje', value: '27', detail: 'auditoria demonstrativa' },
    ],
    columns: ['Evento', 'Contexto', 'Horário', 'Resultado'],
    rows: [
      ['Conta criada', 'Aluno QA 14', 'Hoje, 10:42', 'Sucesso'],
      ['Vínculo atualizado', 'Turma ES-4-N', 'Hoje, 09:15', 'Sucesso'],
      ['Oferta sem docente', 'ARQ-06', 'Ontem, 17:20', 'Atenção'],
      ['Acesso bloqueado', 'Conta QA 09', 'Ontem, 15:02', 'Revisar'],
    ],
    filterValues: ['Conta', 'Vínculo', 'Auditoria', 'Auditoria'],
    form: {
      label: 'Nome do relatório',
      helper: 'A exportação é apenas uma confirmação visual local.',
    },
  },
  'finance-billing': {
    eyebrow: 'Área financeira',
    title: 'Mensalidades',
    description: 'Acompanhe cobranças inteiramente fictícias e simule confirmações locais.',
    actionLabel: 'Simular confirmação',
    filterLabel: 'Situação',
    filterOptions: ['Todas', 'Em aberto', 'Confirmada', 'Isenta por bolsa'],
    metrics: [
      { label: 'Competência', value: 'Nov/26', detail: 'dados fictícios' },
      { label: 'Em aberto', value: '18', detail: 'R$ 21.420,00 fictícios', tone: 'warning' },
      { label: 'Confirmadas', value: '121', detail: 'confirmações simuladas', tone: 'success' },
      { label: 'Isentas', value: '13', detail: 'por bolsa demonstrativa' },
    ],
    columns: ['Aluno', 'Competência', 'Valor fictício', 'Situação'],
    rows: [
      ['Aluno QA 01', 'Novembro/2026', 'R$ 1.190,00', 'Em aberto'],
      ['Aluno QA 02', 'Novembro/2026', 'R$ 0,00', 'Isenta por bolsa'],
      ['Aluno QA 03', 'Novembro/2026', 'R$ 892,50', 'Confirmada'],
      ['Aluno QA 04', 'Novembro/2026', 'R$ 1.190,00', 'Em aberto'],
    ],
    form: {
      label: 'Referência da mensalidade',
      helper: 'Nenhum pagamento real será processado ou persistido.',
    },
  },
  'finance-scholarships': {
    eyebrow: 'Área financeira',
    title: 'Bolsas e benefícios',
    description: 'Consulte benefícios fictícios e experimente uma concessão sem persistência.',
    actionLabel: 'Simular benefício',
    filterLabel: 'Percentual',
    filterOptions: ['Todos', '100%', '50%', '25%'],
    metrics: [
      { label: 'Beneficiários', value: '31', detail: 'dados fictícios' },
      { label: 'Bolsas integrais', value: '13', detail: '100% demonstrativo' },
      { label: 'Bolsas parciais', value: '18', detail: '25% ou 50%' },
      { label: 'Em análise', value: '4', detail: 'sem efeito financeiro', tone: 'warning' },
    ],
    columns: ['Aluno', 'Curso', 'Benefício', 'Situação'],
    rows: [
      ['Aluno QA 02', 'Engenharia de Software', '100%', 'Vigente'],
      ['Aluno QA 05', 'Engenharia de Software', '50%', 'Vigente'],
      ['Aluno QA 08', 'Administração', '25%', 'Vigente'],
      ['Aluno QA 11', 'Sistemas de Informação', '50%', 'Em análise'],
    ],
    form: {
      label: 'Percentual demonstrativo',
      helper: 'Use um valor de 1 a 100. Nenhum benefício real será concedido.',
      validation: { min: 1, max: 100 },
    },
  },
  'finance-reports': {
    eyebrow: 'Área financeira',
    title: 'Acompanhamento financeiro',
    description: 'Visão demonstrativa dos indicadores e pendências do fluxo financeiro fictício.',
    actionLabel: 'Gerar resumo local',
    filterLabel: 'Curso',
    filterOptions: ['Todos', 'Engenharia de Software', 'Administração', 'Sistemas de Informação'],
    metrics: [
      { label: 'Cobranças', value: '152', detail: 'competência Nov/26' },
      {
        label: 'Confirmação',
        value: '79,6%',
        detail: '121 confirmações fictícias',
        tone: 'success',
      },
      { label: 'Benefícios', value: '31', detail: 'vigentes na demonstração' },
      { label: 'Pendências', value: '5', detail: 'para conferência', tone: 'warning' },
    ],
    columns: ['Curso', 'Cobranças', 'Confirmação', 'Situação'],
    rows: [
      ['Engenharia de Software', '64', '82%', 'Em dia'],
      ['Administração', '48', '77%', 'Acompanhar'],
      ['Sistemas de Informação', '40', '80%', 'Em dia'],
      ['Cadastros incompletos', '5', '—', 'Pendente'],
    ],
    form: {
      label: 'Título do resumo',
      helper: 'O resumo é exibido localmente e não gera arquivo contábil.',
    },
  },
};
