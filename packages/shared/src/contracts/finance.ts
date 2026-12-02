import { z } from 'zod';

const moneySchema = z.string().regex(/^(?:0|[1-9]\d{0,9})\.\d{2}$/);
const referenceMonthSchema = z.string().regex(/^\d{4}-(?:0[1-9]|1[0-2])$/);

export const scholarshipScopeSchema = z.enum(['COURSE', 'CHARGE']);
export const scholarshipStatusSchema = z.enum(['ACTIVE', 'REVOKED']);
export const tuitionChargeStatusSchema = z.enum([
  'PENDING',
  'OVERDUE',
  'PAID',
  'CANCELLED',
  'SCHOLARSHIP_EXEMPT',
]);

export const scholarshipTargetOptionsResponseSchema = z
  .object({
    enrollments: z.array(
      z
        .object({
          id: z.uuid(),
          studentName: z.string(),
          courseCode: z.string(),
          courseName: z.string(),
        })
        .strict(),
    ),
    charges: z.array(
      z
        .object({
          id: z.uuid(),
          enrollmentId: z.uuid(),
          studentName: z.string(),
          referenceMonth: referenceMonthSchema,
          originalAmount: moneySchema,
          version: z.int().positive(),
        })
        .strict(),
    ),
  })
  .strict();

export const chargeTargetOptionsResponseSchema = scholarshipTargetOptionsResponseSchema.pick({
  enrollments: true,
});

export const grantScholarshipRequestSchema = z.discriminatedUnion('scope', [
  z
    .object({
      scope: z.literal('COURSE'),
      enrollmentId: z.uuid(),
      percentage: z.int().min(1).max(100),
      startsOn: referenceMonthSchema,
      endsOn: referenceMonthSchema.nullable(),
    })
    .strict(),
  z
    .object({
      scope: z.literal('CHARGE'),
      chargeId: z.uuid(),
      percentage: z.int().min(1).max(100),
      expectedVersion: z.int().positive(),
    })
    .strict(),
]);

export const revokeScholarshipRequestSchema = z
  .object({ expectedVersion: z.int().positive(), reason: z.string().trim().min(3).max(500) })
  .strict();

export const scholarshipSchema = z
  .object({
    id: z.uuid(),
    scope: scholarshipScopeSchema,
    enrollmentId: z.uuid(),
    chargeId: z.uuid().nullable(),
    percentage: z.int().min(1).max(100),
    startsOn: referenceMonthSchema.nullable(),
    endsOn: referenceMonthSchema.nullable(),
    status: scholarshipStatusSchema,
    version: z.int().positive(),
  })
  .strict();

export const createTuitionChargeRequestSchema = z
  .object({
    enrollmentId: z.uuid(),
    referenceMonth: referenceMonthSchema,
    dueOn: z.iso.date(),
    originalAmount: moneySchema.refine((value) => value !== '0.00'),
  })
  .strict();

export const chargeMutationRequestSchema = z
  .object({ expectedVersion: z.int().positive() })
  .strict();

export const cancelChargeRequestSchema = chargeMutationRequestSchema
  .extend({ reason: z.string().trim().min(3).max(500) })
  .strict();

export const tuitionChargeSchema = z
  .object({
    id: z.uuid(),
    enrollmentId: z.uuid(),
    studentName: z.string(),
    courseCode: z.string(),
    referenceMonth: referenceMonthSchema,
    dueOn: z.iso.date(),
    originalAmount: moneySchema,
    scholarshipPercentage: z.int().min(0).max(100),
    scholarshipAmount: moneySchema,
    finalAmount: moneySchema,
    status: tuitionChargeStatusSchema,
    version: z.int().positive(),
    paidAt: z.iso.datetime().nullable(),
  })
  .strict();

export const financeChargeListQuerySchema = z
  .object({
    status: tuitionChargeStatusSchema.optional(),
    page: z.coerce.number().int().min(1).default(1),
    pageSize: z.coerce.number().int().min(1).max(50).default(20),
  })
  .strict();

export const financeChargeListResponseSchema = z
  .object({
    items: z.array(tuitionChargeSchema),
    page: z.int().positive(),
    pageSize: z.int().min(1).max(50),
    total: z.int().nonnegative(),
  })
  .strict();

export const studentChargesResponseSchema = z.array(tuitionChargeSchema);

export type ScholarshipTargetOptionsResponse = z.infer<
  typeof scholarshipTargetOptionsResponseSchema
>;
export type ChargeTargetOptionsResponse = z.infer<typeof chargeTargetOptionsResponseSchema>;
export type GrantScholarshipRequest = z.infer<typeof grantScholarshipRequestSchema>;
export type RevokeScholarshipRequest = z.infer<typeof revokeScholarshipRequestSchema>;
export type Scholarship = z.infer<typeof scholarshipSchema>;
export type CreateTuitionChargeRequest = z.infer<typeof createTuitionChargeRequestSchema>;
export type ChargeMutationRequest = z.infer<typeof chargeMutationRequestSchema>;
export type CancelChargeRequest = z.infer<typeof cancelChargeRequestSchema>;
export type TuitionCharge = z.infer<typeof tuitionChargeSchema>;
export type FinanceChargeListQuery = z.infer<typeof financeChargeListQuerySchema>;
export type FinanceChargeListResponse = z.infer<typeof financeChargeListResponseSchema>;
export type StudentChargesResponse = z.infer<typeof studentChargesResponseSchema>;
