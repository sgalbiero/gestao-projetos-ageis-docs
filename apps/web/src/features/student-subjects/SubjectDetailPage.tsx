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

type SubjectView = 'overview' | 'grades' | 'attendance';

export function SubjectDetailPage({
  subject,
  view = 'overview',
  onBack,
  onOpenGrades,
  onOpenAttendance,
}: {
  subject: StudentSubjectsResponse[number];
  view?: SubjectView;
  onBack: () => void;
  onOpenGrades: () => void;
  onOpenAttendance: () => void;
}) {
  const focusedView = view !== 'overview';
  const title =
    view === 'grades'
      ? `Notas de ${subject.name}`
      : view === 'attendance'
        ? `Faltas em ${subject.name}`
        : subject.name;

  return (
    <Stack spacing={3}>
      <Button variant="text" onClick={onBack} sx={{ alignSelf: 'flex-start' }}>
        {focusedView ? '← Voltar para a matéria' : '← Voltar para matérias'}
      </Button>
      <PageHeader
        eyebrow={`${focusedView ? subject.name : 'Matérias'} · ${subject.term.code}`}
        title={title}
        description={
          view === 'grades'
            ? 'Confira a nota acumulada e cada avaliação publicada nesta matéria.'
            : view === 'attendance'
              ? 'Consulte o total e o histórico de horários ausentes nesta matéria.'
              : `${subject.code} · Acompanhe seu desempenho e consulte os conteúdos acadêmicos da matéria.`
        }
      />
      <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
        <Chip label="Vínculo ativo" color="success" />
        {subject.classGroup && (
          <Chip label={`Turma ${subject.classGroup.code}`} variant="outlined" />
        )}
        <Chip label={`${String(subject.schedules.length)} horário(s)`} variant="outlined" />
      </Stack>

      <ContentSection
        title={
          view === 'grades'
            ? 'Detalhamento das notas'
            : view === 'attendance'
              ? 'Detalhamento das faltas'
              : 'Seu desempenho'
        }
        description={
          focusedView
            ? 'Consulte os registros publicados desta matéria.'
            : 'Os totalizadores levam diretamente ao detalhamento de notas ou faltas.'
        }
        compact
      >
        <SubjectAcademicRecord
          offeringId={subject.offeringId}
          subjectName={subject.name}
          view={view}
          onOpenGrades={onOpenGrades}
          onOpenAttendance={onOpenAttendance}
        />
      </ContentSection>

      {!focusedView && (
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
      )}

      {!focusedView && (
        <Alert severity="info">
          Somente registros publicados entram na nota acumulada. Itens pendentes nunca aparecem como
          nota zero.
        </Alert>
      )}
    </Stack>
  );
}
