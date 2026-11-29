import { PrismaPg } from '@prisma/adapter-pg';
import {
  academicRecordResponseSchema,
  csrfResponseSchema,
  sessionResponseSchema,
  type Identity,
} from '@gestao/shared';
import session from 'express-session';
import request from 'supertest';
import { z } from 'zod';

import { createApp } from '../src/app.js';
import { PrismaClient } from '../src/generated/prisma/client.js';
import type { DatabaseClient } from '../src/infrastructure/database/client.js';
import type { AccessService } from '../src/modules/access/access-service.js';
import { PrismaAccessService } from '../src/modules/access/prisma-access-service.js';

const configuration = z
  .object({
    DATABASE_URL: z.string().min(1),
    LOGIN_HMAC_KEY: z.string().min(32),
  })
  .parse(process.env);

const database = new PrismaClient({
  adapter: new PrismaPg({ connectionString: configuration.DATABASE_URL }),
});
const origin = 'http://localhost:5173';
const harnessPassword = 'validation-harness-only';

class ExpectedRollback extends Error {}

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

function identity(account: {
  id: string;
  name: string;
  role: Identity['role'];
  mustChangePassword: boolean;
}): Identity {
  return {
    id: account.id,
    name: account.name,
    role: account.role,
    mustChangePassword: account.mustChangePassword,
  };
}

async function validate() {
  let summary: Record<string, unknown> | undefined;
  const before = {
    grades: await database.grade.count(),
    meetings: await database.classMeeting.count(),
    attendance: await database.attendanceEntry.count(),
    auditEvents: await database.auditEvent.count(),
  };
  try {
    await database.$transaction(
      async (transaction) => {
        const classGroup = await transaction.classGroup.findUnique({
          where: { code: 'ES-4-NOTURNO' },
          include: {
            offerings: {
              where: { active: true },
              include: {
                subject: true,
                assignments: {
                  where: { active: true },
                  include: { professor: { include: { account: true } } },
                },
              },
            },
            enrollments: {
              where: { active: true },
              include: { student: { include: { account: true } } },
            },
          },
        });
        assert(classGroup, 'Turma ES-4-NOTURNO ausente.');
        const mathematics = classGroup.offerings.find((item) => item.subject.code === 'MAT-DIS');
        const interaction = classGroup.offerings.find((item) => item.subject.code === 'IHC');
        assert(mathematics, 'Oferta de Matemática Discreta ausente.');
        assert(interaction, 'Oferta de IHC ausente.');

        const cleanEnrollments = [];
        for (const enrollment of classGroup.enrollments) {
          const grades = await transaction.grade.count({ where: { enrollmentId: enrollment.id } });
          const attendance = await transaction.attendanceEntry.count({
            where: { enrollmentId: enrollment.id },
          });
          if (grades === 0 && attendance === 0) cleanEnrollments.push(enrollment);
        }
        assert(
          cleanEnrollments.length >= 2,
          'A validação integrada requer dois alunos sem lançamentos anteriores.',
        );
        const targetEnrollment = cleanEnrollments[0];
        const otherEnrollment = cleanEnrollments[1];
        assert(targetEnrollment && otherEnrollment, 'Matrículas de validação ausentes.');

        const mathematicsProfessor = mathematics.assignments[0]?.professor.account;
        const interactionProfessor = interaction.assignments[0]?.professor.account;
        const unrelatedProfessor = classGroup.offerings.find(
          (item) => item.id !== mathematics.id && item.id !== interaction.id,
        )?.assignments[0]?.professor.account;
        const coordinator = await transaction.account.findUnique({
          where: { loginNormalized: 'felipe.de.paula@example.com' },
        });
        assert(mathematicsProfessor, 'Professor de Matemática Discreta ausente.');
        assert(interactionProfessor, 'Professor de IHC ausente.');
        assert(unrelatedProfessor, 'Professor sem vínculo com Matemática ausente.');
        assert(coordinator?.role === 'COORDINATOR', 'Felipe de Paula não é coordenador.');

        const identities = new Map<string, Identity>([
          [mathematicsProfessor.loginNormalized, identity(mathematicsProfessor)],
          [interactionProfessor.loginNormalized, identity(interactionProfessor)],
          [unrelatedProfessor.loginNormalized, identity(unrelatedProfessor)],
          [coordinator.loginNormalized, identity(coordinator)],
          [
            targetEnrollment.student.account.loginNormalized,
            identity(targetEnrollment.student.account),
          ],
          [
            otherEnrollment.student.account.loginNormalized,
            identity(otherEnrollment.student.account),
          ],
        ]);

        const transactionClient = new Proxy(transaction, {
          get(target, property, receiver) {
            if (property === '$transaction') {
              return (callback: (client: typeof transaction) => unknown) =>
                Promise.resolve(callback(transaction));
            }
            const value = Reflect.get(target, property, receiver) as unknown;
            return typeof value === 'function'
              ? (...args: unknown[]): unknown => Reflect.apply(value, target, args) as unknown
              : value;
          },
        }) as unknown as DatabaseClient;
        const realService = new PrismaAccessService(
          transactionClient,
          configuration.LOGIN_HMAC_KEY,
        );
        const accessService = new Proxy(realService, {
          get(target, property, receiver) {
            if (property === 'authenticate') {
              return (input: { login: string; password: string }) => {
                const found = identities.get(input.login.trim().toLocaleLowerCase('pt-BR'));
                return Promise.resolve(
                  found && input.password === harnessPassword
                    ? { status: 'authenticated' as const, identity: found }
                    : { status: 'invalid' as const },
                );
              };
            }
            const value = Reflect.get(target, property, receiver) as unknown;
            return typeof value === 'function'
              ? (...args: unknown[]): unknown => Reflect.apply(value, target, args) as unknown
              : value;
          },
        }) as AccessService;
        const app = createApp({
          accessService,
          sessionStore: new session.MemoryStore(),
          appOrigin: origin,
          sessionSecret: 'validation-session-secret-with-at-least-32-characters',
        });

        async function login(loginValue: string) {
          const agent = request.agent(app);
          const csrf = await agent.get('/api/v1/csrf').expect(200);
          const loggedIn = await agent
            .post('/api/v1/session')
            .set('Origin', origin)
            .set('X-CSRF-Token', csrfResponseSchema.parse(csrf.body as unknown).csrfToken)
            .send({ login: loginValue, password: harnessPassword });
          assert(
            loggedIn.status === 200,
            `Login do harness falhou para ${loginValue}: HTTP ${String(loggedIn.status)} ${JSON.stringify(loggedIn.body)}`,
          );
          return {
            agent,
            csrfToken: sessionResponseSchema.parse(loggedIn.body as unknown).csrfToken,
          };
        }

        const professorSession = await login(mathematicsProfessor.loginNormalized);
        await professorSession.agent
          .put(`/api/v1/academic/subject-offerings/${mathematics.id}/grades`)
          .set('Origin', origin)
          .set('X-CSRF-Token', professorSession.csrfToken)
          .send({
            enrollmentId: targetEnrollment.id,
            component: 'STAGE_1',
            score: 0,
            examDate: '2026-11-29',
            publish: true,
          })
          .expect(204);
        const gradeAuditAfterFirstSave = await transaction.auditEvent.count({
          where: { action: 'GRADE_PUBLISHED', resourceId: targetEnrollment.id },
        });
        await professorSession.agent
          .put(`/api/v1/academic/subject-offerings/${mathematics.id}/grades`)
          .set('Origin', origin)
          .set('X-CSRF-Token', professorSession.csrfToken)
          .send({
            enrollmentId: targetEnrollment.id,
            component: 'STAGE_1',
            score: 0,
            examDate: '2026-11-29',
            publish: true,
          })
          .expect(204);
        assert(
          (await transaction.auditEvent.count({
            where: { action: 'GRADE_PUBLISHED', resourceId: targetEnrollment.id },
          })) === gradeAuditAfterFirstSave,
          'A repetição idêntica da nota duplicou a auditoria.',
        );
        await professorSession.agent
          .put(`/api/v1/academic/subject-offerings/${mathematics.id}/grades`)
          .set('Origin', origin)
          .set('X-CSRF-Token', professorSession.csrfToken)
          .send({
            enrollmentId: targetEnrollment.id,
            component: 'STAGE_1',
            score: 1,
            examDate: '2026-11-29',
            publish: true,
            expectedVersion: 999,
          })
          .expect(409);
        await professorSession.agent
          .put(`/api/v1/academic/subject-offerings/${mathematics.id}/grades`)
          .set('Origin', origin)
          .set('X-CSRF-Token', professorSession.csrfToken)
          .send({
            enrollmentId: targetEnrollment.id,
            component: 'STAGE_2',
            score: 30,
            examDate: '2026-11-29',
            publish: false,
          })
          .expect(204);
        await professorSession.agent
          .post(`/api/v1/academic/subject-offerings/${mathematics.id}/attendance-batches`)
          .set('Origin', origin)
          .set('X-CSRF-Token', professorSession.csrfToken)
          .send({
            occurredOn: '2026-11-29',
            slot: 1,
            units: 2,
            entries: [{ enrollmentId: targetEnrollment.id, absenceUnits: 2 }],
          })
          .expect(204);
        const attendanceAuditAfterFirstSave = await transaction.auditEvent.count({
          where: { action: 'ATTENDANCE_BATCH_SAVED' },
        });
        await professorSession.agent
          .post(`/api/v1/academic/subject-offerings/${mathematics.id}/attendance-batches`)
          .set('Origin', origin)
          .set('X-CSRF-Token', professorSession.csrfToken)
          .send({
            occurredOn: '2026-11-29',
            slot: 1,
            units: 2,
            entries: [{ enrollmentId: targetEnrollment.id, absenceUnits: 2 }],
          })
          .expect(204);
        assert(
          (await transaction.auditEvent.count({
            where: { action: 'ATTENDANCE_BATCH_SAVED' },
          })) === attendanceAuditAfterFirstSave,
          'A repetição idêntica da falta duplicou a auditoria.',
        );
        await professorSession.agent
          .post(`/api/v1/academic/subject-offerings/${mathematics.id}/attendance-batches`)
          .set('Origin', origin)
          .set('X-CSRF-Token', professorSession.csrfToken)
          .send({
            occurredOn: '2026-11-29',
            slot: 2,
            units: 2,
            entries: [
              { enrollmentId: targetEnrollment.id, absenceUnits: 1 },
              { enrollmentId: 'ffffffff-ffff-4fff-8fff-ffffffffffff', absenceUnits: 1 },
            ],
          })
          .expect(422);
        assert(
          (await transaction.classMeeting.count({
            where: { offeringId: mathematics.id, slot: 2 },
          })) === 0,
          'O lote misto inválido persistiu parcialmente.',
        );

        const interactionSession = await login(interactionProfessor.loginNormalized);
        await interactionSession.agent
          .post(`/api/v1/academic/subject-offerings/${interaction.id}/attendance-batches`)
          .set('Origin', origin)
          .set('X-CSRF-Token', interactionSession.csrfToken)
          .send({
            occurredOn: '2026-11-29',
            slot: 1,
            units: 4,
            entries: [{ enrollmentId: targetEnrollment.id, absenceUnits: 4 }],
          })
          .expect(204);

        const studentSession = await login(targetEnrollment.student.account.loginNormalized);
        const partialResponse = await studentSession.agent
          .get(`/api/v1/students/me/subject-offerings/${mathematics.id}/academic-record`)
          .expect(200);
        const partial = academicRecordResponseSchema.parse(partialResponse.body as unknown);
        assert(partial.total.status === 'PARTIAL', 'O total deveria estar parcial.');
        assert(partial.total.score === 0, 'A nota zero publicada deve compor o total parcial.');
        assert(
          partial.grades.find((item) => item.component === 'STAGE_1')?.score === 0,
          'A nota zero publicada não foi retornada.',
        );
        assert(
          partial.grades.find((item) => item.component === 'STAGE_2')?.status === 'PENDING',
          'O rascunho da etapa 2 não deve aparecer para o aluno.',
        );
        assert(
          partial.attendance.totalAbsences === 2,
          'As duas faltas de Matemática não aparecem.',
        );

        const otherStudentSession = await login(otherEnrollment.student.account.loginNormalized);
        const isolatedResponse = await otherStudentSession.agent
          .get(`/api/v1/students/me/subject-offerings/${mathematics.id}/academic-record`)
          .expect(200);
        const isolated = academicRecordResponseSchema.parse(isolatedResponse.body as unknown);
        assert(
          isolated.total.status === 'PENDING',
          'Outro aluno visualizou notas que não são suas.',
        );
        assert(
          isolated.attendance.totalAbsences === 0,
          'Outro aluno visualizou faltas que não são suas.',
        );

        const unrelatedSession = await login(unrelatedProfessor.loginNormalized);
        await unrelatedSession.agent
          .put(`/api/v1/academic/subject-offerings/${mathematics.id}/grades`)
          .set('Origin', origin)
          .set('X-CSRF-Token', unrelatedSession.csrfToken)
          .send({
            enrollmentId: targetEnrollment.id,
            component: 'STAGE_3',
            score: 35,
            examDate: '2026-11-29',
            publish: true,
          })
          .expect(404);
        await unrelatedSession.agent
          .get(`/api/v1/students/me/subject-offerings/${mathematics.id}/academic-record`)
          .expect(403);

        for (const component of [
          { name: 'STAGE_2', score: 30 },
          { name: 'STAGE_3', score: 35 },
        ] as const) {
          await professorSession.agent
            .put(`/api/v1/academic/subject-offerings/${mathematics.id}/grades`)
            .set('Origin', origin)
            .set('X-CSRF-Token', professorSession.csrfToken)
            .send({
              enrollmentId: targetEnrollment.id,
              component: component.name,
              score: component.score,
              examDate: '2026-11-29',
              publish: true,
            })
            .expect(204);
        }

        const coordinatorSession = await login(coordinator.loginNormalized);
        await coordinatorSession.agent
          .put(`/api/v1/academic/subject-offerings/${mathematics.id}/grades`)
          .set('Origin', origin)
          .set('X-CSRF-Token', coordinatorSession.csrfToken)
          .send({
            enrollmentId: targetEnrollment.id,
            component: 'INTERDISCIPLINARY',
            score: 10,
            examDate: '2026-11-29',
            publish: true,
          })
          .expect(204);

        const finalResponse = await studentSession.agent
          .get(`/api/v1/students/me/subject-offerings/${mathematics.id}/academic-record`)
          .expect(200);
        const finalRecord = academicRecordResponseSchema.parse(finalResponse.body as unknown);
        assert(finalRecord.total.status === 'FINAL', 'O total deveria estar final.');
        assert(finalRecord.total.score === 75, 'O total final de validação deveria ser 75.');

        summary = {
          status: 'ok',
          transport: 'Express API + real Prisma service',
          database: 'PostgreSQL transaction rolled back intentionally',
          publishedZeroDistinctFromPending: true,
          draftHiddenFromStudent: true,
          partialAndFinalObserved: true,
          mathematicsAbsenceLimit: 2,
          regularMeetingUnits: 4,
          coordinatorPublishedInterdisciplinary: true,
          otherStudentIsolated: true,
          unrelatedProfessorDenied: true,
          repeatedGradeDidNotDuplicateAudit: true,
          repeatedAttendanceDidNotDuplicateAudit: true,
          gradeVersionConflictObserved: true,
          mixedAttendanceBatchRolledBack: true,
        };
        throw new ExpectedRollback('Validação concluída; revertendo dados sintéticos.');
      },
      { isolationLevel: 'Serializable', timeout: 30_000 },
    );
  } catch (error) {
    if (!(error instanceof ExpectedRollback)) throw error;
  }
  assert(summary, 'A validação integrada não produziu resultado.');
  const after = {
    grades: await database.grade.count(),
    meetings: await database.classMeeting.count(),
    attendance: await database.attendanceEntry.count(),
    auditEvents: await database.auditEvent.count(),
  };
  assert(
    JSON.stringify(after) === JSON.stringify(before),
    'O rollback não restaurou as contagens acadêmicas e de auditoria.',
  );
  summary.rollbackVerified = true;
  console.log(JSON.stringify(summary, null, 2));
}

void validate()
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : 'Falha desconhecida na validação.');
    process.exitCode = 1;
  })
  .finally(() => database.$disconnect());
