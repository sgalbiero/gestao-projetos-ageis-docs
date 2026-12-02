import {
  chargeTargetOptionsResponseSchema,
  financeChargeListResponseSchema,
  scholarshipSchema,
  scholarshipTargetOptionsResponseSchema,
  studentChargesResponseSchema,
  tuitionChargeSchema,
  type CancelChargeRequest,
  type ChargeMutationRequest,
  type ChargeTargetOptionsResponse,
  type CreateTuitionChargeRequest,
  type FinanceChargeListResponse,
  type GrantScholarshipRequest,
  type Scholarship,
  type ScholarshipTargetOptionsResponse,
  type StudentChargesResponse,
  type TuitionCharge,
} from '@gestao/shared';

import { get, mutate } from './http-client.js';

export async function loadScholarshipTargets(): Promise<ScholarshipTargetOptionsResponse> {
  return scholarshipTargetOptionsResponseSchema.parse(
    await get('/api/v1/admin/scholarship-targets'),
  );
}

export async function grantScholarship(
  input: GrantScholarshipRequest,
  idempotencyKey: string,
): Promise<Scholarship> {
  return scholarshipSchema.parse(
    await mutate('/api/v1/admin/scholarships', 'POST', input, {
      'Idempotency-Key': idempotencyKey,
    }),
  );
}

export async function loadChargeTargets(): Promise<ChargeTargetOptionsResponse> {
  return chargeTargetOptionsResponseSchema.parse(await get('/api/v1/finance/charge-targets'));
}

export async function loadFinanceCharges(): Promise<FinanceChargeListResponse> {
  return financeChargeListResponseSchema.parse(
    await get('/api/v1/finance/charges?page=1&pageSize=50'),
  );
}

export async function createCharge(
  input: CreateTuitionChargeRequest,
  idempotencyKey: string,
): Promise<TuitionCharge> {
  return tuitionChargeSchema.parse(
    await mutate('/api/v1/finance/charges', 'POST', input, {
      'Idempotency-Key': idempotencyKey,
    }),
  );
}

export async function confirmPayment(
  chargeId: string,
  input: ChargeMutationRequest,
  idempotencyKey: string,
): Promise<TuitionCharge> {
  return tuitionChargeSchema.parse(
    await mutate(
      `/api/v1/finance/charges/${encodeURIComponent(chargeId)}/confirm-payment`,
      'POST',
      input,
      { 'Idempotency-Key': idempotencyKey },
    ),
  );
}

export async function cancelCharge(
  chargeId: string,
  input: CancelChargeRequest,
  idempotencyKey: string,
): Promise<TuitionCharge> {
  return tuitionChargeSchema.parse(
    await mutate(`/api/v1/finance/charges/${encodeURIComponent(chargeId)}/cancel`, 'POST', input, {
      'Idempotency-Key': idempotencyKey,
    }),
  );
}

export async function loadStudentCharges(): Promise<StudentChargesResponse> {
  return studentChargesResponseSchema.parse(await get('/api/v1/students/me/charges'));
}
