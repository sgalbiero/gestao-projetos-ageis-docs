import { Box, Button, Paper, Stack, Typography } from '@mui/material';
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
      page: 'student-billing',
      title: 'Mensalidades',
      description: 'Cobranças próprias e bolsas aplicadas.',
    },
  ],
  PROFESSOR: [
    {
      page: 'classes',
      title: 'Minhas turmas',
      description: 'Disciplinas, alunos, notas e faltas no mesmo contexto.',
    },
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
        title="Ações principais"
        description="Escolha a área em que deseja trabalhar agora."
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
                <Typography variant="h3">{module.title}</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ flex: 1 }}>
                  {module.description}
                </Typography>
                <Button
                  variant="outlined"
                  onClick={() => {
                    onNavigate(module.page);
                  }}
                >
                  Abrir {module.title}
                </Button>
              </Stack>
            </Paper>
          ))}
        </Box>
      </ContentSection>
    </Stack>
  );
}
