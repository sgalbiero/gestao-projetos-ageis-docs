import { Alert, Box, Button, Chip, Divider, Paper, Stack, Typography } from '@mui/material';
import type { Identity } from '@gestao/shared';

import type { Page } from '../../app/AppShell.js';
import { ContentSection } from '../../shared/layout/ContentSection.js';

const modules: Record<Identity['role'], { page: Page; title: string; description: string }[]> = {
  ADMIN: [
    { page: 'admin-accounts', title: 'Contas de alunos', description: 'Criar e vincular alunos.' },
    {
      page: 'admin-academic',
      title: 'Estrutura acadêmica',
      description: 'Cursos, períodos e turmas.',
    },
    {
      page: 'admin-reports',
      title: 'Acompanhamento',
      description: 'Contas, vínculos e auditoria.',
    },
    {
      page: 'admin-scholarships',
      title: 'Bolsas',
      description: 'Concessão por curso ou mensalidade.',
    },
  ],
  STUDENT: [
    { page: 'subjects', title: 'Matérias', description: 'Disciplinas, horários e docentes.' },
    {
      page: 'student-results',
      title: 'Notas',
      description: 'Pendências, parciais e resultado final.',
    },
    {
      page: 'student-attendance',
      title: 'Faltas',
      description: 'Resumo e histórico por disciplina.',
    },
    {
      page: 'student-notices',
      title: 'Avisos',
      description: 'Comunicados e lembretes demonstrativos.',
    },
    {
      page: 'student-billing',
      title: 'Mensalidades',
      description: 'Cobranças próprias e bolsas aplicadas.',
    },
  ],
  PROFESSOR: [
    { page: 'classes', title: 'Minhas turmas', description: 'Turmas, disciplinas e alunos.' },
    { page: 'professor-grades', title: 'Notas', description: 'Rascunho, revisão e publicação.' },
    { page: 'professor-attendance', title: 'Faltas', description: 'Chamada, lote e correções.' },
  ],
  COORDINATOR: [
    {
      page: 'coordinator-courses',
      title: 'Curso e turmas',
      description: 'Visão geral do curso coordenado.',
    },
    { page: 'coordinator-results', title: 'Notas', description: 'Acompanhamento da publicação.' },
    {
      page: 'coordinator-interdisciplinary',
      title: 'Nota interdisciplinar',
      description: 'Turma, revisão e publicação autorizada.',
    },
  ],
  FINANCE: [
    {
      page: 'finance-billing',
      title: 'Mensalidades',
      description: 'Cobranças e confirmações fictícias.',
    },
    { page: 'finance-reports', title: 'Acompanhamento', description: 'Indicadores e pendências.' },
  ],
};

const homeData: Record<
  Identity['role'],
  { metrics: [string, string][]; activities: [string, string][] }
> = {
  STUDENT: {
    metrics: [
      ['6', 'matérias ativas'],
      ['68,4', 'média parcial'],
      ['4', 'faltas registradas'],
    ],
    activities: [
      ['Nota publicada', 'Matemática Aplicada · ontem'],
      ['Novo aviso', 'Semana interdisciplinar · hoje'],
    ],
  },
  PROFESSOR: {
    metrics: [
      ['3', 'turmas vinculadas'],
      ['21', 'alunos'],
      ['2', 'lançamentos pendentes'],
    ],
    activities: [
      ['Rascunho salvo', 'Gestão de Projetos · hoje'],
      ['Chamada registrada', 'Turma ES-4-N · ontem'],
    ],
  },
  COORDINATOR: {
    metrics: [
      ['4', 'turmas ativas'],
      ['78%', 'notas publicadas'],
      ['4', 'pendências'],
    ],
    activities: [
      ['Interdisciplinar revisada', 'Turma ES-4-N · hoje'],
      ['Vínculo acompanhado', 'Arquitetura · ontem'],
    ],
  },
  ADMIN: {
    metrics: [
      ['184', 'contas ativas'],
      ['12', 'turmas'],
      ['3', 'alertas de cadastro'],
    ],
    activities: [
      ['Conta criada', 'Aluno QA 14 · hoje'],
      ['Catálogo consultado', 'Período 2/2026 · hoje'],
    ],
  },
  FINANCE: {
    metrics: [
      ['152', 'mensalidades fictícias'],
      ['79,6%', 'confirmações'],
      ['31', 'benefícios'],
    ],
    activities: [
      ['Confirmação simulada', 'Aluno QA 03 · hoje'],
      ['Benefício revisado', 'Aluno QA 11 · ontem'],
    ],
  },
};

export function RoleModulesOverview({
  role,
  onNavigate,
}: {
  role: Identity['role'];
  onNavigate: (page: Page) => void;
}) {
  return (
    <Stack spacing={3}>
      <Alert severity="info" icon={false}>
        <strong>Demonstração:</strong> indicadores e atividades abaixo usam dados sintéticos de QA.
      </Alert>
      <Box
        sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' }, gap: 2 }}
      >
        {homeData[role].metrics.map(([value, label]) => (
          <Paper
            key={label}
            variant="outlined"
            sx={{ p: 2.5, borderTop: 4, borderTopColor: 'secondary.main' }}
          >
            <Typography variant="h4">{value}</Typography>
            <Typography color="text.secondary">{label}</Typography>
          </Paper>
        ))}
      </Box>
      <ContentSection
        title="Atividade recente"
        description="Movimentações sintéticas para apoiar a navegação da demonstração."
      >
        <Stack divider={<Divider flexItem />}>
          {homeData[role].activities.map(([title, detail]) => (
            <Stack
              key={title}
              direction="row"
              spacing={2}
              sx={{ py: 1.5, justifyContent: 'space-between' }}
            >
              <Typography sx={{ fontWeight: 700 }}>{title}</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'right' }}>
                {detail}
              </Typography>
            </Stack>
          ))}
        </Stack>
      </ContentSection>
      <ContentSection
        title="Módulos disponíveis"
        description="Entre em uma área para navegar pelo fluxo demonstrável."
        accent
      >
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))' },
            gap: 2,
          }}
        >
          {modules[role].map((module) => (
            <Paper key={module.page} variant="outlined" sx={{ p: 2.5 }}>
              <Stack spacing={1.5} sx={{ height: '100%' }}>
                <Stack direction="row" sx={{ justifyContent: 'space-between', gap: 1 }}>
                  <Typography variant="h3">{module.title}</Typography>
                  <Chip size="small" label="Navegável" color="primary" variant="outlined" />
                </Stack>
                <Typography variant="body2" color="text.secondary" sx={{ flex: 1 }}>
                  {module.description}
                </Typography>
                <Button
                  variant="outlined"
                  onClick={() => {
                    onNavigate(module.page);
                  }}
                >
                  Explorar módulo: {module.title}
                </Button>
              </Stack>
            </Paper>
          ))}
        </Box>
      </ContentSection>
    </Stack>
  );
}
