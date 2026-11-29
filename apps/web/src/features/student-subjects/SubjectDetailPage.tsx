import { Alert, Box, Button, Chip, Paper, Stack, Typography } from '@mui/material';
import type { StudentSubjectsResponse } from '@gestao/shared';

import { ContentSection } from '../../shared/layout/ContentSection.js';
import { PageHeader } from '../../shared/layout/PageHeader.js';
import { SubjectAcademicRecord } from './SubjectAcademicRecord.js';

const weekdayNames: Record<number, string> = {
  1: 'Segunda-feira',
  2: 'Terça-feira',
  3: 'Quarta-feira',
  4: 'Quinta-feira',
  5: 'Sexta-feira',
  6: 'Sábado',
  7: 'Domingo',
};

export function SubjectDetailPage({
  subject,
  onBack,
}: {
  subject: StudentSubjectsResponse[number];
  onBack: () => void;
}) {
  return (
    <Stack spacing={3}>
      <Button variant="text" onClick={onBack} sx={{ alignSelf: 'flex-start' }}>
        ← Voltar para matérias
      </Button>
      <PageHeader
        eyebrow={`Matérias · ${subject.term.code}`}
        title={subject.name}
        description={`${subject.code} · Consulte dados acadêmicos, notas publicadas e faltas desta matéria.`}
      />
      <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
        <Chip label="Vínculo ativo" color="success" />
        {subject.classGroup && (
          <Chip label={`Turma ${subject.classGroup.code}`} variant="outlined" />
        )}
        <Chip label={`${String(subject.schedules.length)} horário(s)`} variant="outlined" />
      </Stack>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, .8fr) minmax(0, 1.2fr)' },
          gap: 3,
        }}
      >
        <Stack spacing={3}>
          <ContentSection title="Docentes e horários" compact>
            <Stack spacing={2}>
              <div>
                <Typography variant="subtitle2">Professor</Typography>
                <Typography color="text.secondary">
                  {subject.professors.map((professor) => professor.name).join(', ') ||
                    'Não informado'}
                </Typography>
              </div>
              <div>
                <Typography variant="subtitle2">Agenda semanal</Typography>
                <Stack spacing={1} sx={{ mt: 1 }}>
                  {subject.schedules.length ? (
                    subject.schedules.map((schedule) => (
                      <Paper
                        key={`${String(schedule.weekday)}-${schedule.startsAt}`}
                        variant="outlined"
                        sx={{ p: 1.5 }}
                      >
                        <Typography variant="body2">
                          {weekdayNames[schedule.weekday]} · {schedule.startsAt} às{' '}
                          {schedule.endsAt}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {String(schedule.minutes)} minutos
                        </Typography>
                      </Paper>
                    ))
                  ) : (
                    <Typography color="text.secondary">Horário não informado.</Typography>
                  )}
                </Stack>
              </div>
            </Stack>
          </ContentSection>
          <Alert severity="info">
            Os registros acadêmicos abaixo vêm da API existente; itens ainda não publicados aparecem
            como pendentes, nunca como nota zero.
          </Alert>
        </Stack>
        <ContentSection
          title="Notas e faltas"
          description="Registros publicados para sua matrícula nesta oferta."
          compact
        >
          <SubjectAcademicRecord offeringId={subject.offeringId} />
        </ContentSection>
      </Box>
    </Stack>
  );
}
