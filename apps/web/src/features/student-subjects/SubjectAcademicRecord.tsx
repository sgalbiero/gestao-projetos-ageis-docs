import { useCallback, useEffect, useState } from 'react';
import { Alert, Box, CardActionArea, Chip, Divider, Paper, Stack, Typography } from '@mui/material';
import type { AcademicRecordResponse } from '@gestao/shared';
import { loadAcademicRecord } from '../../services/student-subjects-api.js';
import { userMessage } from '../../shared/errors/user-message.js';
import { StatusPanel } from '../../shared/states/StatusPanel.js';

const labels = {
  STAGE_1: 'Etapa 1',
  STAGE_2: 'Etapa 2',
  INTERDISCIPLINARY: 'Interdisciplinar',
  STAGE_3: 'Etapa 3',
} as const;

type RecordView = 'overview' | 'grades' | 'attendance';

interface SubjectAcademicRecordProps {
  offeringId: string;
  subjectName: string;
  view?: RecordView;
  onOpenGrades?: () => void;
  onOpenAttendance?: () => void;
}

function MetricCard({
  label,
  value,
  detail,
  tone,
  onClick,
}: {
  label: string;
  value: string;
  detail: string;
  tone: 'primary' | 'warning';
  onClick: (() => void) | undefined;
}) {
  return (
    <Paper
      variant="outlined"
      sx={{
        height: '100%',
        overflow: 'hidden',
        borderColor: tone === 'primary' ? 'primary.main' : 'warning.main',
        bgcolor: tone === 'primary' ? 'primary.light' : 'warning.light',
      }}
    >
      <CardActionArea
        onClick={onClick}
        disabled={!onClick}
        aria-label={onClick ? `${label}: ${value}. ${detail}` : undefined}
        sx={{
          height: '100%',
          minHeight: { xs: 156, sm: 132 },
          p: { xs: 1.75, sm: 2.5 },
          textAlign: 'left',
          '&.Mui-disabled': { opacity: 1 },
        }}
      >
        <Stack spacing={0.5}>
          <Typography
            variant="overline"
            noWrap
            sx={{
              color: `${tone}.dark`,
              fontSize: { xs: '0.675rem', sm: '0.75rem' },
              fontWeight: 800,
              letterSpacing: { xs: '0.045em', sm: '0.08em' },
              lineHeight: 1.35,
            }}
          >
            {label}
          </Typography>
          <Typography
            variant="h4"
            component="p"
            sx={{
              color: `${tone}.dark`,
              fontSize: { xs: '1.55rem', sm: '2.125rem' },
              fontWeight: 800,
            }}
          >
            {value}
          </Typography>
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ fontSize: { xs: '0.78rem', sm: '0.875rem' }, lineHeight: 1.45 }}
          >
            {detail} {onClick ? 'Abrir detalhes →' : ''}
          </Typography>
        </Stack>
      </CardActionArea>
    </Paper>
  );
}

function GradeCard({ grade }: { grade: AcademicRecordResponse['grades'][number] }) {
  const published = grade.status === 'PUBLISHED';
  return (
    <Paper variant="outlined" sx={{ p: 2, minWidth: 0 }}>
      <Stack spacing={1.5}>
        <Stack direction="row" spacing={1} sx={{ justifyContent: 'space-between' }}>
          <Typography variant="subtitle1">{labels[grade.component]}</Typography>
          <Chip
            size="small"
            color={published ? 'success' : 'default'}
            label={published ? 'Publicada' : 'Pendente'}
          />
        </Stack>
        <Box>
          <Typography component="span" variant="h4" sx={{ fontWeight: 800 }}>
            {published ? String(grade.score) : '—'}
          </Typography>
          <Typography component="span" color="text.secondary">
            {' '}
            / {String(grade.maximum)} pontos
          </Typography>
        </Box>
        <Typography variant="caption" color="text.secondary">
          {published && grade.publishedAt
            ? `Publicada em ${new Date(grade.publishedAt).toLocaleDateString('pt-BR')}`
            : 'Ainda não entra no total acumulado.'}
        </Typography>
      </Stack>
    </Paper>
  );
}

export function SubjectAcademicRecord({
  offeringId,
  subjectName,
  view = 'overview',
  onOpenGrades,
  onOpenAttendance,
}: SubjectAcademicRecordProps) {
  const [record, setRecord] = useState<AcademicRecordResponse>();
  const [error, setError] = useState<string>();
  const [attempt, setAttempt] = useState(0);
  const refresh = useCallback(() => {
    setRecord(undefined);
    setError(undefined);
    setAttempt((value) => value + 1);
  }, []);
  useEffect(() => {
    let active = true;
    void loadAcademicRecord(offeringId)
      .then((value) => {
        if (active) setRecord(value);
      })
      .catch((reason: unknown) => {
        if (active) setError(userMessage(reason));
      });
    return () => {
      active = false;
    };
  }, [attempt, offeringId]);
  if (error)
    return (
      <StatusPanel
        state="error"
        title="Não foi possível carregar notas e faltas."
        description={error}
        actionLabel="Tentar novamente"
        onAction={refresh}
      />
    );
  if (!record)
    return (
      <StatusPanel
        state="loading"
        title="Carregando notas e faltas"
        description="Consultando os registros publicados."
      />
    );

  const regularGrades = record.grades.filter((grade) => grade.component !== 'INTERDISCIPLINARY');
  const interdisciplinaryGrade = record.grades.find(
    (grade) => grade.component === 'INTERDISCIPLINARY',
  );
  const resultLabel =
    record.total.status === 'FINAL'
      ? 'Resultado final'
      : record.total.status === 'PARTIAL'
        ? 'Resultado parcial'
        : 'Nenhuma nota publicada';

  return (
    <Stack spacing={3} sx={{ mt: 1 }}>
      <Box
        aria-label={`Resumo acadêmico de ${subjectName}`}
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr 1fr', sm: 'repeat(2, minmax(0, 1fr))' },
          gap: { xs: 1.5, sm: 2 },
        }}
      >
        <MetricCard
          label="Total de faltas"
          value={String(record.attendance.totalAbsences)}
          detail={record.attendance.totalAbsences === 1 ? 'horário ausente.' : 'horários ausentes.'}
          tone="warning"
          onClick={view === 'attendance' ? undefined : onOpenAttendance}
        />
        <MetricCard
          label="Nota acumulada"
          value={`${String(record.total.score)}/${String(record.total.maximum)}`}
          detail={`${resultLabel}.`}
          tone="primary"
          onClick={view === 'grades' ? undefined : onOpenGrades}
        />
      </Box>

      {view !== 'attendance' && (
        <>
          <Divider />
          <Box>
            <Typography variant="h3" component="h2">
              Atividades avaliativas e provas
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              Notas publicadas nas etapas regulares da matéria.
            </Typography>
          </Box>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, minmax(0, 1fr))' },
              gap: 2,
            }}
          >
            {regularGrades.map((grade) => (
              <GradeCard key={grade.component} grade={grade} />
            ))}
          </Box>
          <Box>
            <Typography variant="h3" component="h2">
              Interdisciplinar
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, mb: 2 }}>
              Nota única interdisciplinar publicada para a turma.
            </Typography>
            {interdisciplinaryGrade && <GradeCard grade={interdisciplinaryGrade} />}
          </Box>
          <Alert severity={record.total.status === 'FINAL' ? 'success' : 'info'}>
            {record.total.status === 'PENDING'
              ? 'Nenhuma nota foi publicada. Itens pendentes não contam como zero.'
              : `${resultLabel}: ${String(record.total.score)}/100. Mínimo de referência: ${String(record.total.minimum)}.`}
          </Alert>
        </>
      )}

      {view === 'attendance' && (
        <>
          <Divider />
          <Box>
            <Typography variant="h3" component="h2">
              Histórico de faltas
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              Registros de horários ausentes nesta matéria.
            </Typography>
          </Box>
          {record.attendance.entries.length === 0 ? (
            <StatusPanel
              state="empty"
              title="Nenhuma falta registrada."
              description="Não há horários ausentes publicados para esta matéria."
            />
          ) : (
            <Stack component="ul" spacing={1.5} sx={{ p: 0, m: 0, listStyle: 'none' }}>
              {record.attendance.entries.map((entry) => (
                <Paper component="li" key={entry.id} variant="outlined" sx={{ p: 2 }}>
                  <Stack
                    direction={{ xs: 'column', sm: 'row' }}
                    spacing={1}
                    sx={{ justifyContent: 'space-between' }}
                  >
                    <Typography sx={{ fontWeight: 700 }}>
                      {new Date(`${entry.occurredOn}T12:00:00`).toLocaleDateString('pt-BR')}
                    </Typography>
                    <Typography color="text.secondary">
                      {entry.absenceUnits} de {entry.meetingUnits}{' '}
                      {entry.absenceUnits === 1 ? 'horário ausente' : 'horários ausentes'}
                    </Typography>
                  </Stack>
                </Paper>
              ))}
            </Stack>
          )}
        </>
      )}
    </Stack>
  );
}
