import { createHash } from 'node:crypto';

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

import {
  AccountStatus,
  Role,
  ScholarshipScope,
  ScholarshipStatus,
  TuitionChargeStatus,
} from '../../generated/prisma/enums.js';
import type { DatabaseClient } from '../../infrastructure/database/client.js';
import type { ServiceResult } from '../access/access-service.js';
import type { FinanceService } from './finance-service.js';

function hashRequest(value: unknown) {
  return createHash('sha256').update(JSON.stringify(value)).digest('hex');
}

function dateOnly(value: Date) {
  return value.toISOString().slice(0, 10);
}

function monthOnly(value: Date) {
  return value.toISOString().slice(0, 7);
}

function monthDate(value: string) {
  return new Date(`${value}-01T00:00:00.000Z`);
}

function decimalText(value: { toFixed(fractionDigits: number): string }) {
  return value.toFixed(2);
}

function cents(value: string) {
  const [whole = '0', fraction = '00'] = value.split('.');
  return BigInt(whole) * 100n + BigInt(fraction.padEnd(2, '0').slice(0, 2));
}

function money(value: bigint) {
  return `${String(value / 100n)}.${String(value % 100n).padStart(2, '0')}`;
}

function scholarshipReduction(originalAmount: string, percentage: number) {
  return money((cents(originalAmount) * BigInt(percentage) + 50n) / 100n);
}

function todayInSaoPaulo() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Sao_Paulo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());
  const value = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${value.year ?? ''}-${value.month ?? ''}-${value.day ?? ''}`;
}

interface ChargeRecord {
  id: string;
  enrollmentId: string;
  referenceMonth: Date;
  dueOn: Date;
  originalAmount: { toFixed(fractionDigits: number): string };
  appliedScholarshipPercentage: number;
  scholarshipAmount: { toFixed(fractionDigits: number): string };
  finalAmount: { toFixed(fractionDigits: number): string };
  status: TuitionChargeStatus;
  version: number;
  student: { account: { name: string } };
  enrollment: { course: { code: string } };
  paymentConfirmation: { confirmedAt: Date } | null;
}

function publicCharge(charge: ChargeRecord): TuitionCharge {
  const persisted = charge.status;
  const status =
    persisted === TuitionChargeStatus.PENDING && dateOnly(charge.dueOn) < todayInSaoPaulo()
      ? ('OVERDUE' as const)
      : persisted;
  return {
    id: charge.id,
    enrollmentId: charge.enrollmentId,
    studentName: charge.student.account.name,
    courseCode: charge.enrollment.course.code,
    referenceMonth: monthOnly(charge.referenceMonth),
    dueOn: dateOnly(charge.dueOn),
    originalAmount: decimalText(charge.originalAmount),
    scholarshipPercentage: charge.appliedScholarshipPercentage,
    scholarshipAmount: decimalText(charge.scholarshipAmount),
    finalAmount: decimalText(charge.finalAmount),
    status,
    version: charge.version,
    paidAt: charge.paymentConfirmation?.confirmedAt.toISOString() ?? null,
  };
}

const chargeInclude = {
  student: { include: { account: true } },
  enrollment: { include: { course: true } },
  paymentConfirmation: true,
} as const;

function publicScholarship(value: {
  id: string;
  scope: ScholarshipScope;
  enrollmentId: string;
  chargeId: string | null;
  percentage: number;
  startsOn: Date | null;
  endsOn: Date | null;
  status: ScholarshipStatus;
  version: number;
}): Scholarship {
  return {
    id: value.id,
    scope: value.scope,
    enrollmentId: value.enrollmentId,
    chargeId: value.chargeId,
    percentage: value.percentage,
    startsOn: value.startsOn ? monthOnly(value.startsOn) : null,
    endsOn: value.endsOn ? monthOnly(value.endsOn) : null,
    status: value.status,
    version: value.version,
  };
}

function isUniqueViolation(error: unknown) {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2002';
}

function hasMessage(error: unknown, message: string) {
  return error instanceof Error && error.message === message;
}

export class PrismaFinanceService implements FinanceService {
  constructor(private readonly database: DatabaseClient) {}

  async getChargeTargets(actor: Identity): Promise<ServiceResult<ChargeTargetOptionsResponse>> {
    if (actor.role !== Role.FINANCE) return { status: 'forbidden' };
    const activeActor = await this.database.account.findFirst({
      where: { id: actor.id, roles: { has: Role.FINANCE }, status: AccountStatus.ACTIVE },
    });
    if (!activeActor) return { status: 'forbidden' };
    const enrollments = await this.database.studentEnrollment.findMany({
      where: {
        active: true,
        student: { account: { status: AccountStatus.ACTIVE } },
        course: { active: true },
      },
      include: { student: { include: { account: true } }, course: true },
      orderBy: [{ student: { account: { name: 'asc' } } }, { id: 'asc' }],
    });
    return {
      status: 'ok',
      value: {
        enrollments: enrollments.map((item) => ({
          id: item.id,
          studentName: item.student.account.name,
          courseCode: item.course.code,
          courseName: item.course.name,
        })),
      },
    };
  }

  async getScholarshipTargets(
    actor: Identity,
  ): Promise<ServiceResult<ScholarshipTargetOptionsResponse>> {
    if (actor.role !== Role.ADMIN) return { status: 'forbidden' };
    const activeActor = await this.database.account.findFirst({
      where: { id: actor.id, roles: { has: Role.ADMIN }, status: AccountStatus.ACTIVE },
    });
    if (!activeActor) return { status: 'forbidden' };
    const enrollments = await this.database.studentEnrollment.findMany({
      where: {
        active: true,
        student: { account: { status: AccountStatus.ACTIVE } },
        course: { active: true },
      },
      include: { student: { include: { account: true } }, course: true },
      orderBy: [{ student: { account: { name: 'asc' } } }, { id: 'asc' }],
    });
    const charges = await this.database.tuitionCharge.findMany({
      where: { status: TuitionChargeStatus.PENDING, enrollment: { active: true } },
      include: { student: { include: { account: true } } },
      orderBy: [{ referenceMonth: 'desc' }, { id: 'asc' }],
      take: 50,
    });
    return {
      status: 'ok',
      value: {
        enrollments: enrollments.map((item) => ({
          id: item.id,
          studentName: item.student.account.name,
          courseCode: item.course.code,
          courseName: item.course.name,
        })),
        charges: charges.map((item) => ({
          id: item.id,
          enrollmentId: item.enrollmentId,
          studentName: item.student.account.name,
          referenceMonth: monthOnly(item.referenceMonth),
          originalAmount: decimalText(item.originalAmount),
          version: item.version,
        })),
      },
    };
  }

  async grantScholarship(
    actor: Identity,
    idempotencyKey: string,
    input: GrantScholarshipRequest,
    correlationId: string,
  ): Promise<ServiceResult<Scholarship>> {
    if (actor.role !== Role.ADMIN) return { status: 'forbidden' };
    const scope = 'admin.scholarships.grant';
    const requestHash = hashRequest(input);
    const prior = await this.database.idempotencyRecord.findUnique({
      where: { actorAccountId_scope_key: { actorAccountId: actor.id, scope, key: idempotencyKey } },
    });
    if (prior) {
      return prior.requestHash === requestHash
        ? { status: 'ok', value: prior.responseBody as Scholarship }
        : { status: 'conflict' };
    }
    try {
      const value = await this.database.$transaction(async (transaction) => {
        const activeActor = await transaction.account.findFirst({
          where: { id: actor.id, roles: { has: Role.ADMIN }, status: AccountStatus.ACTIVE },
        });
        if (!activeActor) throw new Error('FORBIDDEN');
        let enrollmentId: string;
        let chargeId: string | null = null;
        if (input.scope === 'COURSE') {
          const enrollment = await transaction.studentEnrollment.findFirst({
            where: {
              id: input.enrollmentId,
              active: true,
              course: { active: true },
              student: { account: { status: AccountStatus.ACTIVE } },
            },
          });
          if (!enrollment) throw new Error('NOT_FOUND');
          if (input.endsOn && input.endsOn < input.startsOn) throw new Error('INVALID');
          enrollmentId = enrollment.id;
        } else {
          const charge = await transaction.tuitionCharge.findFirst({
            where: {
              id: input.chargeId,
              status: TuitionChargeStatus.PENDING,
              enrollment: { active: true, student: { account: { status: AccountStatus.ACTIVE } } },
            },
          });
          if (!charge) throw new Error('NOT_FOUND');
          if (charge.version !== input.expectedVersion) throw new Error('CONFLICT');
          enrollmentId = charge.enrollmentId;
          chargeId = charge.id;
        }
        const created = await transaction.scholarshipBenefit.create({
          data: {
            enrollmentId,
            chargeId,
            scope: input.scope,
            percentage: input.percentage,
            startsOn: input.scope === 'COURSE' ? monthDate(input.startsOn) : null,
            endsOn: input.scope === 'COURSE' && input.endsOn ? monthDate(input.endsOn) : null,
            grantedByAccountId: actor.id,
          },
        });
        if (input.scope === 'CHARGE') {
          const charge = await transaction.tuitionCharge.findUniqueOrThrow({
            where: { id: input.chargeId },
          });
          if (input.percentage > charge.appliedScholarshipPercentage) {
            const original = decimalText(charge.originalAmount);
            const reduction = scholarshipReduction(original, input.percentage);
            const finalAmount = money(cents(original) - cents(reduction));
            const updated = await transaction.tuitionCharge.updateMany({
              where: {
                id: charge.id,
                version: input.expectedVersion,
                status: TuitionChargeStatus.PENDING,
              },
              data: {
                appliedScholarshipId: created.id,
                appliedScholarshipPercentage: input.percentage,
                scholarshipAmount: reduction,
                finalAmount,
                status:
                  input.percentage === 100
                    ? TuitionChargeStatus.SCHOLARSHIP_EXEMPT
                    : TuitionChargeStatus.PENDING,
                version: { increment: 1 },
              },
            });
            if (updated.count !== 1) throw new Error('CONFLICT');
          }
        }
        const response = publicScholarship(created);
        await transaction.auditEvent.create({
          data: {
            actorAccountId: actor.id,
            action: 'SCHOLARSHIP_GRANTED',
            resourceType: 'SCHOLARSHIP_BENEFIT',
            resourceId: created.id,
            result: 'SUCCESS',
            correlationId,
            metadata: { scope: input.scope, percentage: input.percentage },
          },
        });
        await transaction.idempotencyRecord.create({
          data: {
            actorAccountId: actor.id,
            scope,
            key: idempotencyKey,
            requestHash,
            responseStatus: 201,
            responseBody: response,
            expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
          },
        });
        return response;
      });
      return { status: 'ok', value };
    } catch (error) {
      if (hasMessage(error, 'FORBIDDEN')) return { status: 'forbidden' };
      if (hasMessage(error, 'NOT_FOUND')) return { status: 'not-found' };
      if (hasMessage(error, 'CONFLICT') || isUniqueViolation(error)) return { status: 'conflict' };
      if (hasMessage(error, 'INVALID')) return { status: 'invalid' };
      throw error;
    }
  }

  async revokeScholarship(
    actor: Identity,
    scholarshipId: string,
    input: RevokeScholarshipRequest,
    correlationId: string,
  ): Promise<ServiceResult<Scholarship>> {
    if (actor.role !== Role.ADMIN) return { status: 'forbidden' };
    try {
      const value = await this.database.$transaction(async (transaction) => {
        const activeActor = await transaction.account.findFirst({
          where: { id: actor.id, roles: { has: Role.ADMIN }, status: AccountStatus.ACTIVE },
        });
        const scholarship = await transaction.scholarshipBenefit.findUnique({
          where: { id: scholarshipId },
        });
        if (!activeActor) throw new Error('FORBIDDEN');
        if (scholarship?.scope !== ScholarshipScope.COURSE) throw new Error('NOT_FOUND');
        const updated = await transaction.scholarshipBenefit.updateMany({
          where: {
            id: scholarshipId,
            version: input.expectedVersion,
            status: ScholarshipStatus.ACTIVE,
          },
          data: {
            status: ScholarshipStatus.REVOKED,
            revokedByAccountId: actor.id,
            revokedAt: new Date(),
            revocationReason: input.reason,
            version: { increment: 1 },
          },
        });
        if (updated.count !== 1) throw new Error('CONFLICT');
        const current = await transaction.scholarshipBenefit.findUniqueOrThrow({
          where: { id: scholarshipId },
        });
        await transaction.auditEvent.create({
          data: {
            actorAccountId: actor.id,
            action: 'SCHOLARSHIP_REVOKED',
            resourceType: 'SCHOLARSHIP_BENEFIT',
            resourceId: scholarshipId,
            result: 'SUCCESS',
            correlationId,
            metadata: { reason: input.reason },
          },
        });
        return publicScholarship(current);
      });
      return { status: 'ok', value };
    } catch (error) {
      if (hasMessage(error, 'FORBIDDEN')) return { status: 'forbidden' };
      if (hasMessage(error, 'NOT_FOUND')) return { status: 'not-found' };
      if (hasMessage(error, 'CONFLICT')) return { status: 'conflict' };
      throw error;
    }
  }

  async listCharges(
    actor: Identity,
    input: FinanceChargeListQuery,
  ): Promise<ServiceResult<FinanceChargeListResponse>> {
    if (actor.role !== Role.FINANCE) return { status: 'forbidden' };
    const activeActor = await this.database.account.findFirst({
      where: { id: actor.id, roles: { has: Role.FINANCE }, status: AccountStatus.ACTIVE },
    });
    if (!activeActor) return { status: 'forbidden' };
    const today = new Date(`${todayInSaoPaulo()}T00:00:00.000Z`);
    const where =
      input.status === 'OVERDUE'
        ? { status: TuitionChargeStatus.PENDING, dueOn: { lt: today } }
        : input.status === 'PENDING'
          ? { status: TuitionChargeStatus.PENDING, dueOn: { gte: today } }
          : input.status
            ? { status: input.status as TuitionChargeStatus }
            : {};
    const rows = await this.database.tuitionCharge.findMany({
      where,
      include: chargeInclude,
      orderBy: [{ referenceMonth: 'desc' }, { id: 'asc' }],
      skip: (input.page - 1) * input.pageSize,
      take: input.pageSize,
    });
    const total = await this.database.tuitionCharge.count({ where });
    const items = rows.map((row) => publicCharge(row));
    return { status: 'ok', value: { items, page: input.page, pageSize: input.pageSize, total } };
  }

  async createCharge(
    actor: Identity,
    idempotencyKey: string,
    input: CreateTuitionChargeRequest,
    correlationId: string,
  ): Promise<ServiceResult<TuitionCharge>> {
    if (actor.role !== Role.FINANCE) return { status: 'forbidden' };
    const scope = 'finance.charges.create';
    const requestHash = hashRequest(input);
    const prior = await this.database.idempotencyRecord.findUnique({
      where: { actorAccountId_scope_key: { actorAccountId: actor.id, scope, key: idempotencyKey } },
    });
    if (prior)
      return prior.requestHash === requestHash
        ? { status: 'ok', value: prior.responseBody as TuitionCharge }
        : { status: 'conflict' };
    try {
      const value = await this.database.$transaction(async (transaction) => {
        const activeActor = await transaction.account.findFirst({
          where: { id: actor.id, roles: { has: Role.FINANCE }, status: AccountStatus.ACTIVE },
        });
        const enrollment = await transaction.studentEnrollment.findFirst({
          where: {
            id: input.enrollmentId,
            active: true,
            course: { active: true },
            student: { account: { status: AccountStatus.ACTIVE } },
          },
          include: { student: true },
        });
        if (!activeActor) throw new Error('FORBIDDEN');
        if (!enrollment) throw new Error('NOT_FOUND');
        const reference = monthDate(input.referenceMonth);
        const benefit = await transaction.scholarshipBenefit.findFirst({
          where: {
            enrollmentId: enrollment.id,
            scope: ScholarshipScope.COURSE,
            status: ScholarshipStatus.ACTIVE,
            startsOn: { lte: reference },
            OR: [{ endsOn: null }, { endsOn: { gte: reference } }],
          },
          orderBy: [{ percentage: 'desc' }, { createdAt: 'asc' }],
        });
        const percentage = benefit?.percentage ?? 0;
        const reduction = scholarshipReduction(input.originalAmount, percentage);
        const finalAmount = money(cents(input.originalAmount) - cents(reduction));
        const created = await transaction.tuitionCharge.create({
          data: {
            studentId: enrollment.student.id,
            enrollmentId: enrollment.id,
            referenceMonth: reference,
            dueOn: new Date(`${input.dueOn}T00:00:00.000Z`),
            originalAmount: input.originalAmount,
            appliedScholarshipPercentage: percentage,
            scholarshipAmount: reduction,
            finalAmount,
            status:
              percentage === 100
                ? TuitionChargeStatus.SCHOLARSHIP_EXEMPT
                : TuitionChargeStatus.PENDING,
            appliedScholarshipId: benefit?.id ?? null,
            createdByAccountId: actor.id,
          },
          include: chargeInclude,
        });
        const response = publicCharge(created);
        await transaction.auditEvent.create({
          data: {
            actorAccountId: actor.id,
            action: 'TUITION_CHARGE_CREATED',
            resourceType: 'TUITION_CHARGE',
            resourceId: created.id,
            result: 'SUCCESS',
            correlationId,
            metadata: { referenceMonth: input.referenceMonth, scholarshipPercentage: percentage },
          },
        });
        await transaction.idempotencyRecord.create({
          data: {
            actorAccountId: actor.id,
            scope,
            key: idempotencyKey,
            requestHash,
            responseStatus: 201,
            responseBody: response,
            expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
          },
        });
        return response;
      });
      return { status: 'ok', value };
    } catch (error) {
      if (hasMessage(error, 'FORBIDDEN')) return { status: 'forbidden' };
      if (hasMessage(error, 'NOT_FOUND')) return { status: 'not-found' };
      if (isUniqueViolation(error)) return { status: 'duplicate' };
      throw error;
    }
  }

  async confirmPayment(
    actor: Identity,
    chargeId: string,
    idempotencyKey: string,
    input: ChargeMutationRequest,
    correlationId: string,
  ): Promise<ServiceResult<TuitionCharge>> {
    return this.finalizeCharge(actor, chargeId, idempotencyKey, input, correlationId, 'PAY');
  }

  async cancelCharge(
    actor: Identity,
    chargeId: string,
    idempotencyKey: string,
    input: CancelChargeRequest,
    correlationId: string,
  ): Promise<ServiceResult<TuitionCharge>> {
    return this.finalizeCharge(actor, chargeId, idempotencyKey, input, correlationId, 'CANCEL');
  }

  private async finalizeCharge(
    actor: Identity,
    chargeId: string,
    idempotencyKey: string,
    input: ChargeMutationRequest | CancelChargeRequest,
    correlationId: string,
    operation: 'PAY' | 'CANCEL',
  ): Promise<ServiceResult<TuitionCharge>> {
    if (actor.role !== Role.FINANCE) return { status: 'forbidden' };
    const scope =
      operation === 'PAY' ? 'finance.charges.confirm-payment' : 'finance.charges.cancel';
    const request = { chargeId, ...input };
    const requestHash = hashRequest(request);
    const prior = await this.database.idempotencyRecord.findUnique({
      where: { actorAccountId_scope_key: { actorAccountId: actor.id, scope, key: idempotencyKey } },
    });
    if (prior)
      return prior.requestHash === requestHash
        ? { status: 'ok', value: prior.responseBody as TuitionCharge }
        : { status: 'conflict' };
    try {
      const value = await this.database.$transaction(async (transaction) => {
        const activeActor = await transaction.account.findFirst({
          where: { id: actor.id, roles: { has: Role.FINANCE }, status: AccountStatus.ACTIVE },
        });
        const charge = await transaction.tuitionCharge.findUnique({ where: { id: chargeId } });
        if (!activeActor) throw new Error('FORBIDDEN');
        if (!charge) throw new Error('NOT_FOUND');
        if (
          charge.status !== TuitionChargeStatus.PENDING ||
          charge.version !== input.expectedVersion
        )
          throw new Error('CONFLICT');
        const status =
          operation === 'PAY' ? TuitionChargeStatus.PAID : TuitionChargeStatus.CANCELLED;
        const updated = await transaction.tuitionCharge.updateMany({
          where: {
            id: chargeId,
            status: TuitionChargeStatus.PENDING,
            version: input.expectedVersion,
          },
          data:
            operation === 'PAY'
              ? { status, version: { increment: 1 } }
              : {
                  status,
                  cancelledByAccountId: actor.id,
                  cancelledAt: new Date(),
                  cancellationReason: (input as CancelChargeRequest).reason,
                  version: { increment: 1 },
                },
        });
        if (updated.count !== 1) throw new Error('CONFLICT');
        if (operation === 'PAY')
          await transaction.paymentConfirmation.create({
            data: { chargeId, confirmedByAccountId: actor.id },
          });
        const current = await transaction.tuitionCharge.findUniqueOrThrow({
          where: { id: chargeId },
          include: chargeInclude,
        });
        const response = publicCharge(current);
        await transaction.auditEvent.create({
          data: {
            actorAccountId: actor.id,
            action: operation === 'PAY' ? 'PAYMENT_CONFIRMED' : 'TUITION_CHARGE_CANCELLED',
            resourceType: 'TUITION_CHARGE',
            resourceId: chargeId,
            result: 'SUCCESS',
            correlationId,
            ...(operation === 'CANCEL'
              ? { metadata: { reason: (input as CancelChargeRequest).reason } }
              : {}),
          },
        });
        await transaction.idempotencyRecord.create({
          data: {
            actorAccountId: actor.id,
            scope,
            key: idempotencyKey,
            requestHash,
            responseStatus: 200,
            responseBody: response,
            expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
          },
        });
        return response;
      });
      return { status: 'ok', value };
    } catch (error) {
      if (hasMessage(error, 'FORBIDDEN')) return { status: 'forbidden' };
      if (hasMessage(error, 'NOT_FOUND')) return { status: 'not-found' };
      if (hasMessage(error, 'CONFLICT') || isUniqueViolation(error)) return { status: 'conflict' };
      throw error;
    }
  }

  async getStudentCharges(accountId: string): Promise<ServiceResult<StudentChargesResponse>> {
    const student = await this.database.student.findFirst({
      where: { accountId, account: { status: AccountStatus.ACTIVE } },
    });
    if (!student) return { status: 'not-found' };
    const charges = await this.database.tuitionCharge.findMany({
      where: { studentId: student.id },
      include: chargeInclude,
      orderBy: [{ referenceMonth: 'desc' }, { id: 'asc' }],
    });
    return { status: 'ok', value: charges.map((charge) => publicCharge(charge)) };
  }
}
