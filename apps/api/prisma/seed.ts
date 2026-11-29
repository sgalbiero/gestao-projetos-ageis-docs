import { PrismaPg } from '@prisma/adapter-pg';
import { z } from 'zod';

import { PrismaClient } from '../src/generated/prisma/client.js';
import { Role } from '../src/generated/prisma/enums.js';
import { hashPassword } from '../src/security/password.js';

const configuration = z
  .object({
    DATABASE_URL: z.string().min(1),
    DEMO_DEFAULT_PASSWORD: z.string().min(12).max(256),
  })
  .parse(process.env);

const database = new PrismaClient({
  adapter: new PrismaPg({ connectionString: configuration.DATABASE_URL }),
});

const professors = [
  { name: 'Anderson', login: 'anderson@example.com', subjectCode: 'MAT-DIS' },
  { name: 'Hilton', login: 'hilton@example.com', subjectCode: 'ECO' },
  { name: 'Saulo', login: 'saulo@example.com', subjectCode: 'IHC' },
  { name: 'Felipe', login: 'felipe@example.com', subjectCode: 'POO-II' },
  { name: 'Igor', login: 'igor@example.com', subjectCode: 'GP' },
  { name: 'Jhones', login: 'jhones@example.com', subjectCode: 'REDES' },
] as const;

const students = [
  { name: 'João Augusto', login: 'joao.augusto@example.com' },
  { name: 'João Victor', login: 'joao.victor@example.com' },
  { name: 'Pedro Wincler', login: 'pedro.wincler@example.com' },
  { name: 'Phellipe Harry', login: 'phellipe.harry@example.com' },
  { name: 'Matheus Pereira', login: 'matheus.pereira@example.com' },
  {
    name: 'Vinicius Eduardo Sgalbiero',
    login: 'vsgalbiero@gmail.com',
    legacyDemoLogin: 'vinicius.eduardo@example.com',
  },
  { name: 'Júlio', login: 'julio@example.com' },
] as const;
const coordinator = { name: 'Felipe de Paula', login: 'felipe.de.paula@example.com' } as const;

const subjects = [
  {
    code: 'MAT-DIS',
    name: 'Matemática Discreta',
    schedules: [{ weekday: 1, startsAt: '18:50', endsAt: '20:15' }],
  },
  {
    code: 'ECO',
    name: 'Economia',
    schedules: [{ weekday: 1, startsAt: '20:40', endsAt: '22:20' }],
  },
  {
    code: 'IHC',
    name: 'Interação Humano-Computador',
    schedules: [
      { weekday: 2, startsAt: '18:50', endsAt: '20:15' },
      { weekday: 2, startsAt: '20:40', endsAt: '22:20' },
    ],
  },
  {
    code: 'POO-II',
    name: 'Programação Orientada a Objetos II',
    schedules: [
      { weekday: 3, startsAt: '18:50', endsAt: '20:15' },
      { weekday: 3, startsAt: '20:40', endsAt: '22:20' },
    ],
  },
  {
    code: 'GP',
    name: 'Gestão de Projetos',
    schedules: [
      { weekday: 4, startsAt: '18:50', endsAt: '20:15' },
      { weekday: 4, startsAt: '20:40', endsAt: '22:20' },
    ],
  },
  {
    code: 'REDES',
    name: 'Redes',
    schedules: [
      { weekday: 5, startsAt: '18:50', endsAt: '20:15' },
      { weekday: 5, startsAt: '20:40', endsAt: '22:20' },
    ],
  },
] as const;

function normalizedLogin(value: string) {
  return value.trim().toLocaleLowerCase('pt-BR');
}

function folded(value: string) {
  return value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .trim()
    .toLocaleLowerCase('pt-BR');
}

function time(value: string) {
  return new Date(`1970-01-01T${value}:00.000Z`);
}

async function passwordHashes() {
  const entries = [...professors, ...students, coordinator];
  const hashes = new Map<string, string>();
  for (const entry of entries) {
    hashes.set(entry.login, await hashPassword(configuration.DEMO_DEFAULT_PASSWORD));
  }
  return hashes;
}

async function seed() {
  const hashes = await passwordHashes();
  const summary = await database.$transaction(
    async (transaction) => {
      const created: string[] = [];
      const reused: string[] = [];
      const updated: string[] = [];

      const institutionMatches = await transaction.institution.findMany({
        where: {
          OR: [
            { code: 'FANS' },
            { name: { equals: 'Faculdade de Nova Serrana', mode: 'insensitive' } },
          ],
        },
      });
      if (institutionMatches.length > 1) {
        throw new Error('Mais de uma instituição corresponde à FANS; população cancelada.');
      }
      const institution = institutionMatches[0]
        ? await transaction.institution.update({
            where: { id: institutionMatches[0].id },
            data: { active: true },
          })
        : await transaction.institution.create({
            data: { code: 'FANS', name: 'Faculdade de Nova Serrana' },
          });
      (institutionMatches[0] ? reused : created).push('instituição FANS');

      const courseMatches = await transaction.course.findMany({
        where: {
          OR: [{ code: 'ES' }, { name: { equals: 'Engenharia de Software', mode: 'insensitive' } }],
        },
      });
      if (courseMatches.length > 1) {
        throw new Error(
          'Mais de um curso corresponde a Engenharia de Software; população cancelada.',
        );
      }
      const course = courseMatches[0]
        ? await transaction.course.update({
            where: { id: courseMatches[0].id },
            data: { institutionId: institution.id, active: true },
          })
        : await transaction.course.create({
            data: {
              institutionId: institution.id,
              code: 'ES',
              name: 'Engenharia de Software',
            },
          });
      (courseMatches[0] ? updated : created).push('curso Engenharia de Software');

      const periodMatches = await transaction.academicPeriod.findMany({
        where: {
          OR: [{ code: '4' }, { name: { equals: '4º período', mode: 'insensitive' } }],
        },
      });
      if (periodMatches.length > 1) {
        throw new Error('Mais de um período corresponde ao 4º período; população cancelada.');
      }
      const period = periodMatches[0]
        ? await transaction.academicPeriod.update({
            where: { id: periodMatches[0].id },
            data: { active: true },
          })
        : await transaction.academicPeriod.create({
            data: { code: '4', name: '4º período' },
          });
      (periodMatches[0] ? reused : created).push('4º período');

      await transaction.academicTerm.upsert({
        where: { code: '1/2026' },
        create: { code: '1/2026', year: 2026, semester: 1 },
        update: { active: true },
      });
      const term = await transaction.academicTerm.upsert({
        where: { code: '2/2026' },
        create: { code: '2/2026', year: 2026, semester: 2 },
        update: { active: true },
      });

      const classMatches = await transaction.classGroup.findMany({
        where: {
          OR: [
            { code: 'ES-4-NOTURNO' },
            {
              name: {
                equals: 'Engenharia de Software — 4º período',
                mode: 'insensitive',
              },
            },
          ],
        },
      });
      if (classMatches.length > 1) {
        throw new Error('Mais de uma turma corresponde a ES-4-NOTURNO; população cancelada.');
      }
      const classGroup = classMatches[0]
        ? await transaction.classGroup.update({
            where: { id: classMatches[0].id },
            data: {
              courseId: course.id,
              periodId: period.id,
              termId: term.id,
              shift: 'NOTURNO',
              active: true,
            },
          })
        : await transaction.classGroup.create({
            data: {
              courseId: course.id,
              periodId: period.id,
              termId: term.id,
              code: 'ES-4-NOTURNO',
              name: 'Engenharia de Software — 4º período',
              shift: 'NOTURNO',
            },
          });
      (classMatches[0] ? updated : created).push('turma ES-4-NOTURNO');

      const offeringBySubjectCode = new Map<string, { id: string }>();
      for (const definition of subjects) {
        const matches = await transaction.subject.findMany({
          where: {
            OR: [
              { code: definition.code },
              { name: { equals: definition.name, mode: 'insensitive' } },
            ],
          },
        });
        if (matches.length > 1) {
          throw new Error(
            `Mais de uma disciplina corresponde a ${definition.name}; população cancelada.`,
          );
        }
        const subject = matches[0]
          ? await transaction.subject.update({
              where: { id: matches[0].id },
              data: { active: true },
            })
          : await transaction.subject.create({
              data: { code: definition.code, name: definition.name },
            });
        (matches[0] ? reused : created).push(`disciplina ${definition.name}`);

        const offering = await transaction.subjectOffering.upsert({
          where: {
            classGroupId_subjectId: { classGroupId: classGroup.id, subjectId: subject.id },
          },
          create: {
            courseId: course.id,
            periodId: period.id,
            subjectId: subject.id,
            classGroupId: classGroup.id,
          },
          update: {
            courseId: course.id,
            periodId: period.id,
            active: true,
          },
        });
        offeringBySubjectCode.set(definition.code, offering);

        for (const schedule of definition.schedules) {
          await transaction.classSchedule.upsert({
            where: {
              offeringId_weekday_startsAt: {
                offeringId: offering.id,
                weekday: schedule.weekday,
                startsAt: time(schedule.startsAt),
              },
            },
            create: {
              offeringId: offering.id,
              weekday: schedule.weekday,
              startsAt: time(schedule.startsAt),
              endsAt: time(schedule.endsAt),
            },
            update: { endsAt: time(schedule.endsAt) },
          });
        }
      }

      async function ensureAccount(definition: { name: string; login: string }, role: Role) {
        const roleAccounts = await transaction.account.findMany({
          where: { role },
          select: { id: true, name: true, loginNormalized: true, role: true },
        });
        const candidates = roleAccounts.filter(
          (account) =>
            account.loginNormalized === normalizedLogin(definition.login) ||
            folded(account.name) === folded(definition.name),
        );
        if (candidates.length > 1) {
          throw new Error(`Correspondência ambígua para ${definition.name}; população cancelada.`);
        }
        const conflictingLogin = await transaction.account.findUnique({
          where: { loginNormalized: normalizedLogin(definition.login) },
          select: { id: true, role: true },
        });
        if (conflictingLogin && conflictingLogin.role !== role) {
          throw new Error(
            `O login de ${definition.name} pertence a outro perfil; população cancelada.`,
          );
        }
        if (candidates[0]) {
          reused.push(`conta ${definition.login}`);
          return candidates[0];
        }
        const passwordHash = hashes.get(definition.login);
        if (!passwordHash) throw new Error(`Hash ausente para ${definition.login}.`);
        const account = await transaction.account.create({
          data: {
            name: definition.name,
            login: definition.login,
            loginNormalized: normalizedLogin(definition.login),
            role,
            passwordHash,
            mustChangePassword: false,
          },
          select: { id: true, name: true, loginNormalized: true, role: true },
        });
        created.push(`conta ${definition.login}`);
        return account;
      }

      for (const definition of professors) {
        const account = await ensureAccount(definition, Role.PROFESSOR);
        const professor = await transaction.professor.upsert({
          where: { accountId: account.id },
          create: { accountId: account.id },
          update: {},
        });
        const offering = offeringBySubjectCode.get(definition.subjectCode);
        if (!offering) throw new Error(`Oferta ausente para ${definition.subjectCode}.`);
        await transaction.professorAssignment.upsert({
          where: {
            professorId_offeringId: { professorId: professor.id, offeringId: offering.id },
          },
          create: { professorId: professor.id, offeringId: offering.id },
          update: { active: true },
        });
      }

      const coordinatorAccount = await ensureAccount(coordinator, Role.COORDINATOR);
      const courseCoordinator = await transaction.courseCoordinator.upsert({
        where: { accountId: coordinatorAccount.id },
        create: { accountId: coordinatorAccount.id },
        update: {},
      });
      await transaction.courseCoordinatorAssignment.upsert({
        where: {
          coordinatorId_courseId: { coordinatorId: courseCoordinator.id, courseId: course.id },
        },
        create: { coordinatorId: courseCoordinator.id, courseId: course.id },
        update: { active: true },
      });

      for (const definition of students) {
        const account = await ensureAccount(definition, Role.STUDENT);
        const student = await transaction.student.upsert({
          where: { accountId: account.id },
          create: { accountId: account.id },
          update: {},
        });
        await transaction.studentEnrollment.upsert({
          where: {
            studentId_courseId_periodId_termId: {
              studentId: student.id,
              courseId: course.id,
              periodId: period.id,
              termId: term.id,
            },
          },
          create: {
            studentId: student.id,
            courseId: course.id,
            periodId: period.id,
            termId: term.id,
            classGroupId: classGroup.id,
          },
          update: { classGroupId: classGroup.id, active: true },
        });
        if ('legacyDemoLogin' in definition) {
          const legacyDemoAccount = await transaction.account.findUnique({
            where: { loginNormalized: normalizedLogin(definition.legacyDemoLogin) },
            include: { student: true },
          });
          if (
            legacyDemoAccount?.student &&
            legacyDemoAccount.id !== account.id &&
            legacyDemoAccount.role === Role.STUDENT
          ) {
            const deactivated = await transaction.studentEnrollment.updateMany({
              where: {
                studentId: legacyDemoAccount.student.id,
                courseId: course.id,
                periodId: period.id,
                active: true,
              },
              data: { active: false, version: { increment: 1 } },
            });
            if (deactivated.count > 0) {
              updated.push('matrícula duplicada anterior de Vinicius Eduardo');
            }
          }
        }
      }

      return { created, reused, updated };
    },
    { isolationLevel: 'Serializable' },
  );

  console.log(
    JSON.stringify(
      {
        status: 'ok',
        created: summary.created,
        reused: summary.reused,
        updated: summary.updated,
        demoLogins: [...professors, ...students, coordinator].map(({ name, login }) => ({
          name,
          login,
        })),
        passwordSource: 'DEMO_DEFAULT_PASSWORD',
      },
      null,
      2,
    ),
  );
}

void seed()
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : 'Falha desconhecida na população.');
    process.exitCode = 1;
  })
  .finally(() => database.$disconnect());
