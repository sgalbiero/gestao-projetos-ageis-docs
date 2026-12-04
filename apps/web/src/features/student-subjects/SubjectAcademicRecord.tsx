import { useCallback, useEffect, useState } from 'react';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Alert,
  Box,
  Button,
  CardActionArea,
  Chip,
  Divider,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  LinearProgress,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import type { AcademicRecordResponse } from '@gestao/shared';
import { loadAcademicRecord } from '../../services/student-subjects-api.js';
import { userMessage } from '../../shared/errors/user-message.js';
import { StatusPanel } from '../../shared/states/StatusPanel.js';

const labels = {
  STAGE_1: 'Etapa 1',
  STAGE_2: 'Etapa 2',
  INTERDISCIPLINARY: 'Prova F',
  STAGE_3: 'Etapa 3',
} as const;

const gradeComposition = {
  STAGE_1: [
    { label: 'Atividade em sala', maximum: 5 },
    { label: 'Prova', maximum: 15 },
    { label: 'Interdisciplinar', maximum: 5 },
  ],
  STAGE_2: [
    { label: 'Atividade em sala', maximum: 5 },
    { label: 'Prova', maximum: 15 },
    { label: 'Interdisciplinar', maximum: 10 },
  ],
  INTERDISCIPLINARY: [{ label: 'Prova F interdisciplinar', maximum: 10 }],
  STAGE_3: [
    { label: 'Atividade em sala', maximum: 10 },
    { label: 'Prova', maximum: 25 },
  ],
} as const;

interface SubjectAcademicRecordProps {
  offeringId: string;
  subjectName: string;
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
  const content = (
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
        {detail} {onClick ? 'Ver histórico →' : ''}
      </Typography>
    </Stack>
  );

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
      {onClick ? (
        <CardActionArea
          onClick={onClick}
          aria-label={`${label}: ${value}. ${detail}`}
          sx={{
            height: '100%',
            minHeight: { xs: 156, sm: 132 },
            p: { xs: 1.75, sm: 2.5 },
            textAlign: 'left',
          }}
        >
          {content}
        </CardActionArea>
      ) : (
        <Box
          sx={{
            minHeight: { xs: 156, sm: 132 },
            p: { xs: 1.75, sm: 2.5 },
          }}
        >
          {content}
        </Box>
      )}
    </Paper>
  );
}

function GradeCard({
  grade,
  position,
}: {
  grade: AcademicRecordResponse['grades'][number];
  position: number;
}) {
  const published = grade.status === 'PUBLISHED';
  const scorePercentage = published ? (Number(grade.score) / grade.maximum) * 100 : 0;
  const composition = gradeComposition[grade.component];
  const label = labels[grade.component];
  const detailsId = `${grade.component.toLowerCase()}-details`;
  const summaryId = `${grade.component.toLowerCase()}-summary`;
  return (
    <Accordion
      component="li"
      disableGutters
      sx={{
        minWidth: 0,
        border: 1,
        borderColor: grade.component === 'INTERDISCIPLINARY' ? 'secondary.main' : 'divider',
        bgcolor: grade.component === 'INTERDISCIPLINARY' ? 'secondary.light' : 'background.paper',
        borderRadius: '12px !important',
        overflow: 'hidden',
        boxShadow: 'none',
        '&::before': { display: 'none' },
      }}
    >
      <AccordionSummary
        id={summaryId}
        aria-controls={detailsId}
        expandIcon={
          <Typography component="span" aria-hidden="true" sx={{ fontSize: '1.35rem' }}>
            ⌄
          </Typography>
        }
        sx={{
          px: { xs: 1.75, sm: 2.25 },
          py: 0.75,
          minHeight: 76,
          '& .MuiAccordionSummary-content': { my: 1, minWidth: 0 },
        }}
      >
        <Stack
          direction="row"
          spacing={1.5}
          sx={{ alignItems: 'center', width: '100%', minWidth: 0 }}
        >
          <Box
            aria-hidden="true"
            sx={{
              display: 'grid',
              placeItems: 'center',
              width: 36,
              height: 36,
              flex: '0 0 auto',
              borderRadius: 2,
              bgcolor: grade.component === 'INTERDISCIPLINARY' ? 'secondary.main' : 'primary.light',
              color:
                grade.component === 'INTERDISCIPLINARY' ? 'secondary.contrastText' : 'primary.dark',
              fontWeight: 800,
            }}
          >
            {position}
          </Box>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant="subtitle1">{label}</Typography>
            <Typography variant="caption" color="text.secondary">
              Toque para {published ? 'conferir a nota' : 'ver a situação'}
            </Typography>
          </Box>
          <Stack spacing={0.5} sx={{ alignItems: 'flex-end', flex: '0 0 auto' }}>
            <Chip
              size="small"
              color={published ? 'success' : 'default'}
              label={published ? 'Publicada' : 'Pendente'}
            />
            <Typography variant="body2" sx={{ fontWeight: 800 }}>
              {published
                ? `${String(grade.score)}/${String(grade.maximum)}`
                : `—/${String(grade.maximum)}`}
            </Typography>
          </Stack>
        </Stack>
      </AccordionSummary>
      <AccordionDetails
        id={detailsId}
        aria-labelledby={summaryId}
        sx={{ px: { xs: 1.75, sm: 2.25 }, pt: 0, pb: 2.25 }}
      >
        <Divider sx={{ mb: 2 }} />
        <Stack spacing={1.5}>
          <Stack
            direction="row"
            spacing={1}
            useFlexGap
            sx={{ alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' }}
          >
            <Box>
              <Typography variant="overline" color="text.secondary">
                Nota da etapa
              </Typography>
              <Typography variant="h4" component="p" sx={{ fontWeight: 800 }}>
                {published ? String(grade.score) : '—'}{' '}
                <Typography component="span" color="text.secondary">
                  de {String(grade.maximum)} pontos
                </Typography>
              </Typography>
            </Box>
            {published && (
              <Typography variant="body2" color="text.secondary">
                {scorePercentage.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}% da etapa
              </Typography>
            )}
          </Stack>
          <Typography variant="caption" color="text.secondary">
            {grade.component === 'INTERDISCIPLINARY'
              ? 'Nota única aplicada a todas as matérias do período.'
              : published && grade.publishedAt
                ? `Publicada em ${new Date(grade.publishedAt).toLocaleDateString('pt-BR')}`
                : 'Ainda não entra no total geral.'}
          </Typography>
          <LinearProgress
            variant="determinate"
            value={scorePercentage}
            aria-label={`${label}: ${published ? `${String(grade.score)} de ${String(grade.maximum)}` : 'nota pendente'}`}
            sx={{ height: 7, borderRadius: 999 }}
          />
          <Typography variant="subtitle2">
            {published && grade.breakdown ? 'Pontos por atividade' : 'Composição máxima da etapa'}
          </Typography>
          <Box
            aria-label={`${published && grade.breakdown ? 'Pontos por atividade' : 'Composição máxima'} de ${label}`}
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: '1fr',
                md: `repeat(${String(composition.length)}, minmax(0, 1fr))`,
              },
              gap: 1,
            }}
          >
            {composition.map((item, index) => {
              const obtained = grade.breakdown
                ? index === 0
                  ? grade.breakdown.classroomActivity
                  : index === 1
                    ? grade.breakdown.exam
                    : grade.breakdown.interdisciplinary
                : null;
              return (
                <Box
                  key={item.label}
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: 1,
                    px: 1.25,
                    py: 0.75,
                    borderRadius: 1.5,
                    bgcolor: 'action.hover',
                  }}
                >
                  <Typography variant="caption" color="text.secondary">
                    {item.label}
                  </Typography>
                  <Typography variant="caption" sx={{ fontWeight: 800, whiteSpace: 'nowrap' }}>
                    {obtained === null
                      ? `até ${String(item.maximum)} pts`
                      : `${String(obtained)}/${String(item.maximum)} pts`}
                  </Typography>
                </Box>
              );
            })}
          </Box>
        </Stack>
      </AccordionDetails>
    </Accordion>
  );
}

export function SubjectAcademicRecord({ offeringId, subjectName }: SubjectAcademicRecordProps) {
  const [record, setRecord] = useState<AcademicRecordResponse>();
  const [error, setError] = useState<string>();
  const [attempt, setAttempt] = useState(0);
  const [attendanceOpen, setAttendanceOpen] = useState(false);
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

  const gradeOrder = ['STAGE_1', 'STAGE_2', 'INTERDISCIPLINARY', 'STAGE_3'] as const;
  const orderedGrades = gradeOrder.flatMap((component) =>
    record.grades.filter((grade) => grade.component === component),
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
          onClick={() => {
            setAttendanceOpen(true);
          }}
        />
        <MetricCard
          label="Total geral"
          value={`${String(record.total.score)}/${String(record.total.maximum)}`}
          detail={`${resultLabel}.`}
          tone="primary"
          onClick={undefined}
        />
      </Box>

      <Divider />
      <Box>
        <Typography variant="h3" component="h2">
          Notas por etapa
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          Expanda uma etapa para conferir a nota publicada e sua composição máxima. A Prova F é
          interdisciplinar e aparece entre as etapas 2 e 3.
        </Typography>
      </Box>
      <Stack
        component="ol"
        aria-label="Notas por etapa"
        spacing={1.5}
        sx={{ p: 0, m: 0, listStyle: 'none' }}
      >
        {orderedGrades.map((grade, index) => (
          <GradeCard key={grade.component} grade={grade} position={index + 1} />
        ))}
      </Stack>
      <Alert severity={record.total.status === 'FINAL' ? 'success' : 'info'}>
        {record.total.status === 'PENDING'
          ? 'Nenhuma nota foi publicada. Itens pendentes não contam como zero.'
          : `${resultLabel}: ${String(record.total.score)}/100. Mínimo de referência: ${String(record.total.minimum)}.`}
      </Alert>

      <Dialog
        open={attendanceOpen}
        onClose={() => {
          setAttendanceOpen(false);
        }}
        aria-labelledby="attendance-dialog-title"
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle id="attendance-dialog-title">Faltas em {subjectName}</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2}>
            <Box>
              <Typography variant="overline" color="text.secondary">
                Total de faltas
              </Typography>
              <Typography variant="h3" component="p">
                {String(record.attendance.totalAbsences)}{' '}
                <Typography component="span" color="text.secondary">
                  {record.attendance.totalAbsences === 1 ? 'horário ausente' : 'horários ausentes'}
                </Typography>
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
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => {
              setAttendanceOpen(false);
            }}
          >
            Fechar
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
