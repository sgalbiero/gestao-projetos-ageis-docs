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
        description={`${subject.code} · Acompanhe seu desempenho e consulte os conteúdos acadêmicos da matéria.`}
      />
      <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
        <Chip label="Vínculo ativo" color="success" />
        {subject.classGroup && (
          <Chip label={`Turma ${subject.classGroup.code}`} variant="outlined" />
        )}
        <Chip label={`${String(subject.schedules.length)} horário(s)`} variant="outlined" />
      </Stack>

      <ContentSection
        title="Seu desempenho"
        description="Expanda as etapas para conferir as notas. O histórico de faltas abre sem sair da matéria."
        compact
      >
        <SubjectAcademicRecord offeringId={subject.offeringId} subjectName={subject.name} />
      </ContentSection>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, .8fr) minmax(0, 1.2fr)' },
          gap: 3,
        }}
      >
        <ContentSection title="Professor" compact>
          <Typography color="text.secondary">
            {subject.professors.map((professor) => professor.name).join(', ') || 'Não informado'}
          </Typography>
        </ContentSection>
        <ContentSection title="Agenda semanal" compact>
          <Stack spacing={1}>
            {subject.schedules.length ? (
              subject.schedules.map((schedule) => (
                <Paper
                  key={`${String(schedule.weekday)}-${schedule.startsAt}`}
                  variant="outlined"
                  sx={{ p: 1.5 }}
                >
                  <Typography variant="body2">
                    {weekdayNames[schedule.weekday]} · {schedule.startsAt} às {schedule.endsAt}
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
        </ContentSection>
      </Box>

      <Alert severity="info">
        Somente registros publicados entram na nota acumulada. Itens pendentes nunca aparecem como
        nota zero.
      </Alert>
    </Stack>
  );
}
