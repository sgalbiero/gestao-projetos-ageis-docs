import { z } from 'zod';

export const roleSchema = z.enum(['ADMIN', 'STUDENT', 'PROFESSOR', 'FINANCE']);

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
  .object({ id: z.uuid(), code: z.string(), name: z.string() })
  .strict();

export const studentSubjectsResponseSchema = z.array(subjectSummarySchema);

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
