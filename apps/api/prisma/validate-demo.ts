import { PrismaPg } from '@prisma/adapter-pg';
import { z } from 'zod';

import { PrismaClient } from '../src/generated/prisma/client.js';
import { Role } from '../src/generated/prisma/enums.js';
import { PrismaAccessService } from '../src/modules/access/prisma-access-service.js';
import { studentSubjectsResponseSchema } from '@gestao/shared';

const configuration = z
  .object({
    DATABASE_URL: z.string().min(1),
    DEMO_DEFAULT_PASSWORD: z.string().min(12).max(256),
    LOGIN_HMAC_KEY: z.string().min(32),
  })
  .parse(process.env);

const database = new PrismaClient({
  adapter: new PrismaPg({ connectionString: configuration.DATABASE_URL }),
});

const expectedProfessors = [
  { name: 'Anderson', login: 'anderson@example.com', subjectCode: 'MAT-DIS' },
  { name: 'Hilton', login: 'hilton@example.com', subjectCode: 'ECO' },
  { name: 'Saulo', login: 'saulo@example.com', subjectCode: 'IHC' },
  { name: 'Felipe de Paula', login: 'felipe@example.com', subjectCode: 'POO-II' },
  { name: 'Igor', login: 'igor@example.com', subjectCode: 'GP' },
  { name: 'Jhones', login: 'jhones@example.com', subjectCode: 'REDES' },
] as const;
const expectedStudents = [
  'joao.augusto@example.com',
  'joao.victor@example.com',
  'pedro.wincler@example.com',
  'phellipe.harry@example.com',
  'matheus.pereira@example.com',
  'julio@example.com',
];
const preexistingStudentLogin = 'vsgalbiero@gmail.com';
const coordinatorLogin = 'felipe@example.com';
const legacyCoordinatorLogin = 'felipe.de.paula@example.com';

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

function minutes(startsAt: Date, endsAt: Date) {
  return Math.round((endsAt.getTime() - startsAt.getTime()) / 60_000);
}

async function validate() {
  const classGroup = await database.classGroup.findUnique({
    where: { code: 'ES-4-NOTURNO' },
    include: {
      course: { include: { institution: true } },
      period: true,
      enrollments: {
        where: { active: true },
        include: { student: { include: { account: true } } },
      },
      offerings: {
        where: { active: true },
        include: {
          subject: true,
          schedules: { orderBy: [{ weekday: 'asc' }, { startsAt: 'asc' }] },
          assignments: {
            where: { active: true },
            include: { professor: { include: { account: true } } },
          },
        },
      },
    },
  });
  assert(classGroup, 'Turma ES-4-NOTURNO ausente.');
  assert(
    classGroup.course.institution?.code === 'FANS',
    'Instituição FANS não vinculada ao curso.',
  );
  assert(classGroup.course.name === 'Engenharia de Software', 'Curso inesperado.');
  assert(classGroup.period.code === '4', 'Período inesperado.');
  assert(classGroup.shift === 'NOTURNO', 'Turno inesperado.');
  assert(classGroup.offerings.length === 6, 'A turma deve possuir seis disciplinas.');
  assert(classGroup.enrollments.length === 7, 'A turma deve possuir sete alunos.');

  const terms = await database.academicTerm.findMany({
    where: { code: { in: ['1/2026', '2/2026'] } },
    orderBy: { semester: 'asc' },
  });
  assert(terms.length === 2, 'Os termos 1/2026 e 2/2026 devem existir sem duplicidade.');
  assert(
    terms.every(
      (term, index) =>
        term.code === `${String(index + 1)}/2026` &&
        term.year === 2026 &&
        term.semester === index + 1 &&
        term.active,
    ),
    'Os termos letivos de 2026 estão inconsistentes.',
  );
  assert(classGroup.termId === terms[1]?.id, 'A turma deve estar vinculada ao termo 2/2026.');

  const scheduleByWeekday = new Map<number, { startsAt: Date; endsAt: Date }[]>();
  const weeklyMinutes: Record<string, number> = {};
  const professorBySubject = new Map<string, (typeof expectedProfessors)[number]>(
    expectedProfessors.map((professor) => [professor.subjectCode, professor]),
  );
  for (const offering of classGroup.offerings) {
    assert(
      offering.assignments.length === 1,
      `${offering.subject.name} deve possuir um professor.`,
    );
    const assignment = offering.assignments[0];
    assert(assignment, `${offering.subject.name} deve possuir um professor.`);
    const expectedProfessor = professorBySubject.get(offering.subject.code);
    assert(expectedProfessor, `Professor esperado ausente para ${offering.subject.name}.`);
    assert(
      assignment.professor.account.loginNormalized === expectedProfessor.login &&
        assignment.professor.account.name === expectedProfessor.name,
      `${offering.subject.name} deve estar associada a ${expectedProfessor.name}.`,
    );
    weeklyMinutes[offering.subject.code] = offering.schedules.reduce(
      (total, schedule) => total + minutes(schedule.startsAt, schedule.endsAt),
      0,
    );
    for (const schedule of offering.schedules) {
      const entries = scheduleByWeekday.get(schedule.weekday) ?? [];
      entries.push({ startsAt: schedule.startsAt, endsAt: schedule.endsAt });
      scheduleByWeekday.set(schedule.weekday, entries);
    }
  }
  assert(weeklyMinutes['MAT-DIS'] === 85, 'Carga semanal de Matemática Discreta inválida.');
  assert(weeklyMinutes.ECO === 100, 'Carga semanal de Economia inválida.');
  for (const code of ['IHC', 'POO-II', 'GP', 'REDES']) {
    assert(weeklyMinutes[code] === 185, `Carga semanal de ${code} inválida.`);
  }
  for (const schedules of scheduleByWeekday.values()) {
    schedules.sort((left, right) => left.startsAt.getTime() - right.startsAt.getTime());
    for (let index = 1; index < schedules.length; index += 1) {
      const current = schedules[index];
      const previous = schedules[index - 1];
      assert(current && previous, 'Grade horária inconsistente.');
      assert(current.startsAt >= previous.endsAt, 'Há conflito indevido na grade horária.');
    }
  }

  const service = new PrismaAccessService(database, configuration.LOGIN_HMAC_KEY);
  for (const definition of expectedProfessors) {
    const account = await database.account.findUnique({
      where: { loginNormalized: definition.login },
      select: { id: true, name: true, role: true, roles: true, status: true },
    });
    assert(account, `Conta docente ausente para ${definition.login}.`);
    assert(account.name === definition.name, `Nome docente inválido para ${definition.login}.`);
    assert(
      account.roles.includes(Role.PROFESSOR),
      `Papel docente ausente para ${definition.login}.`,
    );
    assert(account.status === 'ACTIVE', `Conta docente inativa para ${definition.login}.`);
    const classes = await service.getProfessorClasses(account.id, 'PROFESSOR');
    assert(classes.status === 'ok', `Consulta docente indisponível para ${definition.login}.`);
    assert(classes.value.length === 1, `${definition.login} deve visualizar uma turma.`);
    const professorClass = classes.value[0];
    assert(professorClass, `${definition.login} deve visualizar uma turma.`);
    assert(
      professorClass.subjects.length === 1 &&
        professorClass.subjects[0]?.code === definition.subjectCode,
      `${definition.login} deve visualizar somente ${definition.subjectCode}.`,
    );
    assert(
      professorClass.students.length === 7,
      `${definition.login} deve visualizar sete alunos.`,
    );
  }

  for (const login of expectedStudents) {
    const account = await database.account.findUnique({
      where: { loginNormalized: login },
      select: { id: true, role: true, roles: true, status: true },
    });
    assert(account, `Conta discente ausente para ${login}.`);
    assert(account.roles.includes(Role.STUDENT), `Papel discente ausente para ${login}.`);
    assert(account.status === 'ACTIVE', `Conta discente inativa para ${login}.`);
    const subjects = await service.getStudentSubjects(account.id);
    assert(subjects.status === 'ok', `Consulta discente indisponível para ${login}.`);
    studentSubjectsResponseSchema.parse(subjects.value);
    assert(subjects.value.length === 6, `${login} deve visualizar seis disciplinas.`);
    assert(
      subjects.value.every(
        (subject) => subject.professors.length === 1 && subject.schedules.length > 0,
      ),
      `${login} possui disciplina sem professor ou horário.`,
    );
  }

  const coordinatorAccount = await database.account.findUnique({
    where: { loginNormalized: coordinatorLogin },
    select: {
      id: true,
      role: true,
      roles: true,
      status: true,
      professor: { select: { id: true } },
      coordinator: {
        select: {
          assignments: {
            where: { active: true },
            select: { course: { select: { code: true, name: true } } },
          },
        },
      },
    },
  });
  assert(coordinatorAccount, 'Conta de Felipe de Paula ausente.');
  assert(
    coordinatorAccount.roles.includes(Role.PROFESSOR) &&
      coordinatorAccount.roles.includes(Role.COORDINATOR) &&
      coordinatorAccount.status === 'ACTIVE' &&
      coordinatorAccount.professor !== null,
    'Felipe de Paula não está ativo como professor e coordenador na mesma conta.',
  );
  assert(
    coordinatorAccount.coordinator?.assignments.length === 1 &&
      coordinatorAccount.coordinator.assignments[0]?.course.code === 'ES',
    'Felipe de Paula deve possuir um único vínculo ativo com Engenharia de Software.',
  );
  const coordinatorClasses = await service.getProfessorClasses(
    coordinatorAccount.id,
    'COORDINATOR',
  );
  assert(coordinatorClasses.status === 'ok', 'Consulta do coordenador indisponível.');
  assert(
    coordinatorClasses.value.length === 1 && coordinatorClasses.value[0]?.subjects.length === 6,
    'Felipe de Paula deve visualizar uma turma com seis disciplinas.',
  );
  const legacyCoordinatorAccount = await database.account.findUnique({
    where: { loginNormalized: legacyCoordinatorLogin },
    select: { status: true },
  });
  assert(
    !legacyCoordinatorAccount || legacyCoordinatorAccount.status === 'DISABLED',
    'A identidade separada anterior de Felipe deve estar desativada.',
  );

  const preexistingAccount = await database.account.findUnique({
    where: { loginNormalized: preexistingStudentLogin },
    select: {
      id: true,
      role: true,
      roles: true,
      status: true,
      student: {
        select: {
          enrollments: {
            where: { active: true },
            select: { course: { select: { code: true } } },
          },
        },
      },
    },
  });
  assert(preexistingAccount, 'Conta preexistente de Vinicius Eduardo ausente.');
  assert(
    preexistingAccount.roles.includes(Role.STUDENT) && preexistingAccount.status === 'ACTIVE',
    'Conta preexistente de Vinicius Eduardo não está ativa como aluno.',
  );
  const preexistingSubjects = await service.getStudentSubjects(preexistingAccount.id);
  assert(preexistingSubjects.status === 'ok', 'Consulta de Vinicius Eduardo indisponível.');
  assert(
    preexistingSubjects.value.filter((subject) => subject.classGroup?.code === 'ES-4-NOTURNO')
      .length === 6,
    'Vinicius Eduardo deve visualizar seis disciplinas do 4º período.',
  );
  const principalSubjects = preexistingSubjects.value.filter(
    (subject) => subject.classGroup?.code === 'ES-4-NOTURNO',
  );
  const absenceTotals: Record<string, number> = {};
  let detailedRegularGrades = 0;
  for (const subject of principalSubjects) {
    const record = await service.getStudentAcademicRecord(
      preexistingAccount.id,
      subject.offeringId,
    );
    assert(record.status === 'ok', `Registro acadêmico ausente para ${subject.code}.`);
    assert(record.value.total.status === 'FINAL', `${subject.code} deve possuir resultado final.`);
    assert(
      record.value.grades.every((grade) => grade.status === 'PUBLISHED'),
      `${subject.code} deve possuir Etapas 1–3 e Interdisciplinar publicadas.`,
    );
    for (const grade of record.value.grades.filter(
      (item) => item.component !== 'INTERDISCIPLINARY',
    )) {
      assert(grade.breakdown, `${subject.code}/${grade.component} deve possuir detalhamento.`);
      const breakdownTotal =
        grade.breakdown.classroomActivity +
        grade.breakdown.exam +
        (grade.breakdown.interdisciplinary ?? 0);
      assert(
        Math.abs(breakdownTotal - (grade.score ?? 0)) < 0.001,
        `${subject.code}/${grade.component} possui detalhamento divergente do total.`,
      );
      detailedRegularGrades += 1;
    }
    absenceTotals[subject.code] = record.value.attendance.totalAbsences;
  }
  assert(detailedRegularGrades === 18, 'As seis matérias devem possuir três etapas detalhadas.');
  assert(
    absenceTotals['MAT-DIS'] === 4 &&
      absenceTotals.ECO === 4 &&
      absenceTotals.IHC === 0 &&
      absenceTotals['POO-II'] === 2 &&
      absenceTotals.GP === 6 &&
      absenceTotals.REDES === 0,
    'Os cenários de faltas zero, um e vários registros estão inconsistentes.',
  );
  assert(
    preexistingAccount.student?.enrollments.some(
      (enrollment) => enrollment.course.code === 'CURSO-PILOTO',
    ),
    'O vínculo piloto preexistente de Vinicius Eduardo deve ser preservado.',
  );

  console.log(
    JSON.stringify(
      {
        status: 'ok',
        institution: classGroup.course.institution.code,
        course: classGroup.course.code,
        period: classGroup.period.code,
        classGroup: classGroup.code,
        subjects: classGroup.offerings.length,
        activeDemoProfessors: expectedProfessors.length,
        students: classGroup.enrollments.length,
        academicTerms: terms.map((term) => term.code),
        coordinator: {
          login: coordinatorLogin,
          roles: coordinatorAccount.roles,
          activeCourseAssignments: coordinatorAccount.coordinator.assignments.length,
        },
        scheduleEntries: [...scheduleByWeekday.values()].flat().length,
        weeklyMinutes,
        preservedCredentialPolicy: 'reused account hashes are not overwritten or assumed',
        accountsValidated: expectedProfessors.length + expectedStudents.length + 1,
        scheduleConflicts: 0,
        principalStudent: {
          login: preexistingStudentLogin,
          subjectsWithFinalResult: principalSubjects.length,
          detailedRegularGrades,
          absenceTotals,
        },
      },
      null,
      2,
    ),
  );
}

void validate()
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : 'Falha desconhecida na validação.');
    process.exitCode = 1;
  })
  .finally(() => database.$disconnect());
