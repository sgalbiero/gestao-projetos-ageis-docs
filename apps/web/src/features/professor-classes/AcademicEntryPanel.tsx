import { useState } from 'react';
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
import type { Identity, ProfessorClassesResponse } from '@gestao/shared';
import { saveAttendance, saveGrade } from '../../services/academic-entry-api.js';
import { userMessage } from '../../shared/errors/user-message.js';

type ClassItem = ProfessorClassesResponse[number];
type SubjectItem = ClassItem['subjects'][number];
export function AcademicEntryPanel({
  role,
  classGroup,
  subject,
}: {
  role: Identity['role'];
  classGroup: ClassItem;
  subject: SubjectItem;
}) {
  const [studentId, setStudentId] = useState(classGroup.students[0]?.enrollmentId ?? '');
  const [score, setScore] = useState('');
  const [absenceUnits, setAbsenceUnits] = useState<Record<string, string>>({});
  const [date, setDate] = useState('');
  const [meetingSlot, setMeetingSlot] = useState('1');
  const [component, setComponent] = useState(
    role === 'COORDINATOR' ? 'INTERDISCIPLINARY' : 'STAGE_1',
  );
  const [publish, setPublish] = useState(true);
  const [feedback, setFeedback] = useState<{ severity: 'success' | 'error'; message: string }>();
  const [busy, setBusy] = useState(false);
  const [pendingAction, setPendingAction] = useState<'grade' | 'attendance'>();
  const units = ['MAT-DIS', 'ECO'].includes(subject.code) ? 2 : 4;
  const maximum =
    component === 'STAGE_1' ? 25 : component === 'STAGE_2' ? 30 : component === 'STAGE_3' ? 35 : 10;
  async function grade() {
    setBusy(true);
    setFeedback(undefined);
    try {
      await saveGrade(subject.offeringId, {
        enrollmentId: studentId,
        component: component as 'STAGE_1' | 'STAGE_2' | 'INTERDISCIPLINARY' | 'STAGE_3',
        score: Number(score),
        examDate: date,
        publish,
      });
      setFeedback({
        severity: 'success',
        message: publish ? 'Nota publicada.' : 'Rascunho salvo.',
      });
    } catch (e) {
      setFeedback({ severity: 'error', message: userMessage(e) });
    } finally {
      setBusy(false);
    }
  }
  async function attendance() {
    setBusy(true);
    setFeedback(undefined);
    try {
      await saveAttendance(subject.offeringId, {
        occurredOn: date,
        slot: Number(meetingSlot),
        units: units,
        entries: classGroup.students
          .filter((student) => absenceUnits[student.enrollmentId] !== undefined)
          .map((student) => ({
            enrollmentId: student.enrollmentId,
            absenceUnits: Number(absenceUnits[student.enrollmentId]),
          })),
      });
      setFeedback({ severity: 'success', message: 'Faltas registradas.' });
    } catch (e) {
      setFeedback({ severity: 'error', message: userMessage(e) });
    } finally {
      setBusy(false);
    }
  }
  const attendanceValues = classGroup.students
    .map((student) => absenceUnits[student.enrollmentId])
    .filter((value): value is string => value !== undefined);
  const attendanceInvalid =
    attendanceValues.length === 0 ||
    attendanceValues.some(
      (value) =>
        value === '' ||
        !Number.isInteger(Number(value)) ||
        Number(value) < 0 ||
        Number(value) > units,
    );
  async function confirmAction() {
    const action = pendingAction;
    setPendingAction(undefined);
    if (action === 'grade') await grade();
    if (action === 'attendance') await attendance();
  }
  return (
    <Stack spacing={1.5} sx={{ mt: 1.5, p: 2, bgcolor: 'background.default', borderRadius: 2 }}>
      <Typography variant="subtitle2">
        {role === 'COORDINATOR' ? 'Publicar nota interdisciplinar' : 'Lançamentos acadêmicos'}
      </Typography>
      <TextField
        select
        size="small"
        label="Aluno"
        value={studentId}
        onChange={(e) => {
          setStudentId(e.target.value);
        }}
      >
        {classGroup.students.map((s) => (
          <MenuItem key={s.id} value={s.enrollmentId}>
            {s.name}
          </MenuItem>
        ))}
      </TextField>
      <TextField
        size="small"
        type="date"
        label="Data"
        value={date}
        onChange={(e) => {
          setDate(e.target.value);
        }}
        slotProps={{ inputLabel: { shrink: true } }}
      />
      <TextField
        select
        size="small"
        label="Componente"
        value={component}
        onChange={(e) => {
          setComponent(e.target.value);
        }}
        disabled={role === 'COORDINATOR'}
      >
        {(role === 'COORDINATOR'
          ? [['INTERDISCIPLINARY', 'Interdisciplinar']]
          : [
              ['STAGE_1', 'Etapa 1'],
              ['STAGE_2', 'Etapa 2'],
              ['STAGE_3', 'Etapa 3'],
            ]
        ).map(([v, l]) => (
          <MenuItem key={v} value={v}>
            {l}
          </MenuItem>
        ))}
      </TextField>
      <TextField
        size="small"
        type="number"
        label={`Nota (0 a ${String(maximum)})`}
        value={score}
        onChange={(e) => {
          setScore(e.target.value);
        }}
        slotProps={{ htmlInput: { min: 0, max: maximum, step: 0.01 } }}
        helperText="Use até duas casas decimais."
      />
      <FormControlLabel
        control={
          <Switch
            checked={publish}
            onChange={(e) => {
              setPublish(e.target.checked);
            }}
          />
        }
        label="Publicar nota agora"
      />
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
        <Button
          disabled={
            busy ||
            !studentId ||
            !date ||
            score === '' ||
            Number(score) < 0 ||
            Number(score) > maximum
          }
          variant="contained"
          onClick={() => {
            setPendingAction('grade');
          }}
        >
          {publish ? 'Publicar nota' : 'Salvar rascunho'}
        </Button>
      </Stack>
      {role === 'PROFESSOR' && (
        <Stack spacing={1.5} sx={{ pt: 1.5, borderTop: 1, borderColor: 'divider' }}>
          <Typography variant="subtitle2">Registrar faltas</Typography>
          <Typography variant="body2" color="text.secondary">
            Preencha um aluno para lançamento individual ou vários para um lote atômico. Deixe os
            demais em branco.
          </Typography>
          <TextField
            size="small"
            type="number"
            label="Encontro do dia"
            value={meetingSlot}
            onChange={(event) => {
              setMeetingSlot(event.target.value);
            }}
            slotProps={{ htmlInput: { min: 1, step: 1 } }}
          />
          {classGroup.students.map((student) => (
            <TextField
              key={student.enrollmentId}
              size="small"
              type="number"
              label={`Faltas de ${student.name} (0 a ${String(units)})`}
              value={absenceUnits[student.enrollmentId] ?? ''}
              onChange={(event) => {
                const value = event.target.value;
                setAbsenceUnits((current) => {
                  if (value === '')
                    return Object.fromEntries(
                      Object.entries(current).filter(
                        ([enrollmentId]) => enrollmentId !== student.enrollmentId,
                      ),
                    );
                  return { ...current, [student.enrollmentId]: value };
                });
              }}
              slotProps={{ htmlInput: { min: 0, max: units, step: 1 } }}
            />
          ))}
          <Typography variant="caption" color="text.secondary">
            Esta disciplina usa encontros de {String(units)} horários.
          </Typography>
          <Button
            disabled={
              busy ||
              !date ||
              !Number.isInteger(Number(meetingSlot)) ||
              Number(meetingSlot) < 1 ||
              attendanceInvalid
            }
            variant="outlined"
            onClick={() => {
              setPendingAction('attendance');
            }}
          >
            Registrar faltas
          </Button>
        </Stack>
      )}
      {feedback && (
        <Alert
          severity={feedback.severity}
          role={feedback.severity === 'error' ? 'alert' : 'status'}
        >
          {feedback.message}
        </Alert>
      )}
      <Dialog
        open={pendingAction !== undefined}
        onClose={() => {
          if (!busy) setPendingAction(undefined);
        }}
        aria-labelledby="academic-confirmation-title"
      >
        <DialogTitle id="academic-confirmation-title">Confirmar substituição</DialogTitle>
        <DialogContent>
          <DialogContentText>
            {pendingAction === 'grade'
              ? 'Se já existir uma nota para este componente, os dados informados substituirão o valor atual.'
              : 'Se já existirem faltas para esta data e encontro, os valores informados substituirão os registros atuais.'}
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => {
              setPendingAction(undefined);
            }}
            disabled={busy}
          >
            Cancelar
          </Button>
          <Button
            variant="contained"
            onClick={() => void confirmAction()}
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
