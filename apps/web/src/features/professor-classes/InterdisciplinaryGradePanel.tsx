import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  FormControlLabel,
  MenuItem,
  Stack,
  Switch,
  TextField,
  Typography,
} from '@mui/material';
import type { ProfessorClassesResponse } from '@gestao/shared';

import { saveInterdisciplinaryGrade } from '../../services/academic-entry-api.js';
import { ApiError } from '../../services/http-client.js';
import { userMessage } from '../../shared/errors/user-message.js';

type ClassItem = ProfessorClassesResponse[number];

export function InterdisciplinaryGradePanel({
  classGroup,
  onRefresh,
}: {
  classGroup: ClassItem;
  onRefresh: () => Promise<void>;
}) {
  const [studentId, setStudentId] = useState(classGroup.students[0]?.enrollmentId ?? '');
  const [draft, setDraft] = useState({ sourceKey: '', score: '', date: '', publish: true });
  const [feedback, setFeedback] = useState<{ severity: 'success' | 'error'; message: string }>();
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [conflict, setConflict] = useState(false);
  const reloadButtonRef = useRef<HTMLButtonElement>(null);
  const saveButtonRef = useRef<HTMLButtonElement>(null);
  const currentGrade = classGroup.interdisciplinaryGrades.find(
    (item) => item.enrollmentId === studentId,
  );
  const sourceKey = `${studentId}:${String(currentGrade?.version ?? 'new')}`;
  const displayed =
    draft.sourceKey === sourceKey
      ? draft
      : {
          sourceKey,
          score: currentGrade ? String(currentGrade.score) : '',
          date: currentGrade?.examDate ?? '',
          publish: currentGrade?.status !== 'DRAFT',
        };

  useEffect(() => {
    if (conflict) reloadButtonRef.current?.focus();
  }, [conflict]);

  async function save() {
    setBusy(true);
    setFeedback(undefined);
    try {
      await saveInterdisciplinaryGrade(classGroup.id, {
        enrollmentId: studentId,
        score: Number(displayed.score),
        examDate: displayed.date,
        publish: displayed.publish,
        expectedVersion: currentGrade?.version ?? null,
      });
      await onRefresh();
      setFeedback({
        severity: 'success',
        message: displayed.publish ? 'Nota publicada.' : 'Rascunho salvo.',
      });
    } catch (error) {
      if (error instanceof ApiError && error.code === 'VERSION_CONFLICT') setConflict(true);
      setFeedback({ severity: 'error', message: userMessage(error) });
    } finally {
      setBusy(false);
    }
  }

  async function reloadAfterConflict() {
    await onRefresh();
    setConflict(false);
    setFeedback(undefined);
    requestAnimationFrame(() => saveButtonRef.current?.focus());
  }

  return (
    <Stack spacing={1.5} sx={{ p: 2, bgcolor: 'background.default', borderRadius: 2 }}>
      <Typography variant="subtitle2">Publicar nota interdisciplinar</Typography>
      <Typography variant="body2" color="text.secondary">
        Lançamento único da turma, compartilhado entre as disciplinas do período.
      </Typography>
      <TextField
        select
        size="small"
        label="Aluno"
        value={studentId}
        onChange={(event) => {
          setStudentId(event.target.value);
        }}
      >
        {classGroup.students.map((student) => (
          <MenuItem key={student.id} value={student.enrollmentId}>
            {student.name}
          </MenuItem>
        ))}
      </TextField>
      <TextField
        size="small"
        type="date"
        label="Data da avaliação"
        value={displayed.date}
        onChange={(event) => {
          setDraft({ ...displayed, sourceKey, date: event.target.value });
        }}
        slotProps={{ inputLabel: { shrink: true } }}
      />
      <TextField
        size="small"
        type="number"
        label="Nota (0 a 10)"
        value={displayed.score}
        onChange={(event) => {
          setDraft({ ...displayed, sourceKey, score: event.target.value });
        }}
        slotProps={{ htmlInput: { min: 0, max: 10, step: 0.01 } }}
        helperText="Use até duas casas decimais."
      />
      <FormControlLabel
        control={
          <Switch
            checked={displayed.publish}
            onChange={(event) => {
              setDraft({ ...displayed, sourceKey, publish: event.target.checked });
            }}
          />
        }
        label="Publicar nota agora"
      />
      <Button
        ref={saveButtonRef}
        disabled={
          busy ||
          !studentId ||
          !displayed.date ||
          displayed.score === '' ||
          Number(displayed.score) < 0 ||
          Number(displayed.score) > 10
        }
        variant="contained"
        onClick={() => {
          setConfirming(true);
        }}
      >
        {displayed.publish ? 'Publicar nota' : 'Salvar rascunho'}
      </Button>
      {feedback && (
        <Alert
          severity={feedback.severity}
          role={feedback.severity === 'error' ? 'alert' : 'status'}
          action={
            conflict ? (
              <Button
                ref={reloadButtonRef}
                color="inherit"
                size="small"
                disabled={busy}
                onClick={() => void reloadAfterConflict()}
              >
                Recarregar dados
              </Button>
            ) : undefined
          }
        >
          {feedback.message}
        </Alert>
      )}
      <Dialog
        open={confirming}
        onClose={() => {
          if (!busy) setConfirming(false);
        }}
        aria-labelledby="interdisciplinary-confirmation-title"
      >
        <DialogTitle id="interdisciplinary-confirmation-title">Confirmar substituição</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Se já existir uma nota interdisciplinar para este aluno, os dados informados
            substituirão o valor atual da turma.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => {
              setConfirming(false);
            }}
            disabled={busy}
          >
            Cancelar
          </Button>
          <Button
            variant="contained"
            onClick={() => {
              setConfirming(false);
              void save();
            }}
            disabled={busy}
            autoFocus
          >
            Confirmar
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
