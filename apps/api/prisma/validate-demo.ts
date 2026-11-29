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
  'anderson@example.com',
  'hilton@example.com',
  'saulo@example.com',
  'felipe@example.com',
  'igor@example.com',
  'jhones@example.com',
];
const expectedStudents = [
  'joao.augusto@example.com',
  'joao.victor@example.com',
  'pedro.wincler@example.com',
  'phellipe.harry@example.com',
  'matheus.pereira@example.com',
  'julio@example.com',
];
const preexistingStudentLogin = 'vsgalbiero@gmail.com';
const coordinatorLogin = 'felipe.de.paula@example.com';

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
  for (const offering of classGroup.offerings) {
    assert(
      offering.assignments.length === 1,
      `${offering.subject.name} deve possuir um professor.`,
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
  for (const login of expectedProfessors) {
    const account = await database.account.findUnique({
      where: { loginNormalized: login },
      select: { id: true, role: true, status: true },
    });
    assert(account, `Conta docente ausente para ${login}.`);
    assert(account.role === Role.PROFESSOR, `Papel incorreto para ${login}.`);
    assert(account.status === 'ACTIVE', `Conta docente inativa para ${login}.`);
    const classes = await service.getProfessorClasses(account.id);
    assert(classes.status === 'ok', `Consulta docente indisponível para ${login}.`);
    assert(classes.value.length === 1, `${login} deve visualizar uma turma.`);
    const professorClass = classes.value[0];
    assert(professorClass, `${login} deve visualizar uma turma.`);
    assert(professorClass.subjects.length === 1, `${login} deve visualizar uma disciplina.`);
    assert(professorClass.students.length === 7, `${login} deve visualizar sete alunos.`);
  }

  for (const login of expectedStudents) {
    const account = await database.account.findUnique({
      where: { loginNormalized: login },
      select: { id: true, role: true, status: true },
    });
    assert(account, `Conta discente ausente para ${login}.`);
    assert(account.role === Role.STUDENT, `Papel incorreto para ${login}.`);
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
      status: true,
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
    coordinatorAccount.role === Role.COORDINATOR && coordinatorAccount.status === 'ACTIVE',
    'Felipe de Paula não está ativo como coordenador.',
  );
  assert(
    coordinatorAccount.coordinator?.assignments.length === 1 &&
      coordinatorAccount.coordinator.assignments[0]?.course.code === 'ES',
    'Felipe de Paula deve possuir um único vínculo ativo com Engenharia de Software.',
  );
  const coordinatorClasses = await service.getProfessorClasses(coordinatorAccount.id);
  assert(coordinatorClasses.status === 'ok', 'Consulta do coordenador indisponível.');
  assert(
    coordinatorClasses.value.length === 1 && coordinatorClasses.value[0]?.subjects.length === 6,
    'Felipe de Paula deve visualizar uma turma com seis disciplinas.',
  );

  const preexistingAccount = await database.account.findUnique({
    where: { loginNormalized: preexistingStudentLogin },
    select: {
      id: true,
      role: true,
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
    preexistingAccount.role === Role.STUDENT && preexistingAccount.status === 'ACTIVE',
    'Conta preexistente de Vinicius Eduardo não está ativa como aluno.',
  );
  const preexistingSubjects = await service.getStudentSubjects(preexistingAccount.id);
  assert(preexistingSubjects.status === 'ok', 'Consulta de Vinicius Eduardo indisponível.');
  assert(
    preexistingSubjects.value.filter((subject) => subject.classGroup?.code === 'ES-4-NOTURNO')
      .length === 6,
    'Vinicius Eduardo deve visualizar seis disciplinas do 4º período.',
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
        professors: expectedProfessors.length,
        students: classGroup.enrollments.length,
        academicTerms: terms.map((term) => term.code),
        coordinator: {
          login: coordinatorLogin,
          role: coordinatorAccount.role,
          activeCourseAssignments: coordinatorAccount.coordinator.assignments.length,
        },
        scheduleEntries: [...scheduleByWeekday.values()].flat().length,
        weeklyMinutes,
        preservedCredentialPolicy: 'reused account hashes are not overwritten or assumed',
        accountsValidated: expectedProfessors.length + expectedStudents.length + 2,
        scheduleConflicts: 0,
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
