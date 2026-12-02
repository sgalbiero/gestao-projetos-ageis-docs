import { PrismaPg } from '@prisma/adapter-pg';
import { z } from 'zod';

import { PrismaClient } from '../src/generated/prisma/client.js';
import {
  AccountStatus,
  GradeComponent,
  PublicationStatus,
  Role,
} from '../src/generated/prisma/enums.js';
import { hashPassword } from '../src/security/password.js';

const configuration = z
  .object({
    DATABASE_URL: z.string().min(1),
    VISUAL_QA_PASSWORD: z.string().min(12).max(256),
  })
  .parse(process.env);

const database = new PrismaClient({
  adapter: new PrismaPg({ connectionString: configuration.DATABASE_URL }),
});

const accounts = {
  student: {
    name: 'QA Visual — Aluno Fictício',
    login: 'qa.visual.aluno@example.test',
    role: Role.STUDENT,
  },
  professor: {
    name: 'QA Visual — Professor Fictício',
    login: 'qa.visual.professor@example.test',
    role: Role.PROFESSOR,
  },
  coordinator: {
    name: 'QA Visual — Coordenador Fictício',
    login: 'qa.visual.coordenador@example.test',
    role: Role.COORDINATOR,
  },
} as const;

function normalizedLogin(value: string) {
  return value.trim().toLocaleLowerCase('pt-BR');
}

async function createOrReuseAccount(
  transaction: Parameters<Parameters<typeof database.$transaction>[0]>[0],
  definition: (typeof accounts)[keyof typeof accounts],
  passwordHash: string,
) {
  const loginNormalized = normalizedLogin(definition.login);
  const existing = await transaction.account.findUnique({ where: { loginNormalized } });
  if (existing) {
    if (existing.role !== definition.role || existing.name !== definition.name) {
      throw new Error(`O login reservado de QA ${definition.login} já possui outra identidade.`);
    }
    return { account: existing, created: false };
  }
  const account = await transaction.account.create({
    data: {
      name: definition.name,
      login: definition.login,
      loginNormalized,
      role: definition.role,
      roles: [definition.role],
      passwordHash,
      status: AccountStatus.ACTIVE,
      mustChangePassword: false,
    },
  });
  return { account, created: true };
}

async function applyFixture() {
  const passwordHash = await hashPassword(configuration.VISUAL_QA_PASSWORD);
  const result = await database.$transaction(
    async (transaction) => {
      const course = await transaction.course.findUnique({ where: { code: 'ES' } });
      const institution = await transaction.institution.findUnique({ where: { code: 'FANS' } });
      const period = await transaction.academicPeriod.findUnique({ where: { code: '4' } });
      const term = await transaction.academicTerm.findUnique({ where: { code: '2/2026' } });
      const classGroup = await transaction.classGroup.findUnique({
        where: { code: 'ES-4-NOTURNO' },
        include: { offerings: { include: { subject: true, schedules: true } } },
      });
      if (!course || !institution || !period || !term || !classGroup) {
        throw new Error(
          'A estrutura acadêmica fictícia deve ser populada antes do fixture visual.',
        );
      }

      const qaCourse = await transaction.course.upsert({
        where: { code: 'QA-VISUAL' },
        create: {
          institutionId: institution.id,
          code: 'QA-VISUAL',
          name: 'Cenários sintéticos — QA visual',
        },
        update: { institutionId: institution.id, active: true },
      });
      const qaClassGroup = await transaction.classGroup.upsert({
        where: { code: 'QA-VISUAL-2-2026' },
        create: {
          courseId: qaCourse.id,
          periodId: period.id,
          termId: term.id,
          code: 'QA-VISUAL-2-2026',
          name: 'Turma sintética — resultado final',
          shift: 'NOTURNO',
        },
        update: {
          courseId: qaCourse.id,
          periodId: period.id,
          termId: term.id,
          active: true,
        },
      });
      const qaSubject = await transaction.subject.upsert({
        where: { code: 'QA-FINAL' },
        create: { code: 'QA-FINAL', name: 'Cenário sintético — Resultado final' },
        update: { name: 'Cenário sintético — Resultado final', active: true },
      });
      const qaOffering = await transaction.subjectOffering.upsert({
        where: {
          classGroupId_subjectId: { classGroupId: qaClassGroup.id, subjectId: qaSubject.id },
        },
        create: {
          courseId: qaCourse.id,
          periodId: period.id,
          subjectId: qaSubject.id,
          classGroupId: qaClassGroup.id,
        },
        update: { courseId: qaCourse.id, periodId: period.id, active: true },
      });
      await transaction.classSchedule.upsert({
        where: {
          offeringId_weekday_startsAt: {
            offeringId: qaOffering.id,
            weekday: 6,
            startsAt: new Date('1970-01-01T09:00:00.000Z'),
          },
        },
        create: {
          offeringId: qaOffering.id,
          weekday: 6,
          startsAt: new Date('1970-01-01T09:00:00.000Z'),
          endsAt: new Date('1970-01-01T10:00:00.000Z'),
        },
        update: { endsAt: new Date('1970-01-01T10:00:00.000Z') },
      });

      const scenarioCourse = await transaction.course.upsert({
        where: { code: 'QA-CENARIOS' },
        create: {
          institutionId: institution.id,
          code: 'QA-CENARIOS',
          name: 'Estados acadêmicos — QA visual',
        },
        update: { institutionId: institution.id, active: true },
      });
      const scenarioClassGroup = await transaction.classGroup.upsert({
        where: { code: 'QA-CENARIOS-2-2026' },
        create: {
          courseId: scenarioCourse.id,
          periodId: period.id,
          termId: term.id,
          code: 'QA-CENARIOS-2-2026',
          name: 'Turma sintética — estados acadêmicos',
          shift: 'NOTURNO',
        },
        update: {
          courseId: scenarioCourse.id,
          periodId: period.id,
          termId: term.id,
          active: true,
        },
      });
      const offeringByCode = new Map<string, { id: string }>();
      for (const sourceOffering of classGroup.offerings) {
        const scenarioOffering = await transaction.subjectOffering.upsert({
          where: {
            classGroupId_subjectId: {
              classGroupId: scenarioClassGroup.id,
              subjectId: sourceOffering.subjectId,
            },
          },
          create: {
            courseId: scenarioCourse.id,
            periodId: period.id,
            subjectId: sourceOffering.subjectId,
            classGroupId: scenarioClassGroup.id,
          },
          update: { courseId: scenarioCourse.id, periodId: period.id, active: true },
        });
        offeringByCode.set(sourceOffering.subject.code, scenarioOffering);
        for (const schedule of sourceOffering.schedules) {
          await transaction.classSchedule.upsert({
            where: {
              offeringId_weekday_startsAt: {
                offeringId: scenarioOffering.id,
                weekday: schedule.weekday,
                startsAt: schedule.startsAt,
              },
            },
            create: {
              offeringId: scenarioOffering.id,
              weekday: schedule.weekday,
              startsAt: schedule.startsAt,
              endsAt: schedule.endsAt,
            },
            update: { endsAt: schedule.endsAt },
          });
        }
      }

      const created: string[] = [];
      const reused: string[] = [];
      const fixtureAccounts = new Map<string, { id: string }>();
      for (const definition of Object.values(accounts)) {
        const ensured = await createOrReuseAccount(transaction, definition, passwordHash);
        fixtureAccounts.set(definition.login, ensured.account);
        (ensured.created ? created : reused).push(definition.login);
      }

      const studentAccount = fixtureAccounts.get(accounts.student.login);
      const professorAccount = fixtureAccounts.get(accounts.professor.login);
      const coordinatorAccount = fixtureAccounts.get(accounts.coordinator.login);
      if (!studentAccount || !professorAccount || !coordinatorAccount) {
        throw new Error('Contas de QA incompletas.');
      }

      const student = await transaction.student.upsert({
        where: { accountId: studentAccount.id },
        create: { accountId: studentAccount.id },
        update: {},
      });
      const staleEnrollment = await transaction.studentEnrollment.findUnique({
        where: {
          studentId_courseId_periodId_termId: {
            studentId: student.id,
            courseId: course.id,
            periodId: period.id,
            termId: term.id,
          },
        },
      });
      if (staleEnrollment) {
        await transaction.grade.deleteMany({ where: { enrollmentId: staleEnrollment.id } });
        await transaction.attendanceEntry.deleteMany({
          where: { enrollmentId: staleEnrollment.id },
        });
        await transaction.studentEnrollment.delete({ where: { id: staleEnrollment.id } });
      }
      const enrollment = await transaction.studentEnrollment.upsert({
        where: {
          studentId_courseId_periodId_termId: {
            studentId: student.id,
            courseId: scenarioCourse.id,
            periodId: period.id,
            termId: term.id,
          },
        },
        create: {
          studentId: student.id,
          courseId: scenarioCourse.id,
          periodId: period.id,
          termId: term.id,
          classGroupId: scenarioClassGroup.id,
        },
        update: { active: true, classGroupId: scenarioClassGroup.id },
      });
      const qaEnrollment = await transaction.studentEnrollment.upsert({
        where: {
          studentId_courseId_periodId_termId: {
            studentId: student.id,
            courseId: qaCourse.id,
            periodId: period.id,
            termId: term.id,
          },
        },
        create: {
          studentId: student.id,
          courseId: qaCourse.id,
          periodId: period.id,
          termId: term.id,
          classGroupId: qaClassGroup.id,
        },
        update: { active: true, classGroupId: qaClassGroup.id },
      });

      const professor = await transaction.professor.upsert({
        where: { accountId: professorAccount.id },
        create: { accountId: professorAccount.id },
        update: {},
      });
      await transaction.professorAssignment.deleteMany({
        where: {
          professorId: professor.id,
          offeringId: { in: classGroup.offerings.map((offering) => offering.id) },
        },
      });
      for (const subjectCode of ['MAT-DIS', 'ECO']) {
        const offering = offeringByCode.get(subjectCode);
        if (!offering) throw new Error(`Oferta ${subjectCode} ausente no ambiente fictício.`);
        await transaction.professorAssignment.upsert({
          where: {
            professorId_offeringId: { professorId: professor.id, offeringId: offering.id },
          },
          create: { professorId: professor.id, offeringId: offering.id },
          update: { active: true },
        });
      }

      const coordinator = await transaction.courseCoordinator.upsert({
        where: { accountId: coordinatorAccount.id },
        create: { accountId: coordinatorAccount.id },
        update: {},
      });
      await transaction.courseCoordinatorAssignment.deleteMany({
        where: { coordinatorId: coordinator.id, courseId: course.id },
      });
      await transaction.courseCoordinatorAssignment.upsert({
        where: {
          coordinatorId_courseId: { coordinatorId: coordinator.id, courseId: qaCourse.id },
        },
        create: { coordinatorId: coordinator.id, courseId: qaCourse.id },
        update: { active: true },
      });
      await transaction.courseCoordinatorAssignment.upsert({
        where: {
          coordinatorId_courseId: {
            coordinatorId: coordinator.id,
            courseId: scenarioCourse.id,
          },
        },
        create: { coordinatorId: coordinator.id, courseId: scenarioCourse.id },
        update: { active: true },
      });

      await transaction.grade.deleteMany({
        where: { enrollmentId: { in: [enrollment.id, qaEnrollment.id] } },
      });
      const meetings = await transaction.classMeeting.findMany({
        where: { offeringId: { in: [...offeringByCode.values()].map((offering) => offering.id) } },
        select: { id: true },
      });
      if (meetings.length > 0) {
        await transaction.attendanceEntry.deleteMany({
          where: {
            enrollmentId: enrollment.id,
            meetingId: { in: meetings.map((meeting) => meeting.id) },
          },
        });
      }

      const today = new Date('2026-11-29T00:00:00.000Z');
      const grade = async (
        subjectCode: string,
        component: GradeComponent,
        score: number,
        status: PublicationStatus,
      ) => {
        const offering = offeringByCode.get(subjectCode);
        if (!offering) throw new Error(`Oferta ${subjectCode} ausente no ambiente fictício.`);
        await transaction.grade.create({
          data: {
            offeringId: offering.id,
            enrollmentId: enrollment.id,
            component,
            score,
            status,
            examDate: today,
            publishedAt: status === PublicationStatus.PUBLISHED ? today : null,
          },
        });
      };

      await grade('MAT-DIS', GradeComponent.STAGE_1, 18, PublicationStatus.DRAFT);
      await grade('IHC', GradeComponent.STAGE_1, 0, PublicationStatus.PUBLISHED);
      await grade('POO-II', GradeComponent.STAGE_1, 20, PublicationStatus.PUBLISHED);
      await grade('POO-II', GradeComponent.STAGE_2, 24, PublicationStatus.PUBLISHED);
      await grade('GP', GradeComponent.STAGE_1, 20, PublicationStatus.PUBLISHED);
      await grade('GP', GradeComponent.STAGE_2, 24, PublicationStatus.PUBLISHED);
      await grade('GP', GradeComponent.STAGE_3, 30, PublicationStatus.PUBLISHED);
      for (const [component, score] of [
        [GradeComponent.STAGE_1, 20],
        [GradeComponent.STAGE_2, 24],
        [GradeComponent.STAGE_3, 30],
      ] as const) {
        await transaction.grade.create({
          data: {
            offeringId: qaOffering.id,
            enrollmentId: qaEnrollment.id,
            component,
            score,
            status: PublicationStatus.PUBLISHED,
            examDate: today,
            publishedAt: today,
          },
        });
      }
      await transaction.grade.create({
        data: {
          classGroupId: qaClassGroup.id,
          enrollmentId: qaEnrollment.id,
          component: GradeComponent.INTERDISCIPLINARY,
          score: 8,
          status: PublicationStatus.PUBLISHED,
          examDate: today,
          publishedAt: today,
        },
      });

      const attendance = async (subjectCode: string, absenceUnits: 2 | 4, slot: number) => {
        const offering = offeringByCode.get(subjectCode);
        if (!offering) throw new Error(`Oferta ${subjectCode} ausente no ambiente fictício.`);
        const meeting = await transaction.classMeeting.upsert({
          where: {
            offeringId_occurredOn_slot: {
              offeringId: offering.id,
              occurredOn: today,
              slot,
            },
          },
          create: { offeringId: offering.id, occurredOn: today, slot, units: absenceUnits },
          update: { units: absenceUnits },
        });
        await transaction.attendanceEntry.create({
          data: { meetingId: meeting.id, enrollmentId: enrollment.id, absenceUnits },
        });
      };
      await attendance('MAT-DIS', 2, 901);
      await attendance('IHC', 4, 902);

      const qaProfessorAssignments = await transaction.professorAssignment.count({
        where: { professorId: professor.id, active: true },
      });
      const unlinkedOffering = offeringByCode.get('IHC');
      const unlinked = unlinkedOffering
        ? !(await transaction.professorAssignment.findUnique({
            where: {
              professorId_offeringId: {
                professorId: professor.id,
                offeringId: unlinkedOffering.id,
              },
            },
          }))
        : false;
      if (qaProfessorAssignments !== 2 || !unlinked) {
        throw new Error('O cenário de professor sem vínculo não ficou isolado como esperado.');
      }

      return {
        created,
        reused,
        accounts: Object.values(accounts).map(({ name, login, role }) => ({ name, login, role })),
        scenarios: [
          'quatro notas pendentes e zero faltas',
          'rascunho oculto',
          'nota zero publicada',
          'resultado parcial',
          'resultado final',
          'faltas de 0, 2 e 4 horários',
          'professor sem vínculo em oferta não atribuída',
        ],
      };
    },
    { isolationLevel: 'Serializable' },
  );

  console.log(JSON.stringify({ status: 'ok', ...result }, null, 2));
}

void applyFixture()
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : 'Falha desconhecida no fixture de QA.');
    process.exitCode = 1;
  })
  .finally(() => database.$disconnect());
