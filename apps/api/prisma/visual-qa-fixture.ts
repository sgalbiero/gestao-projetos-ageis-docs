import { PrismaPg } from '@prisma/adapter-pg';
import { z } from 'zod';

import { PrismaClient } from '../src/generated/prisma/client.js';
import {
  AccountStatus,
  GradeComponent,
  PublicationStatus,
  Role,
  TuitionChargeStatus,
} from '../src/generated/prisma/enums.js';
import { hashPassword } from '../src/security/password.js';

const configuration = z
  .object({
    DATABASE_URL: z.string().min(1),
    DEMO_DEFAULT_PASSWORD: z.string().min(12).max(256),
    QA_VISUAL_PURGE_FINANCIAL: z
      .enum(['true', 'false'])
      .default('false')
      .transform((value) => value === 'true'),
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
  finance: {
    name: 'QA Visual — Financeiro Fictício',
    login: 'qa.visual.financeiro@example.test',
    role: Role.FINANCE,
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
  const roles =
    definition.role === Role.PROFESSOR ? [Role.PROFESSOR, Role.COORDINATOR] : [definition.role];
  const existing = await transaction.account.findUnique({ where: { loginNormalized } });
  if (existing) {
    if (existing.role !== definition.role || existing.name !== definition.name) {
      throw new Error(`O login reservado de QA ${definition.login} já possui outra identidade.`);
    }
    const account = await transaction.account.update({
      where: { id: existing.id },
      data: {
        passwordHash,
        roles,
        status: AccountStatus.ACTIVE,
        disabledAt: null,
        mustChangePassword: false,
        version: { increment: 1 },
      },
    });
    await transaction.session.updateMany({
      where: { accountId: existing.id, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    return { account, created: false };
  }
  const account = await transaction.account.create({
    data: {
      name: definition.name,
      login: definition.login,
      loginNormalized,
      role: definition.role,
      roles,
      passwordHash,
      status: AccountStatus.ACTIVE,
      mustChangePassword: false,
    },
  });
  return { account, created: true };
}

async function applyFixture() {
  const passwordHash = await hashPassword(configuration.DEMO_DEFAULT_PASSWORD);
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

      const obsoleteCourse = await transaction.course.findUnique({
        where: { code: 'QA-VISUAL' },
        include: { classes: true, enrollments: true, offerings: true },
      });
      const obsoleteSubject = await transaction.subject.findUnique({
        where: { code: 'QA-FINAL' },
        include: { offerings: true },
      });
      const obsoleteClassGroupIds = obsoleteCourse?.classes.map(({ id }) => id) ?? [];
      const obsoleteEnrollmentIds = obsoleteCourse?.enrollments.map(({ id }) => id) ?? [];
      const obsoleteOfferingIds = [
        ...(obsoleteCourse?.offerings.map(({ id }) => id) ?? []),
        ...(obsoleteSubject?.offerings.map(({ id }) => id) ?? []),
      ].filter((id, index, ids) => ids.indexOf(id) === index);
      const obsoleteMeetingIds = (
        await transaction.classMeeting.findMany({
          where: { offeringId: { in: obsoleteOfferingIds } },
          select: { id: true },
        })
      ).map(({ id }) => id);
      const obsoleteCharges = await transaction.tuitionCharge.findMany({
        where: { enrollmentId: { in: obsoleteEnrollmentIds } },
        select: { id: true },
      });
      const obsoleteChargeIds = obsoleteCharges.map(({ id }) => id);
      const obsoleteBenefits = await transaction.scholarshipBenefit.findMany({
        where: { enrollmentId: { in: obsoleteEnrollmentIds } },
        select: { id: true },
      });
      const obsoleteBenefitIds = obsoleteBenefits.map(({ id }) => id);
      const externallyAppliedBenefits = await transaction.tuitionCharge.count({
        where: {
          appliedScholarshipId: { in: obsoleteBenefitIds },
          id: { notIn: obsoleteChargeIds },
        },
      });
      if (externallyAppliedBenefits > 0) {
        throw new Error(
          'O cenário obsoleto QA-VISUAL possui bolsa aplicada fora da matrícula sintética e não pode ser removido automaticamente.',
        );
      }
      if (
        (obsoleteChargeIds.length > 0 || obsoleteBenefitIds.length > 0) &&
        !configuration.QA_VISUAL_PURGE_FINANCIAL
      ) {
        throw new Error(
          `A remoção de QA-VISUAL exige autorização explícita para excluir ${String(obsoleteChargeIds.length)} cobrança(s) e ${String(obsoleteBenefitIds.length)} bolsa(s) sintéticas vinculadas.`,
        );
      }
      await transaction.paymentConfirmation.deleteMany({
        where: { chargeId: { in: obsoleteChargeIds } },
      });
      await transaction.tuitionCharge.updateMany({
        where: { id: { in: obsoleteChargeIds } },
        data: { appliedScholarshipId: null },
      });
      await transaction.scholarshipBenefit.deleteMany({
        where: { id: { in: obsoleteBenefitIds } },
      });
      await transaction.tuitionCharge.deleteMany({
        where: { id: { in: obsoleteChargeIds } },
      });
      await transaction.attendanceEntry.deleteMany({
        where: {
          OR: [
            { enrollmentId: { in: obsoleteEnrollmentIds } },
            { meetingId: { in: obsoleteMeetingIds } },
          ],
        },
      });
      await transaction.grade.deleteMany({
        where: {
          OR: [
            { enrollmentId: { in: obsoleteEnrollmentIds } },
            { offeringId: { in: obsoleteOfferingIds } },
            { classGroupId: { in: obsoleteClassGroupIds } },
          ],
        },
      });
      await transaction.classMeeting.deleteMany({
        where: { offeringId: { in: obsoleteOfferingIds } },
      });
      await transaction.classSchedule.deleteMany({
        where: { offeringId: { in: obsoleteOfferingIds } },
      });
      await transaction.professorAssignment.deleteMany({
        where: { offeringId: { in: obsoleteOfferingIds } },
      });
      if (obsoleteCourse) {
        await transaction.courseCoordinatorAssignment.deleteMany({
          where: { courseId: obsoleteCourse.id },
        });
      }
      await transaction.studentEnrollment.deleteMany({
        where: { id: { in: obsoleteEnrollmentIds } },
      });
      await transaction.subjectOffering.deleteMany({
        where: { id: { in: obsoleteOfferingIds } },
      });
      await transaction.classGroup.deleteMany({
        where: { id: { in: obsoleteClassGroupIds } },
      });
      if (obsoleteCourse) {
        await transaction.course.delete({ where: { id: obsoleteCourse.id } });
      }
      if (obsoleteSubject) {
        await transaction.subject.delete({ where: { id: obsoleteSubject.id } });
      }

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
      const fixtureAccounts = new Map<string, { id: string; roles: Role[] }>();
      for (const definition of Object.values(accounts)) {
        const ensured = await createOrReuseAccount(transaction, definition, passwordHash);
        fixtureAccounts.set(definition.login, ensured.account);
        (ensured.created ? created : reused).push(definition.login);
      }

      const studentAccount = fixtureAccounts.get(accounts.student.login);
      const professorAccount = fixtureAccounts.get(accounts.professor.login);
      const coordinatorAccount = fixtureAccounts.get(accounts.coordinator.login);
      const financeAccount = fixtureAccounts.get(accounts.finance.login);
      if (!studentAccount || !professorAccount || !coordinatorAccount || !financeAccount) {
        throw new Error('Contas de QA incompletas.');
      }
      if (!professorAccount.roles.includes(Role.COORDINATOR)) {
        throw new Error('A conta de professor de QA deve permitir o perfil Coordenador.');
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

      const existingCharges = await transaction.tuitionCharge.findMany({
        where: { enrollmentId: enrollment.id },
        select: { id: true },
      });
      const existingChargeIds = existingCharges.map(({ id }) => id);
      await transaction.paymentConfirmation.deleteMany({
        where: { chargeId: { in: existingChargeIds } },
      });
      await transaction.tuitionCharge.updateMany({
        where: { id: { in: existingChargeIds } },
        data: { appliedScholarshipId: null },
      });
      await transaction.scholarshipBenefit.deleteMany({
        where: { enrollmentId: enrollment.id },
      });
      await transaction.tuitionCharge.deleteMany({
        where: { id: { in: existingChargeIds } },
      });

      const financialScenarios = [
        { referenceMonth: '2026-07-01', dueOn: '2026-07-10', paidOn: '2026-07-08' },
        { referenceMonth: '2026-08-01', dueOn: '2026-08-10', paidOn: '2026-08-08' },
        { referenceMonth: '2026-09-01', dueOn: '2026-09-10', paidOn: '2026-09-08' },
        { referenceMonth: '2026-10-01', dueOn: '2026-10-10', paidOn: '2026-10-08' },
        { referenceMonth: '2026-11-01', dueOn: '2026-11-10', paidOn: null },
        { referenceMonth: '2026-12-01', dueOn: '2026-12-10', paidOn: null },
      ] as const;
      for (const scenario of financialScenarios) {
        const paid = scenario.paidOn !== null;
        const charge = await transaction.tuitionCharge.create({
          data: {
            studentId: student.id,
            enrollmentId: enrollment.id,
            referenceMonth: new Date(`${scenario.referenceMonth}T00:00:00.000Z`),
            dueOn: new Date(`${scenario.dueOn}T00:00:00.000Z`),
            originalAmount: '1000.00',
            appliedScholarshipPercentage: 0,
            scholarshipAmount: '0.00',
            finalAmount: '1000.00',
            status: paid ? TuitionChargeStatus.PAID : TuitionChargeStatus.PENDING,
            createdByAccountId: financeAccount.id,
          },
        });
        if (scenario.paidOn) {
          await transaction.paymentConfirmation.create({
            data: {
              chargeId: charge.id,
              confirmedByAccountId: financeAccount.id,
              confirmedAt: new Date(`${scenario.paidOn}T12:00:00.000Z`),
            },
          });
        }
      }

      const financialState = {
        charges: await transaction.tuitionCharge.count({
          where: { enrollmentId: enrollment.id },
        }),
        paid: await transaction.tuitionCharge.count({
          where: { enrollmentId: enrollment.id, status: TuitionChargeStatus.PAID },
        }),
        pending: await transaction.tuitionCharge.count({
          where: { enrollmentId: enrollment.id, status: TuitionChargeStatus.PENDING },
        }),
        scholarships: await transaction.scholarshipBenefit.count({
          where: { enrollmentId: enrollment.id },
        }),
      };
      if (
        financialState.charges !== 6 ||
        financialState.paid !== 4 ||
        financialState.pending !== 2 ||
        financialState.scholarships !== 0
      ) {
        throw new Error('O cenário financeiro do aluno QA não ficou determinístico.');
      }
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
          coordinatorId_courseId: {
            coordinatorId: coordinator.id,
            courseId: scenarioCourse.id,
          },
        },
        create: { coordinatorId: coordinator.id, courseId: scenarioCourse.id },
        update: { active: true },
      });

      const professorCoordinator = await transaction.courseCoordinator.upsert({
        where: { accountId: professorAccount.id },
        create: { accountId: professorAccount.id },
        update: {},
      });
      await transaction.courseCoordinatorAssignment.upsert({
        where: {
          coordinatorId_courseId: {
            coordinatorId: professorCoordinator.id,
            courseId: scenarioCourse.id,
          },
        },
        create: { coordinatorId: professorCoordinator.id, courseId: scenarioCourse.id },
        update: { active: true },
      });

      await transaction.grade.deleteMany({ where: { enrollmentId: enrollment.id } });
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
        if (component === GradeComponent.INTERDISCIPLINARY)
          throw new Error('Use o lançamento interdisciplinar da turma.');
        const maxima = {
          STAGE_1: { total: 25, classroom: 5, exam: 15, interdisciplinary: 5 },
          STAGE_2: { total: 30, classroom: 5, exam: 15, interdisciplinary: 10 },
          STAGE_3: { total: 35, classroom: 10, exam: 25, interdisciplinary: null },
        } as const;
        const maximum = maxima[component];
        const classroomActivityScore = Number(
          ((score * maximum.classroom) / maximum.total).toFixed(2),
        );
        const examScore = Number(((score * maximum.exam) / maximum.total).toFixed(2));
        const interdisciplinaryScore =
          maximum.interdisciplinary === null
            ? null
            : Number((score - classroomActivityScore - examScore).toFixed(2));
        await transaction.grade.create({
          data: {
            offeringId: offering.id,
            enrollmentId: enrollment.id,
            component,
            score,
            classroomActivityScore,
            examScore,
            interdisciplinaryScore,
            status,
            examDate: today,
            publishedAt: status === PublicationStatus.PUBLISHED ? today : null,
          },
        });
      };

      await grade('MAT-DIS', GradeComponent.STAGE_1, 18, PublicationStatus.PUBLISHED);
      await grade('MAT-DIS', GradeComponent.STAGE_2, 24, PublicationStatus.PUBLISHED);
      await grade('MAT-DIS', GradeComponent.STAGE_3, 30, PublicationStatus.PUBLISHED);
      await grade('ECO', GradeComponent.STAGE_1, 18, PublicationStatus.DRAFT);
      await grade('IHC', GradeComponent.STAGE_1, 0, PublicationStatus.PUBLISHED);
      await grade('POO-II', GradeComponent.STAGE_1, 20, PublicationStatus.PUBLISHED);
      await grade('POO-II', GradeComponent.STAGE_2, 24, PublicationStatus.PUBLISHED);
      await grade('GP', GradeComponent.STAGE_1, 20, PublicationStatus.PUBLISHED);
      await grade('GP', GradeComponent.STAGE_2, 24, PublicationStatus.PUBLISHED);
      await grade('GP', GradeComponent.STAGE_3, 30, PublicationStatus.PUBLISHED);
      await transaction.grade.create({
        data: {
          classGroupId: scenarioClassGroup.id,
          enrollmentId: enrollment.id,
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

      const finalOffering = offeringByCode.get('GP');
      if (!finalOffering) throw new Error('Oferta GP ausente no ambiente fictício.');
      const finalStageCount = await transaction.grade.count({
        where: {
          offeringId: finalOffering.id,
          enrollmentId: enrollment.id,
          component: {
            in: [GradeComponent.STAGE_1, GradeComponent.STAGE_2, GradeComponent.STAGE_3],
          },
          status: PublicationStatus.PUBLISHED,
        },
      });
      const finalInterdisciplinaryGrade = await transaction.grade.count({
        where: {
          classGroupId: scenarioClassGroup.id,
          enrollmentId: enrollment.id,
          component: GradeComponent.INTERDISCIPLINARY,
          status: PublicationStatus.PUBLISHED,
        },
      });
      const remainingObsoleteSubjects = await transaction.subject.count({
        where: { code: 'QA-FINAL' },
      });
      if (
        finalStageCount !== 3 ||
        finalInterdisciplinaryGrade !== 1 ||
        remainingObsoleteSubjects !== 0
      ) {
        throw new Error('O cenário final em Gestão de Projetos não ficou isolado como esperado.');
      }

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
        removed: [
          ...(obsoleteSubject ? ['QA-FINAL'] : []),
          ...(obsoleteCourse ? ['QA-VISUAL'] : []),
        ],
        accounts: Object.values(accounts).map(({ name, login, role }) => ({ name, login, role })),
        financialState,
        scenarios: [
          'Matemática com etapas publicadas e somente lançamento de faltas disponível',
          'Economia com rascunho oculto e etapas pendentes',
          'nota zero publicada',
          'resultado parcial',
          'resultado final em Gestão de Projetos',
          'faltas de 0, 2 e 4 horários',
          'professor sem vínculo em oferta não atribuída',
          'seis mensalidades sem bolsa: quatro pagas, uma vencida e uma pendente',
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
