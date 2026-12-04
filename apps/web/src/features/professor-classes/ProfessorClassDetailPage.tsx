import { useEffect, useRef, useState } from 'react';
import { Alert, Button, Card, Chip, MenuItem, Stack, TextField, Typography } from '@mui/material';
import type { ProfessorClassesResponse } from '@gestao/shared';

import { ContentSection } from '../../shared/layout/ContentSection.js';
import { PageHeader } from '../../shared/layout/PageHeader.js';
import { AcademicEntryPanel } from './AcademicEntryPanel.js';

type ClassItem = ProfessorClassesResponse[number];
type SubjectItem = ClassItem['subjects'][number];

const componentNames = {
  STAGE_1: 'Etapa 1',
  STAGE_2: 'Etapa 2',
  STAGE_3: 'Etapa 3',
} as const;

const weekdayNames: Record<number, string> = {
  1: 'Segunda-feira',
  2: 'Terça-feira',
  3: 'Quarta-feira',
  4: 'Quinta-feira',
  5: 'Sexta-feira',
  6: 'Sábado',
  7: 'Domingo',
};

export function ProfessorClassDetailPage({
  classGroup,
  subject,
  onBack,
  onRefresh,
}: {
  classGroup: ClassItem;
  subject: SubjectItem;
  onBack: () => void;
  onRefresh: () => Promise<void>;
}) {
  const [studentId, setStudentId] = useState('');
  const headingRef = useRef<HTMLHeadingElement>(null);
  const selectedStudent = classGroup.students.find((student) => student.enrollmentId === studentId);
  const expectedComponents = ['STAGE_1', 'STAGE_2', 'STAGE_3'] as const;
  const pendingComponents = selectedStudent
    ? expectedComponents.filter((component) => {
        const grade = subject.grades.find(
          (item) =>
            item.enrollmentId === selectedStudent.enrollmentId && item.component === component,
        );
        return !grade || grade.status === 'DRAFT';
      })
    : [];

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <Stack spacing={3}>
      <Button onClick={onBack} sx={{ alignSelf: 'flex-start' }}>
        ← Voltar para turmas
      </Button>
      <PageHeader
        eyebrow={`${classGroup.name} · ${classGroup.period.name}`}
        title={`${subject.name} (${subject.code})`}
        description="Escolha um aluno para consultar o que ainda pode ser lançado nesta disciplina."
        titleRef={headingRef}
        titleTabIndex={-1}
      />

      <ContentSection
        title="Contexto da turma"
        description={`${classGroup.course.name} · ${classGroup.shift}`}
      >
        <Stack spacing={0.75}>
          {subject.schedules.length === 0 && (
            <Typography color="text.secondary">Horário não informado.</Typography>
          )}
          {subject.schedules.map((schedule) => (
            <Typography
              key={`${String(schedule.weekday)}-${schedule.startsAt}`}
              variant="body2"
              color="text.secondary"
            >
              {weekdayNames[schedule.weekday]} — {schedule.startsAt} às {schedule.endsAt} (
              {String(schedule.minutes)} min)
            </Typography>
          ))}
        </Stack>
      </ContentSection>

      <ContentSection
        title="Escolha o aluno"
        description="Nenhum aluno é selecionado automaticamente. Assim, cada lançamento parte de uma escolha explícita."
      >
        <TextField
          select
          fullWidth
          label="Aluno"
          value={studentId}
          onChange={(event) => {
            setStudentId(event.target.value);
          }}
        >
          <MenuItem value="" disabled>
            Selecione um aluno
          </MenuItem>
          {classGroup.students.map((student) => (
            <MenuItem key={student.id} value={student.enrollmentId}>
              {student.name}
            </MenuItem>
          ))}
        </TextField>
      </ContentSection>

      {!selectedStudent && (
        <Alert severity="info">
          Selecione um aluno para ver notas pendentes e registrar faltas.
        </Alert>
      )}

      {selectedStudent && (
        <Card variant="outlined" sx={{ p: { xs: 2, sm: 2.5 } }}>
          <Stack spacing={2}>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={1}
              sx={{ justifyContent: 'space-between', alignItems: { sm: 'center' } }}
            >
              <div>
                <Typography variant="h6" component="h2">
                  {selectedStudent.name}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Ações disponíveis nesta disciplina
                </Typography>
              </div>
              <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
                <Chip
                  color={pendingComponents.length > 0 ? 'warning' : 'success'}
                  label={
                    pendingComponents.length > 0
                      ? `${String(pendingComponents.length)} ${pendingComponents.length === 1 ? 'nota pendente' : 'notas pendentes'}`
                      : 'Notas completas'
                  }
                />
                <Chip variant="outlined" label="Faltas disponíveis" />
              </Stack>
            </Stack>
            {pendingComponents.length > 0 && (
              <Typography variant="body2" color="text.secondary">
                Pendências:{' '}
                {pendingComponents.map((component) => componentNames[component]).join(', ')}.
              </Typography>
            )}
            <AcademicEntryPanel
              classGroup={classGroup}
              subject={subject}
              studentId={selectedStudent.enrollmentId}
              onRefresh={onRefresh}
            />
          </Stack>
        </Card>
      )}
    </Stack>
  );
}
