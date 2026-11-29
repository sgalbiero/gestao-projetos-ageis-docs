import { Button, Typography } from '@mui/material';

import { ContentSection } from '../../shared/layout/ContentSection.js';

interface StudentSubjectsShortcutProps {
  onOpen: () => void;
}

export function StudentSubjectsShortcut({ onOpen }: StudentSubjectsShortcutProps) {
  return (
    <ContentSection
      title="Suas matérias"
      description="Consulte as disciplinas vinculadas ao seu período em uma página dedicada."
      action={
        <Button variant="contained" onClick={onOpen}>
          Acessar matérias
        </Button>
      }
      accent
    >
      <Typography color="text.secondary">
        Abra uma matéria para consultar professor, turma, horários, notas publicadas e faltas.
      </Typography>
    </ContentSection>
  );
}
