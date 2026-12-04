import { z } from 'zod';

export const roleSchema = z.enum(['ADMIN', 'STUDENT', 'PROFESSOR', 'COORDINATOR', 'FINANCE']);

export const identitySchema = z
  .object({
    id: z.uuid(),
    name: z.string(),
    role: roleSchema,
    roles: z.array(roleSchema).min(1).optional(),
    mustChangePassword: z.boolean(),
  })
  .strict()
  .transform((identity) => ({ ...identity, roles: identity.roles ?? [identity.role] }));

export const switchRoleRequestSchema = z.object({ role: roleSchema }).strict();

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

export const adminAccountListQuerySchema = z
  .object({
    query: z.string().trim().min(2).max(120).optional(),
    role: roleSchema.optional(),
    status: z.enum(['ACTIVE', 'DISABLED']).optional(),
    page: z.coerce.number().int().min(1).default(1),
    pageSize: z.coerce.number().int().min(1).max(50).default(20),
  })
  .strict();

export const adminAccountSchema = z
  .object({
    id: z.uuid(),
    name: z.string(),
    login: z.string(),
    role: roleSchema,
    status: z.enum(['ACTIVE', 'DISABLED']),
    version: z.int().min(1),
  })
  .strict();

export const adminAccountListResponseSchema = z
  .object({
    items: z.array(adminAccountSchema),
    page: z.int().min(1),
    pageSize: z.int().min(1).max(50),
    total: z.int().nonnegative(),
  })
  .strict();

export const adminClassGroupListQuerySchema = z
  .object({
    query: z.string().trim().min(2).max(120).optional(),
    page: z.coerce.number().int().min(1).default(1),
    pageSize: z.coerce.number().int().min(1).max(50).default(20),
  })
  .strict();

export const adminClassGroupSchema = z
  .object({
    id: z.uuid(),
    code: z.string(),
    name: z.string(),
    shift: z.string(),
    active: z.boolean(),
    version: z.int().min(1),
    institution: catalogOptionSchema.nullable(),
    course: catalogOptionSchema,
    period: catalogOptionSchema,
    term: z
      .object({
        id: z.uuid(),
        code: z.string(),
        year: z.int(),
        semester: z.int().min(1).max(2),
      })
      .strict(),
    enrollmentCount: z.int().nonnegative(),
    offeringCount: z.int().nonnegative(),
  })
  .strict();

export const adminClassGroupListResponseSchema = z
  .object({
    items: z.array(adminClassGroupSchema),
    page: z.int().min(1),
    pageSize: z.int().min(1).max(50),
    total: z.int().nonnegative(),
  })
  .strict();

export const adminClassGroupDetailSchema = adminClassGroupSchema
  .extend({
    offerings: z.array(
      z
        .object({
          id: z.uuid(),
          active: z.boolean(),
          version: z.int().min(1),
          subject: z
            .object({
              id: z.uuid(),
              code: z.string(),
              name: z.string(),
              active: z.boolean(),
              version: z.int().min(1),
            })
            .strict(),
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
          professorAssignments: z.array(
            z
              .object({
                id: z.uuid(),
                active: z.boolean(),
                version: z.int().min(1),
                professor: z.object({ id: z.uuid(), name: z.string() }).strict(),
              })
              .strict(),
          ),
        })
        .strict(),
    ),
  })
  .strict();

export const renameAdminClassGroupRequestSchema = z
  .object({
    name: z.string().trim().min(1).max(160),
    expectedVersion: z.int().min(1),
  })
  .strict();

export const renameAdminClassGroupResponseSchema = z
  .object({
    id: z.uuid(),
    name: z.string(),
    version: z.int().min(1),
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
export const regularGradeComponentSchema = z.enum(['STAGE_1', 'STAGE_2', 'STAGE_3']);
export const gradeBreakdownSchema = z
  .object({
    classroomActivity: z.number().min(0),
    exam: z.number().min(0),
    interdisciplinary: z.number().min(0).nullable(),
  })
  .strict();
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
          breakdown: gradeBreakdownSchema.nullable().optional(),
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
    component: regularGradeComponentSchema,
    score: z.number().min(0),
    breakdown: gradeBreakdownSchema.optional(),
    examDate: z.iso.date(),
    publish: z.boolean(),
    expectedVersion: z.int().positive().nullable(),
  })
  .strict();
export const saveInterdisciplinaryGradeRequestSchema = z
  .object({
    enrollmentId: z.uuid(),
    score: z.number().min(0).max(10),
    examDate: z.iso.date(),
    publish: z.boolean(),
    expectedVersion: z.int().positive().nullable(),
  })
  .strict();
export const attendanceBatchRequestSchema = z
  .object({
    occurredOn: z.iso.date(),
    slot: z.int().positive(),
    units: z.union([z.literal(2), z.literal(4)]),
    expectedMeetingVersion: z.int().positive().nullable(),
    entries: z
      .array(
        z
          .object({
            enrollmentId: z.uuid(),
            absenceUnits: z.int().nonnegative(),
            expectedVersion: z.int().positive().nullable(),
          })
          .strict(),
      )
      .min(1),
  })
  .strict();

const editableGradeSchema = z
  .object({
    enrollmentId: z.uuid(),
    component: gradeComponentSchema,
    score: z.number(),
    examDate: z.iso.date().nullable(),
    status: z.enum(['DRAFT', 'PUBLISHED']),
    version: z.int().positive(),
  })
  .strict();

const editableRegularGradeSchema = editableGradeSchema.extend({
  component: regularGradeComponentSchema,
  breakdown: gradeBreakdownSchema.nullable().optional(),
});

const editableInterdisciplinaryGradeSchema = editableGradeSchema.omit({ component: true });

const editableAttendanceMeetingSchema = z
  .object({
    occurredOn: z.iso.date(),
    slot: z.int().positive(),
    units: z.union([z.literal(2), z.literal(4)]),
    version: z.int().positive(),
    entries: z.array(
      z
        .object({
          enrollmentId: z.uuid(),
          absenceUnits: z.int().nonnegative(),
          version: z.int().positive(),
        })
        .strict(),
    ),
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
      interdisciplinaryGrades: z.array(editableInterdisciplinaryGradeSchema),
      subjects: z.array(
        subjectSummarySchema
          .omit({ professors: true, classGroup: true, term: true })
          .extend({
            grades: z.array(editableRegularGradeSchema),
            attendanceMeetings: z.array(editableAttendanceMeetingSchema),
          })
          .strict(),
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
export type SwitchRoleRequest = z.infer<typeof switchRoleRequestSchema>;
export type ChangePasswordRequest = z.infer<typeof changePasswordRequestSchema>;
export type DisableAccountRequest = z.infer<typeof disableAccountRequestSchema>;
export type ConsumePasswordResetRequest = z.infer<typeof consumePasswordResetRequestSchema>;
export type CreateStudentAccountRequest = z.infer<typeof createStudentAccountRequestSchema>;
export type CreateStudentAccountResponse = z.infer<typeof createStudentAccountResponseSchema>;
export type CatalogOption = z.infer<typeof catalogOptionSchema>;
export type AdminCatalogOptionsResponse = z.infer<typeof adminCatalogOptionsResponseSchema>;
export type AdminAccountListQuery = z.infer<typeof adminAccountListQuerySchema>;
export type AdminAccount = z.infer<typeof adminAccountSchema>;
export type AdminAccountListResponse = z.infer<typeof adminAccountListResponseSchema>;
export type AdminClassGroup = z.infer<typeof adminClassGroupSchema>;
export type AdminClassGroupListQuery = z.infer<typeof adminClassGroupListQuerySchema>;
export type AdminClassGroupListResponse = z.infer<typeof adminClassGroupListResponseSchema>;
export type AdminClassGroupDetail = z.infer<typeof adminClassGroupDetailSchema>;
export type RenameAdminClassGroupRequest = z.infer<typeof renameAdminClassGroupRequestSchema>;
export type RenameAdminClassGroupResponse = z.infer<typeof renameAdminClassGroupResponseSchema>;
export type SubjectSummary = z.infer<typeof subjectSummarySchema>;
export type StudentSubjectsResponse = z.infer<typeof studentSubjectsResponseSchema>;
export type AcademicRecordResponse = z.infer<typeof academicRecordResponseSchema>;
export type SaveGradeRequest = z.infer<typeof saveGradeRequestSchema>;
export type SaveInterdisciplinaryGradeRequest = z.infer<
  typeof saveInterdisciplinaryGradeRequestSchema
>;
export type AttendanceBatchRequest = z.infer<typeof attendanceBatchRequestSchema>;
export type ProfessorClassesResponse = z.infer<typeof professorClassesResponseSchema>;
