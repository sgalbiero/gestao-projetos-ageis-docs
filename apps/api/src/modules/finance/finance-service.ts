import type {
  CancelChargeRequest,
  ChargeTargetOptionsResponse,
  ChargeMutationRequest,
  CreateTuitionChargeRequest,
  FinanceChargeListQuery,
  FinanceChargeListResponse,
  GrantScholarshipRequest,
  Identity,
  RevokeScholarshipRequest,
  Scholarship,
  ScholarshipTargetOptionsResponse,
  StudentChargesResponse,
  TuitionCharge,
} from '@gestao/shared';

import type { ServiceResult } from '../access/access-service.js';

export interface FinanceService {
  getScholarshipTargets(actor: Identity): Promise<ServiceResult<ScholarshipTargetOptionsResponse>>;
  getChargeTargets(actor: Identity): Promise<ServiceResult<ChargeTargetOptionsResponse>>;
  grantScholarship(
    actor: Identity,
    idempotencyKey: string,
    input: GrantScholarshipRequest,
    correlationId: string,
  ): Promise<ServiceResult<Scholarship>>;
  revokeScholarship(
    actor: Identity,
    scholarshipId: string,
    input: RevokeScholarshipRequest,
    correlationId: string,
  ): Promise<ServiceResult<Scholarship>>;
  listCharges(
    actor: Identity,
    input: FinanceChargeListQuery,
  ): Promise<ServiceResult<FinanceChargeListResponse>>;
  createCharge(
    actor: Identity,
    idempotencyKey: string,
    input: CreateTuitionChargeRequest,
    correlationId: string,
  ): Promise<ServiceResult<TuitionCharge>>;
  confirmPayment(
    actor: Identity,
    chargeId: string,
    idempotencyKey: string,
    input: ChargeMutationRequest,
    correlationId: string,
  ): Promise<ServiceResult<TuitionCharge>>;
  cancelCharge(
    actor: Identity,
    chargeId: string,
    idempotencyKey: string,
    input: CancelChargeRequest,
    correlationId: string,
  ): Promise<ServiceResult<TuitionCharge>>;
  getStudentCharges(accountId: string): Promise<ServiceResult<StudentChargesResponse>>;
}
