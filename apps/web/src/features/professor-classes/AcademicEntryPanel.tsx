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
import { saveAttendance, saveGrade } from '../../services/academic-entry-api.js';
import { ApiError } from '../../services/http-client.js';
import { userMessage } from '../../shared/errors/user-message.js';

type ClassItem = ProfessorClassesResponse[number];
type SubjectItem = ClassItem['subjects'][number];
export function AcademicEntryPanel({
  classGroup,
  subject,
  onRefresh,
}: {
  classGroup: ClassItem;
  subject: SubjectItem;
  onRefresh: () => Promise<void>;
}) {
  const [studentId, setStudentId] = useState(classGroup.students[0]?.enrollmentId ?? '');
  const [attendanceDate, setAttendanceDate] = useState('');
  const [meetingSlot, setMeetingSlot] = useState('1');
  const [component, setComponent] = useState<'STAGE_1' | 'STAGE_2' | 'STAGE_3'>('STAGE_1');
  const [gradeDraft, setGradeDraft] = useState({
    sourceKey: '',
    score: '',
    date: '',
    publish: true,
  });
  const [attendanceDraft, setAttendanceDraft] = useState<{
    sourceKey: string;
    values: Record<string, string>;
  }>({ sourceKey: '', values: {} });
  const [feedback, setFeedback] = useState<{ severity: 'success' | 'error'; message: string }>();
  const [busy, setBusy] = useState(false);
  const [pendingAction, setPendingAction] = useState<'grade' | 'attendance'>();
  const [conflictAction, setConflictAction] = useState<'grade' | 'attendance'>();
  const reloadButtonRef = useRef<HTMLButtonElement>(null);
  const gradeButtonRef = useRef<HTMLButtonElement>(null);
  const attendanceButtonRef = useRef<HTMLButtonElement>(null);
  const units = ['MAT-DIS', 'ECO'].includes(subject.code) ? 2 : 4;
  const maximum = component === 'STAGE_1' ? 25 : component === 'STAGE_2' ? 30 : 35;
  const currentGrade = subject.grades.find(
    (item) => item.enrollmentId === studentId && item.component === component,
  );
  const currentMeeting = subject.attendanceMeetings.find(
    (item) => item.occurredOn === attendanceDate && item.slot === Number(meetingSlot),
  );
  const gradeSourceKey = `${studentId}:${component}:${String(currentGrade?.version ?? 'new')}`;
  const displayedGrade =
    gradeDraft.sourceKey === gradeSourceKey
      ? gradeDraft
      : {
          sourceKey: gradeSourceKey,
          score: currentGrade ? String(currentGrade.score) : '',
          date: currentGrade?.examDate ?? '',
          publish: currentGrade?.status !== 'DRAFT',
        };
  const meetingSourceKey = `${attendanceDate}:${meetingSlot}:${String(currentMeeting?.version ?? 'new')}:${(currentMeeting?.entries ?? []).map((entry) => `${entry.enrollmentId}:${String(entry.version)}`).join(',')}`;
  const absenceUnits =
    attendanceDraft.sourceKey === meetingSourceKey
      ? attendanceDraft.values
      : Object.fromEntries(
          (currentMeeting?.entries ?? []).map((entry) => [
            entry.enrollmentId,
            String(entry.absenceUnits),
          ]),
        );
  const { score, publish } = displayedGrade;
  const gradeDate = displayedGrade.date;

  useEffect(() => {
    if (conflictAction) reloadButtonRef.current?.focus();
  }, [conflictAction]);

  async function grade() {
    setBusy(true);
    setFeedback(undefined);
    try {
      await saveGrade(subject.offeringId, {
        enrollmentId: studentId,
        component,
        score: Number(score),
        examDate: gradeDate,
        publish,
        expectedVersion: currentGrade?.version ?? null,
      });
      await onRefresh();
      setFeedback({
        severity: 'success',
        message: publish ? 'Nota publicada.' : 'Rascunho salvo.',
      });
    } catch (e) {
      if (e instanceof ApiError && e.code === 'VERSION_CONFLICT') setConflictAction('grade');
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
        occurredOn: attendanceDate,
        slot: Number(meetingSlot),
        units: units,
        expectedMeetingVersion: currentMeeting?.version ?? null,
        entries: classGroup.students
          .filter((student) => absenceUnits[student.enrollmentId] !== undefined)
          .map((student) => ({
            enrollmentId: student.enrollmentId,
            absenceUnits: Number(absenceUnits[student.enrollmentId]),
            expectedVersion:
              currentMeeting?.entries.find((entry) => entry.enrollmentId === student.enrollmentId)
                ?.version ?? null,
          })),
      });
      await onRefresh();
      setFeedback({ severity: 'success', message: 'Faltas registradas.' });
    } catch (e) {
      if (e instanceof ApiError && e.code === 'VERSION_CONFLICT') setConflictAction('attendance');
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
  async function reloadAfterConflict() {
    const action = conflictAction;
    await onRefresh();
    setConflictAction(undefined);
    setFeedback(undefined);
    requestAnimationFrame(() => {
      (action === 'grade' ? gradeButtonRef.current : attendanceButtonRef.current)?.focus();
    });
  }
  return (
    <Stack spacing={1.5} sx={{ mt: 1.5, p: 2, bgcolor: 'background.default', borderRadius: 2 }}>
      <Typography variant="subtitle2">Lançamentos acadêmicos</Typography>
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
        label="Data da avaliação"
        value={gradeDate}
        onChange={(e) => {
          setGradeDraft({ ...displayedGrade, sourceKey: gradeSourceKey, date: e.target.value });
        }}
        slotProps={{ inputLabel: { shrink: true } }}
      />
      <TextField
        select
        size="small"
        label="Componente"
        value={component}
        onChange={(e) => {
          setComponent(e.target.value as 'STAGE_1' | 'STAGE_2' | 'STAGE_3');
        }}
      >
        {[
          ['STAGE_1', 'Etapa 1'],
          ['STAGE_2', 'Etapa 2'],
          ['STAGE_3', 'Etapa 3'],
        ].map(([v, l]) => (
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
          setGradeDraft({ ...displayedGrade, sourceKey: gradeSourceKey, score: e.target.value });
        }}
        slotProps={{ htmlInput: { min: 0, max: maximum, step: 0.01 } }}
        helperText="Use até duas casas decimais."
      />
      <FormControlLabel
        control={
          <Switch
            checked={publish}
            onChange={(e) => {
              setGradeDraft({
                ...displayedGrade,
                sourceKey: gradeSourceKey,
                publish: e.target.checked,
              });
            }}
          />
        }
        label="Publicar nota agora"
      />
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
        <Button
          ref={gradeButtonRef}
          disabled={
            busy ||
            !studentId ||
            !gradeDate ||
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
      <Stack spacing={1.5} sx={{ pt: 1.5, borderTop: 1, borderColor: 'divider' }}>
        <Typography variant="subtitle2">Registrar faltas</Typography>
        <Typography variant="body2" color="text.secondary">
          Preencha um aluno para lançamento individual ou vários para um lote atômico. Deixe os
          demais em branco.
        </Typography>
        <TextField
          size="small"
          type="date"
          label="Data do encontro"
          value={attendanceDate}
          onChange={(event) => {
            setAttendanceDate(event.target.value);
          }}
          slotProps={{ inputLabel: { shrink: true } }}
        />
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
              const values =
                value === ''
                  ? Object.fromEntries(
                      Object.entries(absenceUnits).filter(
                        ([enrollmentId]) => enrollmentId !== student.enrollmentId,
                      ),
                    )
                  : { ...absenceUnits, [student.enrollmentId]: value };
              setAttendanceDraft({ sourceKey: meetingSourceKey, values });
            }}
            slotProps={{ htmlInput: { min: 0, max: units, step: 1 } }}
          />
        ))}
        <Typography variant="caption" color="text.secondary">
          Esta disciplina usa encontros de {String(units)} horários.
        </Typography>
        <Button
          ref={attendanceButtonRef}
          disabled={
            busy ||
            !attendanceDate ||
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
      {feedback && (
        <Alert
          severity={feedback.severity}
          role={feedback.severity === 'error' ? 'alert' : 'status'}
          action={
            conflictAction ? (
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
