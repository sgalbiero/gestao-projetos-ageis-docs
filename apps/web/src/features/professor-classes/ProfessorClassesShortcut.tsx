import { Button, Typography } from '@mui/material';

import { ContentSection } from '../../shared/layout/ContentSection.js';

export function ProfessorClassesShortcut({
  role,
  onOpen,
}: {
  role: 'PROFESSOR' | 'COORDINATOR';
  onOpen: () => void;
}) {
  return (
    <ContentSection
      title={role === 'COORDINATOR' ? 'Coordenação acadêmica' : 'Turmas e lançamentos'}
      description={
        role === 'COORDINATOR'
          ? 'Consulte as turmas do curso e publique a Prova F interdisciplinar.'
          : 'Consulte seus vínculos e registre notas ou faltas dos alunos.'
      }
      accent
      action={
        <Button variant="contained" onClick={onOpen}>
          {role === 'COORDINATOR' ? 'Abrir coordenação' : 'Abrir minhas turmas'}
        </Button>
      }
    >
      <Typography color="text.secondary">
        Os lançamentos ficam disponíveis somente nas disciplinas vinculadas ao seu perfil.
      </Typography>
    </ContentSection>
  );
}
