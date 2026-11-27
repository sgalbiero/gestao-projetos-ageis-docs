import { createHash, createHmac, randomBytes } from 'node:crypto';

import type {
  AdminCatalogOptionsResponse,
  ChangePasswordRequest,
  ConsumePasswordResetRequest,
  CreateStudentAccountRequest,
  CreateStudentAccountResponse,
  Identity,
  LoginRequest,
  DisableAccountRequest,
} from '@gestao/shared';

import { AccountStatus, Role } from '../../generated/prisma/enums.js';
import type { DatabaseClient } from '../../infrastructure/database/client.js';
import { hashPassword, verifyPassword } from '../../security/password.js';
import type { AccessService, AuthenticationResult, ServiceResult } from './access-service.js';

const WINDOW_MILLISECONDS = 15 * 60 * 1000;
let dummyPasswordHash: Promise<string> | undefined;

function normalizedLogin(value: string) {
  return value.trim().toLocaleLowerCase('pt-BR');
}

function identityOf(account: {
  id: string;
  name: string;
  role: Role;
  mustChangePassword: boolean;
}): Identity {
  return {
    id: account.id,
    name: account.name,
    role: account.role,
    mustChangePassword: account.mustChangePassword,
  };
}

function requestHash(value: unknown) {
  return createHash('sha256').update(JSON.stringify(value)).digest('hex');
}

function isUniqueViolation(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code?: unknown }).code === 'P2002'
  );
}

function isTransactionConflict(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code?: unknown }).code === 'P2034'
  );
}

function hasMessage(error: unknown, message: string): boolean {
  return error instanceof Error && error.message === message;
}

export class PrismaAccessService implements AccessService {
  constructor(
    private readonly database: DatabaseClient,
    private readonly loginHmacKey: string,
  ) {}

  private throttleKey(login: string) {
    return createHmac('sha256', this.loginHmacKey).update(normalizedLogin(login)).digest('hex');
  }

  private async registerFailure(keyHash: string, now: Date) {
    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        await this.database.$transaction(
          async (transaction) => {
            const existing = await transaction.loginThrottle.findUnique({ where: { keyHash } });
            const insideInitialWindow =
              existing !== null &&
              now.getTime() - existing.windowStartedAt.getTime() < WINDOW_MILLISECONDS;
            const insideEscalationGrace =
              existing !== null &&
              existing.failureCount >= 5 &&
              existing.blockedUntil !== null &&
              now.getTime() - existing.blockedUntil.getTime() <= WINDOW_MILLISECONDS;
            let failureCount = 1;
            let windowStartedAt = now;
            if (existing && (insideInitialWindow || insideEscalationGrace)) {
              failureCount = existing.failureCount + 1;
              windowStartedAt = existing.windowStartedAt;
            }
            const blockMinutes = failureCount >= 5 ? Math.min(2 ** (failureCount - 5), 30) : 0;
            const blockedUntil = blockMinutes
              ? new Date(now.getTime() + blockMinutes * 60 * 1000)
              : null;

            await transaction.loginThrottle.upsert({
              where: { keyHash },
              create: {
                keyHash,
                windowStartedAt: now,
                failureCount,
                lastFailureAt: now,
                blockedUntil,
              },
              update: {
                windowStartedAt,
                failureCount,
                lastFailureAt: now,
                blockedUntil,
              },
            });
          },
          { isolationLevel: 'Serializable' },
        );
        return;
      } catch (error) {
        if (!isTransactionConflict(error) || attempt === 2) throw error;
      }
    }
  }

  async authenticate(input: LoginRequest): Promise<AuthenticationResult> {
    const now = new Date();
    const keyHash = this.throttleKey(input.login);
    const throttle = await this.database.loginThrottle.findUnique({ where: { keyHash } });
    if (throttle?.blockedUntil && throttle.blockedUntil > now) {
      return {
        status: 'rate-limited',
        retryAfterSeconds: Math.max(
          1,
          Math.ceil((throttle.blockedUntil.getTime() - now.getTime()) / 1000),
        ),
      };
    }

    const account = await this.database.account.findUnique({
      where: { loginNormalized: normalizedLogin(input.login) },
    });
    dummyPasswordHash ??= hashPassword('uniform-invalid-password-value');
    const passwordMatches = await verifyPassword(
      input.password,
      account?.passwordHash ?? (await dummyPasswordHash),
    );

    if (!account || !passwordMatches || account.status !== AccountStatus.ACTIVE) {
      await this.registerFailure(keyHash, now);
      return { status: 'invalid' };
    }

    await this.database.loginThrottle.deleteMany({ where: { keyHash } });
    return { status: 'authenticated', identity: identityOf(account) };
  }

  async getIdentity(accountId: string): Promise<Identity | undefined> {
    const account = await this.database.account.findFirst({
      where: { id: accountId, status: AccountStatus.ACTIVE },
    });
    return account ? identityOf(account) : undefined;
  }

  async changePassword(
    accountId: string,
    input: ChangePasswordRequest,
  ): Promise<ServiceResult<Identity>> {
    const account = await this.database.account.findUnique({ where: { id: accountId } });
    if (account?.status !== AccountStatus.ACTIVE) return { status: 'not-found' };
    if (!(await verifyPassword(input.currentPassword, account.passwordHash))) {
      return { status: 'invalid' };
    }
    const nextHash = await hashPassword(input.newPassword);
    try {
      await this.database.$transaction(async (transaction) => {
        const updated = await transaction.account.updateMany({
          where: {
            id: accountId,
            version: account.version,
            status: AccountStatus.ACTIVE,
          },
          data: { passwordHash: nextHash, mustChangePassword: false, version: { increment: 1 } },
        });
        if (updated.count !== 1) throw new Error('VERSION_CONFLICT');
        await transaction.session.updateMany({
          where: { accountId, revokedAt: null },
          data: { revokedAt: new Date() },
        });
      });
    } catch (error) {
      if (hasMessage(error, 'VERSION_CONFLICT')) return { status: 'conflict' };
      throw error;
    }
    return {
      status: 'ok',
      value: identityOf({ ...account, mustChangePassword: false }),
    };
  }

  async createStudentAccount(
    actor: Identity,
    idempotencyKey: string,
    input: CreateStudentAccountRequest,
    correlationId: string,
  ): Promise<ServiceResult<CreateStudentAccountResponse>> {
    if (actor.role !== Role.ADMIN) return { status: 'forbidden' };
    const scope = 'admin.student-accounts.create';
    const hash = requestHash(input);
    const prior = await this.database.idempotencyRecord.findUnique({
      where: { actorAccountId_scope_key: { actorAccountId: actor.id, scope, key: idempotencyKey } },
    });
    if (prior) {
      if (prior.requestHash !== hash) return { status: 'conflict' };
      return { status: 'ok', value: prior.responseBody as CreateStudentAccountResponse };
    }

    const passwordHash = await hashPassword(input.temporaryPassword);
    try {
      const response = await this.database.$transaction(async (transaction) => {
        const [activeActor, course, period] = await Promise.all([
          transaction.account.findFirst({
            where: { id: actor.id, role: Role.ADMIN, status: AccountStatus.ACTIVE },
          }),
          transaction.course.findFirst({ where: { id: input.courseId, active: true } }),
          transaction.academicPeriod.findFirst({ where: { id: input.periodId, active: true } }),
        ]);
        if (!activeActor) throw new Error('ACTOR_FORBIDDEN');
        if (!course || !period) throw new Error('RESOURCE_NOT_FOUND');
        const account = await transaction.account.create({
          data: {
            name: input.name,
            login: input.login,
            loginNormalized: normalizedLogin(input.login),
            role: Role.STUDENT,
            passwordHash,
            mustChangePassword: true,
          },
        });
        const student = await transaction.student.create({ data: { accountId: account.id } });
        const enrollment = await transaction.studentEnrollment.create({
          data: { studentId: student.id, courseId: course.id, periodId: period.id },
        });
        const value: CreateStudentAccountResponse = {
          account: identityOf(account),
          studentId: student.id,
          enrollmentId: enrollment.id,
        };
        await transaction.auditEvent.create({
          data: {
            actorAccountId: actor.id,
            action: 'student-account.created',
            resourceType: 'account',
            resourceId: account.id,
            result: 'success',
            correlationId,
          },
        });
        await transaction.idempotencyRecord.create({
          data: {
            actorAccountId: actor.id,
            scope,
            key: idempotencyKey,
            requestHash: hash,
            responseStatus: 201,
            responseBody: value,
            expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
          },
        });
        return value;
      });
      return { status: 'ok', value: response };
    } catch (error) {
      if (hasMessage(error, 'ACTOR_FORBIDDEN')) return { status: 'forbidden' };
      if (hasMessage(error, 'RESOURCE_NOT_FOUND')) return { status: 'not-found' };
      if (isUniqueViolation(error)) {
        const concurrent = await this.database.idempotencyRecord.findUnique({
          where: {
            actorAccountId_scope_key: {
              actorAccountId: actor.id,
              scope,
              key: idempotencyKey,
            },
          },
        });
        if (concurrent) {
          if (concurrent.requestHash !== hash) return { status: 'conflict' };
          return {
            status: 'ok',
            value: concurrent.responseBody as CreateStudentAccountResponse,
          };
        }
        return { status: 'duplicate' };
      }
      throw error;
    }
  }

  async getAdminCatalogOptions(
    actor: Identity,
  ): Promise<ServiceResult<AdminCatalogOptionsResponse>> {
    if (actor.role !== Role.ADMIN) return { status: 'forbidden' };
    const [activeActor, courses, periods] = await Promise.all([
      this.database.account.findFirst({
        where: { id: actor.id, role: Role.ADMIN, status: AccountStatus.ACTIVE },
        select: { id: true },
      }),
      this.database.course.findMany({
        where: { active: true },
        orderBy: { code: 'asc' },
        select: { id: true, code: true, name: true },
      }),
      this.database.academicPeriod.findMany({
        where: { active: true },
        orderBy: { code: 'asc' },
        select: { id: true, code: true, name: true },
      }),
    ]);
    if (!activeActor) return { status: 'forbidden' };
    return { status: 'ok', value: { courses, periods } };
  }

  async disableAccount(
    actor: Identity,
    accountId: string,
    input: DisableAccountRequest,
    correlationId: string,
  ): Promise<ServiceResult<undefined>> {
    if (actor.role !== Role.ADMIN || actor.id === accountId) return { status: 'forbidden' };
    const current = await this.database.account.findUnique({ where: { id: accountId } });
    if (!current) return { status: 'not-found' };
    if (current.version !== input.expectedVersion || current.status !== AccountStatus.ACTIVE) {
      return { status: 'conflict' };
    }
    try {
      await this.database.$transaction(async (transaction) => {
        const activeActor = await transaction.account.findFirst({
          where: { id: actor.id, role: Role.ADMIN, status: AccountStatus.ACTIVE },
        });
        if (!activeActor) throw new Error('ACTOR_FORBIDDEN');
        const updated = await transaction.account.updateMany({
          where: { id: accountId, version: input.expectedVersion, status: AccountStatus.ACTIVE },
          data: {
            status: AccountStatus.DISABLED,
            disabledAt: new Date(),
            version: { increment: 1 },
          },
        });
        if (updated.count !== 1) throw new Error('VERSION_CONFLICT');
        await transaction.session.updateMany({
          where: { accountId, revokedAt: null },
          data: { revokedAt: new Date() },
        });
        await transaction.auditEvent.create({
          data: {
            actorAccountId: actor.id,
            action: 'account.disabled',
            resourceType: 'account',
            resourceId: accountId,
            result: 'success',
            correlationId,
          },
        });
      });
    } catch (error) {
      if (hasMessage(error, 'ACTOR_FORBIDDEN')) return { status: 'forbidden' };
      if (hasMessage(error, 'VERSION_CONFLICT')) return { status: 'conflict' };
      throw error;
    }
    return { status: 'ok', value: undefined };
  }

  async createPasswordReset(
    actor: Identity,
    accountId: string,
    correlationId: string,
  ): Promise<ServiceResult<{ token: string; expiresAt: string }>> {
    if (actor.role !== Role.ADMIN) return { status: 'forbidden' };
    const token = randomBytes(32).toString('base64url');
    const tokenHash = createHash('sha256').update(token).digest('hex');
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000);
    try {
      await this.database.$transaction(async (transaction) => {
        const [activeActor, account] = await Promise.all([
          transaction.account.findFirst({
            where: { id: actor.id, role: Role.ADMIN, status: AccountStatus.ACTIVE },
          }),
          transaction.account.findFirst({
            where: { id: accountId, status: AccountStatus.ACTIVE },
          }),
        ]);
        if (!activeActor) throw new Error('ACTOR_FORBIDDEN');
        if (!account) throw new Error('RESOURCE_NOT_FOUND');
        await transaction.passwordResetToken.create({
          data: { accountId, createdByAccountId: actor.id, tokenHash, expiresAt },
        });
        await transaction.auditEvent.create({
          data: {
            actorAccountId: actor.id,
            action: 'password-reset.created',
            resourceType: 'account',
            resourceId: accountId,
            result: 'success',
            correlationId,
          },
        });
      });
    } catch (error) {
      if (hasMessage(error, 'ACTOR_FORBIDDEN')) return { status: 'forbidden' };
      if (hasMessage(error, 'RESOURCE_NOT_FOUND')) return { status: 'not-found' };
      throw error;
    }
    return { status: 'ok', value: { token, expiresAt: expiresAt.toISOString() } };
  }

  async consumePasswordReset(
    input: ConsumePasswordResetRequest,
    correlationId: string,
  ): Promise<ServiceResult<undefined>> {
    const tokenHash = createHash('sha256').update(input.token).digest('hex');
    const reset = await this.database.passwordResetToken.findUnique({ where: { tokenHash } });
    if (!reset || reset.usedAt || reset.expiresAt <= new Date()) return { status: 'invalid' };
    const passwordHash = await hashPassword(input.newPassword);
    try {
      await this.database.$transaction(async (transaction) => {
        const consumed = await transaction.passwordResetToken.updateMany({
          where: { id: reset.id, usedAt: null, expiresAt: { gt: new Date() } },
          data: { usedAt: new Date() },
        });
        if (consumed.count !== 1) throw new Error('RESET_TOKEN_INVALID');
        const account = await transaction.account.updateMany({
          where: { id: reset.accountId, status: AccountStatus.ACTIVE },
          data: { passwordHash, mustChangePassword: false, version: { increment: 1 } },
        });
        if (account.count !== 1) throw new Error('RESET_TOKEN_INVALID');
        await transaction.session.updateMany({
          where: { accountId: reset.accountId, revokedAt: null },
          data: { revokedAt: new Date() },
        });
        await transaction.auditEvent.create({
          data: {
            action: 'password-reset.consumed',
            resourceType: 'account',
            resourceId: reset.accountId,
            result: 'success',
            correlationId,
          },
        });
      });
    } catch (error) {
      if (hasMessage(error, 'RESET_TOKEN_INVALID')) return { status: 'invalid' };
      throw error;
    }
    return { status: 'ok', value: undefined };
  }

  async getStudentSelf(accountId: string): Promise<ServiceResult<unknown>> {
    const student = await this.database.student.findFirst({
      where: {
        accountId,
        account: { status: AccountStatus.ACTIVE, role: Role.STUDENT },
      },
      include: {
        enrollments: {
          where: { active: true },
          include: { course: true, period: true },
        },
      },
    });
    if (!student) return { status: 'not-found' };
    return {
      status: 'ok',
      value: {
        id: student.id,
        enrollments: student.enrollments.map((item) => ({
          id: item.id,
          course: { id: item.course.id, code: item.course.code, name: item.course.name },
          period: { id: item.period.id, code: item.period.code, name: item.period.name },
        })),
      },
    };
  }

  async getStudentSubjects(accountId: string): Promise<ServiceResult<unknown[]>> {
    const student = await this.database.student.findFirst({
      where: {
        accountId,
        account: { status: AccountStatus.ACTIVE, role: Role.STUDENT },
      },
      include: { enrollments: { where: { active: true } } },
    });
    if (!student) return { status: 'not-found' };
    if (!student.enrollments.length) return { status: 'ok', value: [] };
    const subjects = await this.database.subjectOffering.findMany({
      where: {
        active: true,
        OR: student.enrollments.map((item) => ({
          courseId: item.courseId,
          periodId: item.periodId,
        })),
      },
      include: { subject: true },
      orderBy: { subject: { name: 'asc' } },
    });
    return {
      status: 'ok',
      value: subjects.map((item) => ({
        id: item.subject.id,
        code: item.subject.code,
        name: item.subject.name,
      })),
    };
  }
}
