import { useCallback, useEffect, useState } from 'react';
import { Alert, Chip, Divider, Stack, Typography } from '@mui/material';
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

export function SubjectAcademicRecord({ offeringId }: { offeringId: string }) {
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
  return (
    <Stack spacing={2} sx={{ mt: 2 }}>
      <Divider />
      <Typography variant="subtitle1">Notas publicadas</Typography>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1}
        useFlexGap
        sx={{ flexWrap: 'wrap' }}
      >
        {record.grades.map((grade) => (
          <Chip
            key={grade.component}
            variant="outlined"
            color={grade.status === 'PUBLISHED' ? 'primary' : 'default'}
            label={`${labels[grade.component]}: ${grade.status === 'PUBLISHED' ? `${String(grade.score)}/${String(grade.maximum)}` : 'Ainda não publicada'}`}
          />
        ))}
      </Stack>
      <Alert severity={record.total.status === 'FINAL' ? 'success' : 'info'}>
        {record.total.status === 'PENDING'
          ? 'Nenhuma nota foi publicada.'
          : `${record.total.status === 'FINAL' ? 'Resultado final' : 'Resultado parcial'}: ${String(record.total.score)}/100. Mínimo de referência: 60.`}
      </Alert>
      <Typography variant="subtitle1">Faltas</Typography>
      <Typography variant="body2" color="text.secondary">
        Total: {record.attendance.totalAbsences}{' '}
        {record.attendance.totalAbsences === 1 ? 'falta' : 'faltas'}.
      </Typography>
      {record.attendance.entries.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          Nenhuma falta registrada.
        </Typography>
      ) : (
        record.attendance.entries.map((entry) => (
          <Typography key={entry.id} variant="body2" color="text.secondary">
            {new Date(`${entry.occurredOn}T12:00:00`).toLocaleDateString('pt-BR')} —{' '}
            {entry.absenceUnits} de {entry.meetingUnits} horários
          </Typography>
        ))
      )}
    </Stack>
  );
}
