import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Button,
  Card,
  Chip,
  Divider,
  Stack,
  Typography,
} from '@mui/material';
import { type ProfessorClassesResponse } from '@gestao/shared';

import { ContentSection } from '../../shared/layout/ContentSection.js';
import { PageHeader } from '../../shared/layout/PageHeader.js';
import { StatusPanel } from '../../shared/states/StatusPanel.js';
import { InterdisciplinaryGradePanel } from './InterdisciplinaryGradePanel.js';

const weekdayNames: Record<number, string> = {
  1: 'Segunda-feira',
  2: 'Terça-feira',
  3: 'Quarta-feira',
  4: 'Quinta-feira',
  5: 'Sexta-feira',
  6: 'Sábado',
  7: 'Domingo',
};

interface ProfessorClassesPanelProps {
  classes: ProfessorClassesResponse | undefined;
  loading: boolean;
  error: string | undefined;
  onRefresh: () => Promise<void>;
  role: 'PROFESSOR' | 'COORDINATOR';
  onOpenOffering?: (offeringId: string) => void;
}

export function ProfessorClassesPanel({
  classes,
  loading,
  error,
  onRefresh,
  role,
  onOpenOffering,
}: ProfessorClassesPanelProps) {
  const offerings =
    classes?.flatMap((classGroup) =>
      classGroup.subjects.map((subject) => ({ classGroup, subject })),
    ) ?? [];

  return (
    <Stack spacing={3}>
      <PageHeader
        eyebrow={role === 'COORDINATOR' ? 'Área da coordenação' : 'Área do professor'}
        title={role === 'COORDINATOR' ? 'Prova F interdisciplinar' : 'Turmas'}
        description={
          role === 'COORDINATOR'
            ? 'Consulte as turmas do curso e publique a Prova F interdisciplinar.'
            : 'Consulte suas disciplinas e registre notas ou faltas dos alunos vinculados.'
        }
      />
      <ContentSection
        title={role === 'PROFESSOR' ? 'Minhas turmas' : 'Turmas do curso'}
        description={
          role === 'PROFESSOR' && classes
            ? `${String(offerings.length)} ${offerings.length === 1 ? 'disciplina' : 'disciplinas'} em ${String(classes.length)} ${classes.length === 1 ? 'turma' : 'turmas'}. Abra uma disciplina para escolher o aluno e lançar somente o que estiver disponível.`
            : 'Disciplinas, horários e alunos dos seus vínculos acadêmicos.'
        }
        action={
          <Button disabled={loading} variant="outlined" onClick={() => void onRefresh()}>
            {loading ? 'Atualizando…' : 'Atualizar turmas'}
          </Button>
        }
      >
        <Stack spacing={2} aria-busy={loading || (classes === undefined && !error)}>
          {(loading || (classes === undefined && !error)) && (
            <StatusPanel
              state="loading"
              title="Carregando suas turmas"
              description="Aguarde enquanto buscamos seus vínculos acadêmicos."
            />
          )}
          {error && (
            <StatusPanel
              state="error"
              title="Não foi possível consultar suas turmas."
              description={error}
              actionLabel="Tentar novamente"
              onAction={() => void onRefresh()}
            />
          )}
          {!loading && !error && classes?.length === 0 && (
            <StatusPanel
              state="empty"
              title="Nenhuma turma vinculada."
              description="Não há ofertas acadêmicas disponíveis para sua conta."
            />
          )}
          {!loading &&
            role === 'PROFESSOR' &&
            !error &&
            offerings.map(({ classGroup, subject }) => {
              const expectedComponents = ['STAGE_1', 'STAGE_2', 'STAGE_3'] as const;
              const studentsWithPendingGrades = classGroup.students.filter((student) =>
                expectedComponents.some((component) => {
                  const grade = subject.grades.find(
                    (item) =>
                      item.enrollmentId === student.enrollmentId && item.component === component,
                  );
                  return !grade || grade.status === 'DRAFT';
                }),
              ).length;
              return (
                <Card key={subject.offeringId} variant="outlined" sx={{ p: { xs: 2, sm: 2.5 } }}>
                  <Stack spacing={2}>
                    <Stack
                      direction={{ xs: 'column', sm: 'row' }}
                      spacing={1.5}
                      sx={{ justifyContent: 'space-between', alignItems: { sm: 'flex-start' } }}
                    >
                      <div>
                        <Typography variant="h6" component="h3">
                          {subject.name} ({subject.code})
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {classGroup.name} · {classGroup.course.name} · {classGroup.period.name}
                        </Typography>
                      </div>
                      <Chip label={classGroup.shift} color="primary" size="small" />
                    </Stack>
                    <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
                      <Chip
                        size="small"
                        color={studentsWithPendingGrades > 0 ? 'warning' : 'success'}
                        label={
                          studentsWithPendingGrades > 0
                            ? `${String(studentsWithPendingGrades)} ${studentsWithPendingGrades === 1 ? 'aluno com nota pendente' : 'alunos com nota pendente'}`
                            : 'Notas completas'
                        }
                      />
                      <Chip size="small" variant="outlined" label="Faltas disponíveis" />
                      <Chip
                        size="small"
                        variant="outlined"
                        label={`${String(classGroup.students.length)} ${classGroup.students.length === 1 ? 'aluno' : 'alunos'}`}
                      />
                    </Stack>
                    <Button
                      variant="contained"
                      onClick={() => {
                        onOpenOffering?.(subject.offeringId);
                      }}
                      sx={{ alignSelf: { sm: 'flex-start' } }}
                    >
                      Abrir {subject.name}
                    </Button>
                  </Stack>
                </Card>
              );
            })}
          {!loading &&
            role === 'COORDINATOR' &&
            !error &&
            classes?.map((classGroup) => (
              <Card key={classGroup.id} variant="outlined" sx={{ p: { xs: 2, sm: 2.5 } }}>
                <Stack spacing={2}>
                  <Stack
                    direction={{ xs: 'column', sm: 'row' }}
                    spacing={1}
                    sx={{ justifyContent: 'space-between' }}
                  >
                    <div>
                      <Typography variant="h6" component="h3">
                        {classGroup.name}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {classGroup.course.name} · {classGroup.period.name}
                      </Typography>
                    </div>
                    <Chip label={classGroup.shift} color="primary" size="small" />
                  </Stack>
                  <Divider />
                  <InterdisciplinaryGradePanel classGroup={classGroup} onRefresh={onRefresh} />
                  <Stack spacing={1}>
                    {classGroup.subjects.map((subject) => (
                      <Accordion key={subject.id} disableGutters variant="outlined">
                        <AccordionSummary expandIcon={<span aria-hidden="true">⌄</span>}>
                          <Stack spacing={0.25}>
                            <Typography variant="subtitle1">
                              {subject.name} ({subject.code})
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              {subject.schedules.length > 0
                                ? `${String(subject.schedules.length)} ${subject.schedules.length === 1 ? 'horário' : 'horários'}`
                                : 'Horário não informado'}
                            </Typography>
                          </Stack>
                        </AccordionSummary>
                        <AccordionDetails>
                          <Stack spacing={0.5}>
                            {subject.schedules.map((schedule) => (
                              <Typography
                                key={`${String(schedule.weekday)}-${schedule.startsAt}`}
                                variant="body2"
                                color="text.secondary"
                              >
                                {weekdayNames[schedule.weekday]} — {schedule.startsAt} às{' '}
                                {schedule.endsAt} ({String(schedule.minutes)} min)
                              </Typography>
                            ))}
                          </Stack>
                        </AccordionDetails>
                      </Accordion>
                    ))}
                  </Stack>
                  <Divider />
                  <Typography variant="subtitle1">
                    Alunos matriculados ({String(classGroup.students.length)})
                  </Typography>
                  <Stack component="ul" spacing={0.5} sx={{ m: 0, pl: 2.5 }}>
                    {classGroup.students.map((student) => (
                      <Typography component="li" variant="body2" key={student.id}>
                        {student.name}
                      </Typography>
                    ))}
                  </Stack>
                </Stack>
              </Card>
            ))}
        </Stack>
      </ContentSection>
    </Stack>
  );
}
