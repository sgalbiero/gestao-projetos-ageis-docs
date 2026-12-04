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

const gradeBreakdownMaximums = {
  STAGE_1: { classroomActivity: 5, exam: 15, interdisciplinary: 5 },
  STAGE_2: { classroomActivity: 5, exam: 15, interdisciplinary: 10 },
  STAGE_3: { classroomActivity: 10, exam: 25, interdisciplinary: null },
} as const;

export function AcademicEntryPanel({
  classGroup,
  subject,
  studentId,
  onRefresh,
}: {
  classGroup: ClassItem;
  subject: SubjectItem;
  studentId: string;
  onRefresh: () => Promise<void>;
}) {
  const [attendanceDate, setAttendanceDate] = useState('');
  const [meetingSlot, setMeetingSlot] = useState('1');
  const [attendanceMode, setAttendanceMode] = useState<'individual' | 'batch'>('individual');
  const [component, setComponent] = useState<'STAGE_1' | 'STAGE_2' | 'STAGE_3'>('STAGE_1');
  const [gradeDraft, setGradeDraft] = useState({
    sourceKey: '',
    classroomActivity: '',
    exam: '',
    interdisciplinary: '',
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
  const gradeComponents = ['STAGE_1', 'STAGE_2', 'STAGE_3'] as const;
  const pendingComponents = gradeComponents.filter((candidate) => {
    const grade = subject.grades.find(
      (item) => item.enrollmentId === studentId && item.component === candidate,
    );
    return !grade || grade.status === 'DRAFT';
  });
  const firstPendingComponent = pendingComponents[0];
  const selectedComponentIsPending = pendingComponents.includes(component);
  const activeComponent = selectedComponentIsPending
    ? component
    : (firstPendingComponent ?? component);
  const maximum = activeComponent === 'STAGE_1' ? 25 : activeComponent === 'STAGE_2' ? 30 : 35;
  const breakdownMaximum = gradeBreakdownMaximums[activeComponent];
  const currentGrade = subject.grades.find(
    (item) => item.enrollmentId === studentId && item.component === activeComponent,
  );
  const currentMeeting = subject.attendanceMeetings.find(
    (item) => item.occurredOn === attendanceDate && item.slot === Number(meetingSlot),
  );
  const gradeSourceKey = `${studentId}:${activeComponent}:${String(currentGrade?.version ?? 'new')}`;
  const displayedGrade =
    gradeDraft.sourceKey === gradeSourceKey
      ? gradeDraft
      : {
          sourceKey: gradeSourceKey,
          classroomActivity:
            currentGrade?.breakdown?.classroomActivity === undefined
              ? ''
              : String(currentGrade.breakdown.classroomActivity),
          exam:
            currentGrade?.breakdown?.exam === undefined ? '' : String(currentGrade.breakdown.exam),
          interdisciplinary:
            currentGrade?.breakdown?.interdisciplinary === undefined ||
            currentGrade.breakdown.interdisciplinary === null
              ? ''
              : String(currentGrade.breakdown.interdisciplinary),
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
  const { classroomActivity, exam, interdisciplinary, publish } = displayedGrade;
  const breakdownComplete =
    classroomActivity !== '' &&
    exam !== '' &&
    (breakdownMaximum.interdisciplinary === null || interdisciplinary !== '');
  const score = breakdownComplete
    ? Number(classroomActivity) + Number(exam) + Number(interdisciplinary || 0)
    : null;
  const gradeDate = displayedGrade.date;
  const attendanceStudents =
    attendanceMode === 'individual'
      ? classGroup.students.filter((student) => student.enrollmentId === studentId)
      : classGroup.students;

  useEffect(() => {
    if (conflictAction) reloadButtonRef.current?.focus();
  }, [conflictAction]);

  async function grade() {
    setBusy(true);
    setFeedback(undefined);
    try {
      await saveGrade(subject.offeringId, {
        enrollmentId: studentId,
        component: activeComponent,
        score: score ?? 0,
        breakdown: {
          classroomActivity: Number(classroomActivity),
          exam: Number(exam),
          interdisciplinary:
            breakdownMaximum.interdisciplinary === null ? null : Number(interdisciplinary),
        },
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
        entries: attendanceStudents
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
  const attendanceValues = attendanceStudents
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
      {pendingComponents.length === 0 ? (
        <Alert severity="success">
          As três etapas desta disciplina já foram publicadas para este aluno. Não há nota pendente
          para lançar.
        </Alert>
      ) : (
        <Stack spacing={1.5}>
          <Typography variant="subtitle2">Nota pendente</Typography>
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
            label="Etapa pendente"
            value={activeComponent}
            onChange={(e) => {
              setComponent(e.target.value as 'STAGE_1' | 'STAGE_2' | 'STAGE_3');
            }}
          >
            {pendingComponents.map((value) => (
              <MenuItem key={value} value={value}>
                {value === 'STAGE_1' ? 'Etapa 1' : value === 'STAGE_2' ? 'Etapa 2' : 'Etapa 3'}
                {subject.grades.some(
                  (item) =>
                    item.enrollmentId === studentId &&
                    item.component === value &&
                    item.status === 'DRAFT',
                )
                  ? ' — rascunho'
                  : ''}
              </MenuItem>
            ))}
          </TextField>
          {currentGrade && !currentGrade.breakdown && (
            <Alert severity="info">
              A nota anterior foi lançada somente como total. Informe cada parte para salvar o
              detalhamento.
            </Alert>
          )}
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
            <TextField
              fullWidth
              size="small"
              type="number"
              label={`Atividade em sala (0 a ${String(breakdownMaximum.classroomActivity)})`}
              value={classroomActivity}
              onChange={(e) => {
                setGradeDraft({
                  ...displayedGrade,
                  sourceKey: gradeSourceKey,
                  classroomActivity: e.target.value,
                });
              }}
              slotProps={{
                htmlInput: { min: 0, max: breakdownMaximum.classroomActivity, step: 0.01 },
              }}
            />
            <TextField
              fullWidth
              size="small"
              type="number"
              label={`Prova (0 a ${String(breakdownMaximum.exam)})`}
              value={exam}
              onChange={(e) => {
                setGradeDraft({
                  ...displayedGrade,
                  sourceKey: gradeSourceKey,
                  exam: e.target.value,
                });
              }}
              slotProps={{ htmlInput: { min: 0, max: breakdownMaximum.exam, step: 0.01 } }}
            />
            {breakdownMaximum.interdisciplinary !== null && (
              <TextField
                fullWidth
                size="small"
                type="number"
                label={`Interdisciplinar (0 a ${String(breakdownMaximum.interdisciplinary)})`}
                value={interdisciplinary}
                onChange={(e) => {
                  setGradeDraft({
                    ...displayedGrade,
                    sourceKey: gradeSourceKey,
                    interdisciplinary: e.target.value,
                  });
                }}
                slotProps={{
                  htmlInput: { min: 0, max: breakdownMaximum.interdisciplinary, step: 0.01 },
                }}
              />
            )}
          </Stack>
          <Typography variant="body2" sx={{ fontWeight: 700 }}>
            Total da etapa: {score === null ? '—' : String(score)}/{String(maximum)} pontos
          </Typography>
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
          <Button
            ref={gradeButtonRef}
            disabled={
              busy ||
              !gradeDate ||
              !breakdownComplete ||
              Number(classroomActivity) < 0 ||
              Number(classroomActivity) > breakdownMaximum.classroomActivity ||
              Number(exam) < 0 ||
              Number(exam) > breakdownMaximum.exam ||
              (breakdownMaximum.interdisciplinary !== null &&
                (Number(interdisciplinary) < 0 ||
                  Number(interdisciplinary) > breakdownMaximum.interdisciplinary)) ||
              score === null ||
              score > maximum
            }
            variant="contained"
            onClick={() => {
              setPendingAction('grade');
            }}
            sx={{ alignSelf: { sm: 'flex-start' } }}
          >
            {publish ? 'Publicar nota' : 'Salvar rascunho'}
          </Button>
        </Stack>
      )}
      <Stack spacing={1.5} sx={{ pt: 1.5, borderTop: 1, borderColor: 'divider' }}>
        <Typography variant="subtitle2">Registrar faltas</Typography>
        <Typography variant="body2" color="text.secondary">
          O lançamento individual usa o aluno escolhido. Use o lote somente quando precisar
          registrar o mesmo encontro para vários alunos.
        </Typography>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
          <Button
            variant={attendanceMode === 'individual' ? 'contained' : 'outlined'}
            onClick={() => {
              setAttendanceMode('individual');
            }}
          >
            Lançamento individual
          </Button>
          <Button
            variant={attendanceMode === 'batch' ? 'contained' : 'outlined'}
            onClick={() => {
              setAttendanceMode('batch');
            }}
          >
            Lançamento em lote
          </Button>
        </Stack>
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
        {attendanceStudents.map((student) => (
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
