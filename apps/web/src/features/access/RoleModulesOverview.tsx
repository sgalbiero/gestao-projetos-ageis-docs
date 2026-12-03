import { Box, Button, Chip, Paper, Stack, Typography } from '@mui/material';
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
      page: 'coordinator-interdisciplinary',
      title: 'Prova F interdisciplinar',
      description: 'Turma, revisão e publicação autorizada.',
    },
  ],
  FINANCE: [
    {
      page: 'finance-billing',
      title: 'Mensalidades',
      description: 'Cobranças e confirmações fictícias.',
    },
  ],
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
      <ContentSection
        title="Módulos disponíveis"
        description="Entre em uma área integrada e coberta pelos testes do sistema."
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
