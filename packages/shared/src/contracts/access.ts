import { z } from 'zod';

export const roleSchema = z.enum(['ADMIN', 'STUDENT', 'PROFESSOR', 'COORDINATOR', 'FINANCE']);

export const identitySchema = z
  .object({
    id: z.uuid(),
    name: z.string(),
    role: roleSchema,
    mustChangePassword: z.boolean(),
  })
  .strict();

export const passwordSchema = z.string().min(12).max(256);

export const loginRequestSchema = z
  .object({ login: z.string().trim().min(1).max(254), password: z.string().min(1).max(256) })
  .strict();

export const sessionResponseSchema = z
  .object({ identity: identitySchema, csrfToken: z.string().min(32) })
  .strict();

export const csrfResponseSchema = z.object({ csrfToken: z.string().min(32) }).strict();

export const changePasswordRequestSchema = z
  .object({ currentPassword: z.string().min(1).max(256), newPassword: passwordSchema })
  .strict();

export const disableAccountRequestSchema = z.object({ expectedVersion: z.int().min(1) }).strict();

export const createPasswordResetRequestSchema = z.object({}).strict();

export const consumePasswordResetRequestSchema = z
  .object({ token: z.string().min(32).max(256), newPassword: passwordSchema })
  .strict();

export const createStudentAccountRequestSchema = z
  .object({
    name: z.string().trim().min(2).max(120),
    login: z.string().trim().min(3).max(254),
    temporaryPassword: passwordSchema,
    courseId: z.uuid(),
    periodId: z.uuid(),
  })
  .strict();

export const createStudentAccountResponseSchema = z
  .object({ account: identitySchema, studentId: z.uuid(), enrollmentId: z.uuid() })
  .strict();

export const catalogOptionSchema = z
  .object({ id: z.uuid(), code: z.string(), name: z.string() })
  .strict();

export const adminCatalogOptionsResponseSchema = z
  .object({
    courses: z.array(catalogOptionSchema),
    periods: z.array(catalogOptionSchema),
  })
  .strict();

export const subjectSummarySchema = z
  .object({
    id: z.uuid(),
    offeringId: z.uuid(),
    code: z.string(),
    name: z.string(),
    professors: z.array(z.object({ id: z.uuid(), name: z.string() }).strict()),
    schedules: z.array(
      z
        .object({
          weekday: z.int().min(1).max(7),
          startsAt: z.string().regex(/^\d{2}:\d{2}$/),
          endsAt: z.string().regex(/^\d{2}:\d{2}$/),
          minutes: z.int().positive(),
        })
        .strict(),
    ),
    classGroup: z
      .object({ id: z.uuid(), code: z.string(), name: z.string(), shift: z.string() })
      .strict()
      .nullable(),
    term: z.object({ code: z.string(), year: z.int(), semester: z.int().min(1).max(2) }).strict(),
  })
  .strict();

export const studentSubjectsResponseSchema = z.array(subjectSummarySchema);

export const gradeComponentSchema = z.enum(['STAGE_1', 'STAGE_2', 'INTERDISCIPLINARY', 'STAGE_3']);
export const academicRecordResponseSchema = z
  .object({
    offeringId: z.uuid(),
    grades: z.array(
      z
        .object({
          component: gradeComponentSchema,
          maximum: z.number(),
          status: z.enum(['PENDING', 'PUBLISHED']),
          score: z.number().nullable(),
          publishedAt: z.string().nullable(),
        })
        .strict(),
    ),
    total: z
      .object({
        status: z.enum(['PENDING', 'PARTIAL', 'FINAL']),
        score: z.number(),
        maximum: z.literal(100),
        minimum: z.literal(60),
      })
      .strict(),
    attendance: z
      .object({
        totalAbsences: z.int().nonnegative(),
        entries: z.array(
          z
            .object({
              id: z.uuid(),
              occurredOn: z.string(),
              absenceUnits: z.int().nonnegative(),
              meetingUnits: z.union([z.literal(2), z.literal(4)]),
            })
            .strict(),
        ),
      })
      .strict(),
  })
  .strict();

export const saveGradeRequestSchema = z
  .object({
    enrollmentId: z.uuid(),
    component: gradeComponentSchema,
    score: z.number().min(0),
    examDate: z.iso.date(),
    publish: z.boolean(),
    expectedVersion: z.int().positive().optional(),
  })
  .strict();
export const attendanceBatchRequestSchema = z
  .object({
    occurredOn: z.iso.date(),
    slot: z.int().positive(),
    units: z.union([z.literal(2), z.literal(4)]),
    entries: z
      .array(z.object({ enrollmentId: z.uuid(), absenceUnits: z.int().nonnegative() }).strict())
      .min(1),
  })
  .strict();

export const professorClassesResponseSchema = z.array(
  z
    .object({
      id: z.uuid(),
      code: z.string(),
      name: z.string(),
      shift: z.string(),
      course: catalogOptionSchema,
      period: catalogOptionSchema,
      subjects: z.array(
        subjectSummarySchema.omit({ professors: true, classGroup: true, term: true }),
      ),
      students: z.array(
        z.object({ id: z.uuid(), enrollmentId: z.uuid(), name: z.string() }).strict(),
      ),
    })
    .strict(),
);

export type Identity = z.infer<typeof identitySchema>;
export type LoginRequest = z.infer<typeof loginRequestSchema>;
export type SessionResponse = z.infer<typeof sessionResponseSchema>;
export type ChangePasswordRequest = z.infer<typeof changePasswordRequestSchema>;
export type DisableAccountRequest = z.infer<typeof disableAccountRequestSchema>;
export type ConsumePasswordResetRequest = z.infer<typeof consumePasswordResetRequestSchema>;
export type CreateStudentAccountRequest = z.infer<typeof createStudentAccountRequestSchema>;
export type CreateStudentAccountResponse = z.infer<typeof createStudentAccountResponseSchema>;
export type CatalogOption = z.infer<typeof catalogOptionSchema>;
export type AdminCatalogOptionsResponse = z.infer<typeof adminCatalogOptionsResponseSchema>;
export type SubjectSummary = z.infer<typeof subjectSummarySchema>;
export type StudentSubjectsResponse = z.infer<typeof studentSubjectsResponseSchema>;
export type AcademicRecordResponse = z.infer<typeof academicRecordResponseSchema>;
export type SaveGradeRequest = z.infer<typeof saveGradeRequestSchema>;
export type AttendanceBatchRequest = z.infer<typeof attendanceBatchRequestSchema>;
export type ProfessorClassesResponse = z.infer<typeof professorClassesResponseSchema>;
