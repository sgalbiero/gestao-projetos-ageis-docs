import { createHash, createHmac, randomBytes } from 'node:crypto';

import type {
  AdminCatalogOptionsResponse,
  AdminAccountListQuery,
  AdminAccountListResponse,
  AdminClassGroupListQuery,
  AdminClassGroupListResponse,
  AdminClassGroupDetail,
  RenameAdminClassGroupRequest,
  RenameAdminClassGroupResponse,
  ChangePasswordRequest,
  ConsumePasswordResetRequest,
  CreateStudentAccountRequest,
  CreateStudentAccountResponse,
  Identity,
  LoginRequest,
  DisableAccountRequest,
  ProfessorClassesResponse,
  StudentSubjectsResponse,
  AcademicRecordResponse,
  SaveGradeRequest,
  SaveInterdisciplinaryGradeRequest,
  AttendanceBatchRequest,
} from '@gestao/shared';

import {
  AccountStatus,
  GradeComponent,
  PublicationStatus,
  Role,
} from '../../generated/prisma/enums.js';
import type { DatabaseClient } from '../../infrastructure/database/client.js';
import { hashPassword, verifyPassword } from '../../security/password.js';
import type { AccessService, AuthenticationResult, ServiceResult } from './access-service.js';

const WINDOW_MILLISECONDS = 15 * 60 * 1000;
let dummyPasswordHash: Promise<string> | undefined;

class AcademicVersionConflict extends Error {}
class AcademicTargetNotFound extends Error {}

function normalizedLogin(value: string) {
  return value.trim().toLocaleLowerCase('pt-BR');
}

function identityOf(
  account: {
    id: string;
    name: string;
    role: Role;
    roles?: Role[];
    mustChangePassword: boolean;
  },
  activeRole?: Role,
): Identity {
  const roles = account.roles?.length ? account.roles : [account.role];
  return {
    id: account.id,
    name: account.name,
    role: activeRole && roles.includes(activeRole) ? activeRole : account.role,
    roles,
    mustChangePassword: account.mustChangePassword,
  };
}

function requestHash(value: unknown) {
  return createHash('sha256').update(JSON.stringify(value)).digest('hex');
}

function timeText(value: Date) {
  return `${String(value.getUTCHours()).padStart(2, '0')}:${String(value.getUTCMinutes()).padStart(2, '0')}`;
}

function minutesBetween(startsAt: Date, endsAt: Date) {
  return Math.round((endsAt.getTime() - startsAt.getTime()) / 60_000);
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

  async getIdentity(
    accountId: string,
    activeRole?: Identity['role'],
  ): Promise<Identity | undefined> {
    const account = await this.database.account.findFirst({
      where: { id: accountId, status: AccountStatus.ACTIVE },
    });
    return account ? identityOf(account, activeRole) : undefined;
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
            where: { id: actor.id, roles: { has: Role.ADMIN }, status: AccountStatus.ACTIVE },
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
            roles: [Role.STUDENT],
            passwordHash,
            mustChangePassword: true,
          },
        });
        const student = await transaction.student.create({ data: { accountId: account.id } });
        const term = await transaction.academicTerm.findFirst({
          where: { active: true },
          orderBy: [{ year: 'desc' }, { semester: 'desc' }],
        });
        if (!term) throw new Error('ACTIVE_TERM_NOT_FOUND');
        const enrollment = await transaction.studentEnrollment.create({
          data: {
            studentId: student.id,
            courseId: course.id,
            periodId: period.id,
            termId: term.id,
          },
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
        where: { id: actor.id, roles: { has: Role.ADMIN }, status: AccountStatus.ACTIVE },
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

  async listAdminAccounts(
    actor: Identity,
    input: AdminAccountListQuery,
  ): Promise<ServiceResult<AdminAccountListResponse>> {
    if (actor.role !== Role.ADMIN) return { status: 'forbidden' };
    const activeActor = await this.database.account.findFirst({
      where: { id: actor.id, roles: { has: Role.ADMIN }, status: AccountStatus.ACTIVE },
      select: { id: true },
    });
    if (!activeActor) return { status: 'forbidden' };

    const search = input.query?.trim();
    const where = {
      ...(input.role ? { role: input.role } : {}),
      ...(input.status ? { status: input.status } : {}),
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: 'insensitive' as const } },
              { loginNormalized: { contains: normalizedLogin(search) } },
            ],
          }
        : {}),
    };
    const [total, items] = await Promise.all([
      this.database.account.count({ where }),
      this.database.account.findMany({
        where,
        orderBy: [{ name: 'asc' }, { id: 'asc' }],
        skip: (input.page - 1) * input.pageSize,
        take: input.pageSize,
        select: { id: true, name: true, login: true, role: true, status: true, version: true },
      }),
    ]);
    return { status: 'ok', value: { items, page: input.page, pageSize: input.pageSize, total } };
  }

  async listAdminClassGroups(
    actor: Identity,
    input: AdminClassGroupListQuery,
  ): Promise<ServiceResult<AdminClassGroupListResponse>> {
    if (actor.role !== Role.ADMIN) return { status: 'forbidden' };
    const activeActor = await this.database.account.findFirst({
      where: { id: actor.id, roles: { has: Role.ADMIN }, status: AccountStatus.ACTIVE },
      select: { id: true },
    });
    if (!activeActor) return { status: 'forbidden' };

    const search = input.query?.trim();
    const where = search
      ? {
          OR: [
            { code: { contains: search, mode: 'insensitive' as const } },
            { name: { contains: search, mode: 'insensitive' as const } },
          ],
        }
      : {};
    const [total, rows] = await Promise.all([
      this.database.classGroup.count({ where }),
      this.database.classGroup.findMany({
        where,
        orderBy: [
          { course: { code: 'asc' } },
          { period: { code: 'asc' } },
          { code: 'asc' },
          { id: 'asc' },
        ],
        skip: (input.page - 1) * input.pageSize,
        take: input.pageSize,
        select: {
          id: true,
          code: true,
          name: true,
          shift: true,
          active: true,
          version: true,
          course: {
            select: {
              id: true,
              code: true,
              name: true,
              institution: { select: { id: true, code: true, name: true } },
            },
          },
          period: { select: { id: true, code: true, name: true } },
          term: { select: { id: true, code: true, year: true, semester: true } },
          _count: { select: { enrollments: true, offerings: true } },
        },
      }),
    ]);
    const items = rows.map(({ course, _count, ...group }) => ({
      ...group,
      institution: course.institution,
      course: { id: course.id, code: course.code, name: course.name },
      enrollmentCount: _count.enrollments,
      offeringCount: _count.offerings,
    }));
    return { status: 'ok', value: { items, page: input.page, pageSize: input.pageSize, total } };
  }

  async getAdminClassGroup(
    actor: Identity,
    classGroupId: string,
  ): Promise<ServiceResult<AdminClassGroupDetail>> {
    if (actor.role !== Role.ADMIN) return { status: 'forbidden' };
    const activeActor = await this.database.account.findFirst({
      where: { id: actor.id, roles: { has: Role.ADMIN }, status: AccountStatus.ACTIVE },
      select: { id: true },
    });
    if (!activeActor) return { status: 'forbidden' };

    const row = await this.database.classGroup.findUnique({
      where: { id: classGroupId },
      select: {
        id: true,
        code: true,
        name: true,
        shift: true,
        active: true,
        version: true,
        course: {
          select: {
            id: true,
            code: true,
            name: true,
            institution: { select: { id: true, code: true, name: true } },
          },
        },
        period: { select: { id: true, code: true, name: true } },
        term: { select: { id: true, code: true, year: true, semester: true } },
        offerings: {
          orderBy: [{ subject: { code: 'asc' } }, { id: 'asc' }],
          select: {
            id: true,
            active: true,
            version: true,
            subject: {
              select: { id: true, code: true, name: true, active: true, version: true },
            },
            schedules: {
              orderBy: [{ weekday: 'asc' }, { startsAt: 'asc' }],
              select: { weekday: true, startsAt: true, endsAt: true },
            },
            assignments: {
              orderBy: [{ professor: { account: { name: 'asc' } } }, { id: 'asc' }],
              select: {
                id: true,
                active: true,
                version: true,
                professor: { select: { id: true, account: { select: { name: true } } } },
              },
            },
          },
        },
        _count: { select: { enrollments: true, offerings: true } },
      },
    });
    if (!row) return { status: 'not-found' };

    const { course, offerings, _count, ...group } = row;
    return {
      status: 'ok',
      value: {
        ...group,
        institution: course.institution,
        course: { id: course.id, code: course.code, name: course.name },
        enrollmentCount: _count.enrollments,
        offeringCount: _count.offerings,
        offerings: offerings.map(({ assignments, schedules, ...offering }) => ({
          ...offering,
          schedules: schedules.map((schedule) => ({
            weekday: schedule.weekday,
            startsAt: timeText(schedule.startsAt),
            endsAt: timeText(schedule.endsAt),
            minutes: minutesBetween(schedule.startsAt, schedule.endsAt),
          })),
          professorAssignments: assignments.map((assignment) => ({
            id: assignment.id,
            active: assignment.active,
            version: assignment.version,
            professor: {
              id: assignment.professor.id,
              name: assignment.professor.account.name,
            },
          })),
        })),
      },
    };
  }

  async renameAdminClassGroup(
    actor: Identity,
    classGroupId: string,
    input: RenameAdminClassGroupRequest,
    correlationId: string,
  ): Promise<ServiceResult<RenameAdminClassGroupResponse>> {
    if (actor.role !== Role.ADMIN) return { status: 'forbidden' };
    const name = input.name.trim();
    try {
      const value = await this.database.$transaction(async (transaction) => {
        const activeActor = await transaction.account.findFirst({
          where: { id: actor.id, roles: { has: Role.ADMIN }, status: AccountStatus.ACTIVE },
          select: { id: true },
        });
        if (!activeActor) throw new Error('ACTOR_FORBIDDEN');

        const current = await transaction.classGroup.findUnique({
          where: { id: classGroupId },
          select: { id: true, name: true, version: true },
        });
        if (!current) throw new Error('RESOURCE_NOT_FOUND');
        if (current.version !== input.expectedVersion) throw new Error('VERSION_CONFLICT');
        if (current.name === name) return current;

        const updated = await transaction.classGroup.updateMany({
          where: { id: classGroupId, version: input.expectedVersion },
          data: { name, version: { increment: 1 } },
        });
        if (updated.count !== 1) throw new Error('VERSION_CONFLICT');

        await transaction.auditEvent.create({
          data: {
            actorAccountId: actor.id,
            action: 'class-group.renamed',
            resourceType: 'class-group',
            resourceId: classGroupId,
            result: 'success',
            correlationId,
            metadata: { previousName: current.name, nextName: name },
          },
        });
        return { id: current.id, name, version: current.version + 1 };
      });
      return { status: 'ok', value };
    } catch (error) {
      if (hasMessage(error, 'ACTOR_FORBIDDEN')) return { status: 'forbidden' };
      if (hasMessage(error, 'RESOURCE_NOT_FOUND')) return { status: 'not-found' };
      if (hasMessage(error, 'VERSION_CONFLICT')) return { status: 'conflict' };
      throw error;
    }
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
          where: { id: actor.id, roles: { has: Role.ADMIN }, status: AccountStatus.ACTIVE },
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
            where: { id: actor.id, roles: { has: Role.ADMIN }, status: AccountStatus.ACTIVE },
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
        account: { status: AccountStatus.ACTIVE, roles: { has: Role.STUDENT } },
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

  async getStudentSubjects(accountId: string): Promise<ServiceResult<StudentSubjectsResponse>> {
    const student = await this.database.student.findFirst({
      where: {
        accountId,
        account: { status: AccountStatus.ACTIVE, roles: { has: Role.STUDENT } },
      },
      include: { enrollments: { where: { active: true } } },
    });
    if (!student) return { status: 'not-found' };
    if (!student.enrollments.length) return { status: 'ok', value: [] };
    const subjects = await this.database.subjectOffering.findMany({
      where: {
        active: true,
        OR: student.enrollments.flatMap((item) => [
          ...(item.classGroupId ? [{ classGroupId: item.classGroupId }] : []),
          { courseId: item.courseId, periodId: item.periodId, classGroupId: null },
        ]),
        AND: [
          {
            OR: [{ classGroupId: null }, { classGroup: { is: { active: true } } }],
          },
        ],
      },
      include: {
        subject: true,
        classGroup: { include: { term: true } },
        schedules: { orderBy: [{ weekday: 'asc' }, { startsAt: 'asc' }] },
        assignments: {
          where: {
            active: true,
            professor: {
              account: { status: AccountStatus.ACTIVE, roles: { has: Role.PROFESSOR } },
            },
          },
          include: { professor: { include: { account: true } } },
        },
      },
      orderBy: { subject: { name: 'asc' } },
    });
    return {
      status: 'ok',
      value: subjects.map((item) => ({
        id: item.subject.id,
        offeringId: item.id,
        code: item.subject.code,
        name: item.subject.name,
        professors: item.assignments.map((assignment) => ({
          id: assignment.professor.id,
          name: assignment.professor.account.name,
        })),
        schedules: item.schedules.map((schedule) => ({
          weekday: schedule.weekday,
          startsAt: timeText(schedule.startsAt),
          endsAt: timeText(schedule.endsAt),
          minutes: minutesBetween(schedule.startsAt, schedule.endsAt),
        })),
        classGroup: item.classGroup
          ? {
              id: item.classGroup.id,
              code: item.classGroup.code,
              name: item.classGroup.name,
              shift: item.classGroup.shift,
            }
          : null,
        term: item.classGroup?.term
          ? {
              code: item.classGroup.term.code,
              year: item.classGroup.term.year,
              semester: item.classGroup.term.semester,
            }
          : { code: 'Não informado', year: 0, semester: 1 },
      })),
    };
  }

  async getProfessorClasses(
    accountId: string,
    activeRole: 'PROFESSOR' | 'COORDINATOR' = 'PROFESSOR',
  ): Promise<ServiceResult<ProfessorClassesResponse>> {
    const coordinator =
      activeRole === 'COORDINATOR'
        ? await this.database.courseCoordinator.findFirst({
            where: {
              accountId,
              account: { status: AccountStatus.ACTIVE, roles: { has: Role.COORDINATOR } },
            },
            include: {
              assignments: {
                where: { active: true },
                include: {
                  course: {
                    include: {
                      classes: {
                        where: { active: true },
                        include: {
                          period: true,
                          offerings: {
                            where: { active: true },
                            include: { subject: true, schedules: true },
                          },
                          interdisciplinaryGrades: {
                            where: { component: GradeComponent.INTERDISCIPLINARY },
                          },
                          enrollments: {
                            where: {
                              active: true,
                              student: {
                                account: {
                                  status: AccountStatus.ACTIVE,
                                  roles: { has: Role.STUDENT },
                                },
                              },
                            },
                            include: { student: { include: { account: true } } },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          })
        : null;
    if (coordinator) {
      const values: ProfessorClassesResponse = coordinator.assignments.flatMap((assignment) =>
        assignment.course.classes.map((group) => {
          const enrollmentIds = new Set(group.enrollments.map((item) => item.id));
          return {
            id: group.id,
            code: group.code,
            name: group.name,
            shift: group.shift,
            course: {
              id: assignment.course.id,
              code: assignment.course.code,
              name: assignment.course.name,
            },
            period: { id: group.period.id, code: group.period.code, name: group.period.name },
            interdisciplinaryGrades: group.interdisciplinaryGrades
              .filter((grade) => enrollmentIds.has(grade.enrollmentId))
              .map((grade) => ({
                enrollmentId: grade.enrollmentId,
                score: Number(grade.score),
                examDate: grade.examDate?.toISOString().slice(0, 10) ?? null,
                status: grade.status,
                version: grade.version,
              })),
            subjects: group.offerings.map((offering) => ({
              id: offering.subject.id,
              offeringId: offering.id,
              code: offering.subject.code,
              name: offering.subject.name,
              schedules: offering.schedules.map((schedule) => ({
                weekday: schedule.weekday,
                startsAt: timeText(schedule.startsAt),
                endsAt: timeText(schedule.endsAt),
                minutes: minutesBetween(schedule.startsAt, schedule.endsAt),
              })),
              grades: [],
              attendanceMeetings: [],
            })),
            students: group.enrollments
              .map((enrollment) => ({
                id: enrollment.student.id,
                enrollmentId: enrollment.id,
                name: enrollment.student.account.name,
              }))
              .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')),
          };
        }),
      );
      return { status: 'ok', value: values };
    }
    const professor = await this.database.professor.findFirst({
      where: {
        accountId,
        account: { status: AccountStatus.ACTIVE, roles: { has: Role.PROFESSOR } },
      },
      include: {
        assignments: {
          where: {
            active: true,
            offering: { active: true, classGroup: { is: { active: true } } },
          },
          include: {
            offering: {
              include: {
                subject: true,
                schedules: { orderBy: [{ weekday: 'asc' }, { startsAt: 'asc' }] },
                grades: true,
                meetings: { include: { entries: true } },
                classGroup: {
                  include: {
                    course: true,
                    period: true,
                    enrollments: {
                      where: {
                        active: true,
                        student: {
                          account: {
                            status: AccountStatus.ACTIVE,
                            roles: { has: Role.STUDENT },
                          },
                        },
                      },
                      include: { student: { include: { account: true } } },
                    },
                  },
                },
              },
            },
          },
        },
      },
    });
    if (!professor) return { status: 'not-found' };

    const classes = new Map<
      string,
      {
        id: string;
        code: string;
        name: string;
        shift: string;
        course: { id: string; code: string; name: string };
        period: { id: string; code: string; name: string };
        interdisciplinaryGrades: never[];
        subjects: {
          id: string;
          offeringId: string;
          code: string;
          name: string;
          schedules: {
            weekday: number;
            startsAt: string;
            endsAt: string;
            minutes: number;
          }[];
          grades: {
            enrollmentId: string;
            component: Exclude<GradeComponent, 'INTERDISCIPLINARY'>;
            score: number;
            examDate: string | null;
            status: PublicationStatus;
            version: number;
          }[];
          attendanceMeetings: {
            occurredOn: string;
            slot: number;
            units: 2 | 4;
            version: number;
            entries: { enrollmentId: string; absenceUnits: number; version: number }[];
          }[];
        }[];
        students: { id: string; enrollmentId: string; name: string }[];
      }
    >();

    for (const assignment of professor.assignments) {
      const offering = assignment.offering;
      const classGroup = offering.classGroup;
      if (!classGroup) continue;
      let item = classes.get(classGroup.id);
      if (!item) {
        item = {
          id: classGroup.id,
          code: classGroup.code,
          name: classGroup.name,
          shift: classGroup.shift,
          course: {
            id: classGroup.course.id,
            code: classGroup.course.code,
            name: classGroup.course.name,
          },
          period: {
            id: classGroup.period.id,
            code: classGroup.period.code,
            name: classGroup.period.name,
          },
          interdisciplinaryGrades: [],
          subjects: [],
          students: classGroup.enrollments
            .map((enrollment) => ({
              id: enrollment.student.id,
              enrollmentId: enrollment.id,
              name: enrollment.student.account.name,
            }))
            .sort((left, right) => left.name.localeCompare(right.name, 'pt-BR')),
        };
        classes.set(classGroup.id, item);
      }
      item.subjects.push({
        id: offering.subject.id,
        offeringId: offering.id,
        code: offering.subject.code,
        name: offering.subject.name,
        schedules: offering.schedules.map((schedule) => ({
          weekday: schedule.weekday,
          startsAt: timeText(schedule.startsAt),
          endsAt: timeText(schedule.endsAt),
          minutes: minutesBetween(schedule.startsAt, schedule.endsAt),
        })),
        grades: offering.grades
          .filter(
            (
              grade,
            ): grade is typeof grade & {
              component: Exclude<GradeComponent, 'INTERDISCIPLINARY'>;
            } =>
              grade.component !== GradeComponent.INTERDISCIPLINARY &&
              item.students.some((student) => student.enrollmentId === grade.enrollmentId),
          )
          .map((grade) => ({
            enrollmentId: grade.enrollmentId,
            component: grade.component,
            score: Number(grade.score),
            breakdown:
              grade.classroomActivityScore !== null && grade.examScore !== null
                ? {
                    classroomActivity: Number(grade.classroomActivityScore),
                    exam: Number(grade.examScore),
                    interdisciplinary:
                      grade.interdisciplinaryScore === null
                        ? null
                        : Number(grade.interdisciplinaryScore),
                  }
                : null,
            examDate: grade.examDate?.toISOString().slice(0, 10) ?? null,
            status: grade.status,
            version: grade.version,
          })),
        attendanceMeetings: offering.meetings.map((meeting) => ({
          occurredOn: meeting.occurredOn.toISOString().slice(0, 10),
          slot: meeting.slot,
          units: meeting.units as 2 | 4,
          version: meeting.version,
          entries: meeting.entries
            .filter((entry) =>
              item.students.some((student) => student.enrollmentId === entry.enrollmentId),
            )
            .map((entry) => ({
              enrollmentId: entry.enrollmentId,
              absenceUnits: entry.absenceUnits,
              version: entry.version,
            })),
        })),
      });
    }

    return {
      status: 'ok',
      value: [...classes.values()].sort((left, right) => left.code.localeCompare(right.code)),
    };
  }

  async getStudentAcademicRecord(
    accountId: string,
    offeringId: string,
  ): Promise<ServiceResult<AcademicRecordResponse>> {
    const student = await this.database.student.findFirst({
      where: {
        accountId,
        account: { status: AccountStatus.ACTIVE, roles: { has: Role.STUDENT } },
      },
    });
    if (!student) return { status: 'not-found' };
    const offering = await this.database.subjectOffering.findFirst({
      where: {
        id: offeringId,
        active: true,
        classGroup: {
          is: {
            active: true,
            enrollments: { some: { studentId: student.id, active: true } },
          },
        },
      },
      include: {
        subject: true,
        classGroup: {
          include: { enrollments: { where: { studentId: student.id, active: true } } },
        },
      },
    });
    const enrollment = offering?.classGroup?.enrollments[0];
    if (!offering || !enrollment) return { status: 'not-found' };
    const grades = await this.database.grade.findMany({
      where: {
        enrollmentId: enrollment.id,
        status: PublicationStatus.PUBLISHED,
        OR: [
          { offeringId },
          { classGroupId: offering.classGroupId, component: GradeComponent.INTERDISCIPLINARY },
        ],
      },
    });
    const entries = await this.database.attendanceEntry.findMany({
      where: { enrollmentId: enrollment.id, meeting: { offeringId } },
      include: { meeting: true },
      orderBy: { meeting: { occurredOn: 'desc' } },
    });
    const maxima: Record<GradeComponent, number> = {
      STAGE_1: 25,
      STAGE_2: 30,
      INTERDISCIPLINARY: 10,
      STAGE_3: 35,
    };
    const components = [
      GradeComponent.STAGE_1,
      GradeComponent.STAGE_2,
      GradeComponent.INTERDISCIPLINARY,
      GradeComponent.STAGE_3,
    ].map((component) => {
      const grade = grades.find((item) => item.component === component);
      return {
        component,
        maximum: maxima[component],
        status: grade ? ('PUBLISHED' as const) : ('PENDING' as const),
        score: grade ? Number(grade.score) : null,
        breakdown:
          grade?.classroomActivityScore !== null &&
          grade?.classroomActivityScore !== undefined &&
          grade.examScore !== null
            ? {
                classroomActivity: Number(grade.classroomActivityScore),
                exam: Number(grade.examScore),
                interdisciplinary:
                  grade.interdisciplinaryScore === null
                    ? null
                    : Number(grade.interdisciplinaryScore),
              }
            : null,
        publishedAt: grade?.publishedAt?.toISOString() ?? null,
      };
    });
    const published = components.filter((item) => item.status === 'PUBLISHED');
    return {
      status: 'ok',
      value: {
        offeringId,
        grades: components,
        total: {
          status: published.length === 0 ? 'PENDING' : published.length === 4 ? 'FINAL' : 'PARTIAL',
          score: published.reduce((sum, item) => sum + (item.score ?? 0), 0),
          maximum: 100,
          minimum: 60,
        },
        attendance: {
          totalAbsences: entries.reduce((sum, item) => sum + item.absenceUnits, 0),
          entries: entries.map((item) => ({
            id: item.id,
            occurredOn: item.meeting.occurredOn.toISOString().slice(0, 10),
            absenceUnits: item.absenceUnits,
            meetingUnits: item.meeting.units as 2 | 4,
          })),
        },
      },
    };
  }

  async saveGrade(
    actor: Identity,
    offeringId: string,
    input: SaveGradeRequest,
    correlationId: string,
  ): Promise<ServiceResult<undefined>> {
    const offering = await this.database.subjectOffering.findFirst({
      where: {
        id: offeringId,
        active: true,
        classGroup: { is: { active: true } },
      },
      include: {
        assignments: {
          where: {
            active: true,
            professor: {
              account: { status: AccountStatus.ACTIVE, roles: { has: Role.PROFESSOR } },
            },
          },
          include: { professor: true },
        },
        classGroup: {
          include: {
            enrollments: {
              where: {
                active: true,
                student: {
                  account: { status: AccountStatus.ACTIVE, roles: { has: Role.STUDENT } },
                },
              },
            },
          },
        },
      },
    });
    const enrollment = offering?.classGroup?.enrollments.find(
      (item) => item.id === input.enrollmentId,
    );
    if (!offering?.classGroup || !enrollment) return { status: 'not-found' };
    const professorAllowed =
      actor.role === 'PROFESSOR' &&
      offering.assignments.some((item) => item.professor.accountId === actor.id);
    if (!professorAllowed) return { status: 'not-found' };
    const maximum = { STAGE_1: 25, STAGE_2: 30, STAGE_3: 35 }[input.component];
    if (input.score > maximum) return { status: 'invalid' };
    const breakdownMaximums = {
      STAGE_1: { classroomActivity: 5, exam: 15, interdisciplinary: 5 },
      STAGE_2: { classroomActivity: 5, exam: 15, interdisciplinary: 10 },
      STAGE_3: { classroomActivity: 10, exam: 25, interdisciplinary: null },
    } as const;
    const breakdownMaximum = breakdownMaximums[input.component];
    if (input.breakdown) {
      const interdisciplinary = input.breakdown.interdisciplinary;
      const invalidInterdisciplinary =
        breakdownMaximum.interdisciplinary === null
          ? interdisciplinary !== null
          : interdisciplinary === null || interdisciplinary > breakdownMaximum.interdisciplinary;
      const breakdownTotal =
        input.breakdown.classroomActivity + input.breakdown.exam + (interdisciplinary ?? 0);
      if (
        input.breakdown.classroomActivity > breakdownMaximum.classroomActivity ||
        input.breakdown.exam > breakdownMaximum.exam ||
        invalidInterdisciplinary ||
        Math.abs(breakdownTotal - input.score) > 0.001
      )
        return { status: 'invalid' };
    }
    try {
      await this.database.$transaction(async (tx) => {
        const authorizedOffering = await tx.subjectOffering.findFirst({
          where: {
            id: offeringId,
            active: true,
            assignments: {
              some: {
                active: true,
                professor: {
                  accountId: actor.id,
                  account: {
                    status: AccountStatus.ACTIVE,
                    roles: { has: Role.PROFESSOR },
                  },
                },
              },
            },
            classGroup: {
              is: {
                active: true,
                enrollments: {
                  some: {
                    id: input.enrollmentId,
                    active: true,
                    student: {
                      account: { status: AccountStatus.ACTIVE, roles: { has: Role.STUDENT } },
                    },
                  },
                },
              },
            },
          },
          select: { id: true },
        });
        if (!authorizedOffering) throw new AcademicTargetNotFound();
        const existing = await tx.grade.findFirst({
          where: {
            enrollmentId: enrollment.id,
            component: input.component,
            offeringId,
          },
        });
        const examDate = new Date(`${input.examDate}T00:00:00.000Z`);
        const status = input.publish ? PublicationStatus.PUBLISHED : PublicationStatus.DRAFT;
        const breakdownData = {
          classroomActivityScore: input.breakdown?.classroomActivity ?? null,
          examScore: input.breakdown?.exam ?? null,
          interdisciplinaryScore: input.breakdown?.interdisciplinary ?? null,
        };
        const existingBreakdownMatches = input.breakdown
          ? existing?.classroomActivityScore !== null &&
            existing?.classroomActivityScore !== undefined &&
            Number(existing.classroomActivityScore) === input.breakdown.classroomActivity &&
            existing.examScore !== null &&
            Number(existing.examScore) === input.breakdown.exam &&
            (existing.interdisciplinaryScore === null
              ? input.breakdown.interdisciplinary === null
              : Number(existing.interdisciplinaryScore) === input.breakdown.interdisciplinary)
          : existing?.classroomActivityScore === null &&
            existing.examScore === null &&
            existing.interdisciplinaryScore === null;
        const unchanged =
          existing !== null &&
          Number(existing.score) === input.score &&
          existingBreakdownMatches &&
          existing.examDate?.getTime() === examDate.getTime() &&
          existing.status === status;
        if (unchanged) return;
        if ((existing?.version ?? null) !== input.expectedVersion)
          throw new AcademicVersionConflict();
        if (existing) {
          const updated = await tx.grade.updateMany({
            where: { id: existing.id, version: existing.version },
            data: {
              score: input.score,
              ...breakdownData,
              examDate,
              status,
              publishedAt: input.publish ? new Date() : null,
              version: { increment: 1 },
            },
          });
          if (updated.count !== 1) throw new AcademicVersionConflict();
        } else {
          await tx.grade.create({
            data: {
              score: input.score,
              ...breakdownData,
              examDate,
              status,
              publishedAt: input.publish ? new Date() : null,
              enrollmentId: enrollment.id,
              component: input.component,
              offeringId,
            },
          });
        }
        await tx.auditEvent.create({
          data: {
            actorAccountId: actor.id,
            action: input.publish ? 'GRADE_PUBLISHED' : 'GRADE_SAVED',
            resourceType: 'GRADE',
            resourceId: enrollment.id,
            result: 'SUCCESS',
            correlationId,
          },
        });
      });
    } catch (error) {
      if (error instanceof AcademicTargetNotFound) return { status: 'not-found' };
      if (error instanceof AcademicVersionConflict || isTransactionConflict(error))
        return { status: 'conflict' };
      if (isUniqueViolation(error)) return { status: 'conflict' };
      throw error;
    }
    return { status: 'ok', value: undefined };
  }

  async saveInterdisciplinaryGrade(
    actor: Identity,
    classGroupId: string,
    input: SaveInterdisciplinaryGradeRequest,
    correlationId: string,
  ): Promise<ServiceResult<undefined>> {
    if (actor.role !== 'COORDINATOR') return { status: 'not-found' };
    try {
      const saved = await this.database.$transaction(async (tx) => {
        const group = await tx.classGroup.findFirst({
          where: {
            id: classGroupId,
            active: true,
            course: {
              coordinators: {
                some: {
                  active: true,
                  coordinator: {
                    accountId: actor.id,
                    account: {
                      status: AccountStatus.ACTIVE,
                      roles: { has: Role.COORDINATOR },
                    },
                  },
                },
              },
            },
            enrollments: {
              some: {
                id: input.enrollmentId,
                active: true,
                student: {
                  account: { status: AccountStatus.ACTIVE, roles: { has: Role.STUDENT } },
                },
              },
            },
          },
        });
        if (!group) return false;
        const existing = await tx.grade.findFirst({
          where: {
            enrollmentId: input.enrollmentId,
            component: GradeComponent.INTERDISCIPLINARY,
            classGroupId,
          },
        });
        const examDate = new Date(`${input.examDate}T00:00:00.000Z`);
        const status = input.publish ? PublicationStatus.PUBLISHED : PublicationStatus.DRAFT;
        const unchanged =
          existing !== null &&
          Number(existing.score) === input.score &&
          existing.examDate?.getTime() === examDate.getTime() &&
          existing.status === status;
        if (unchanged) return true;
        if ((existing?.version ?? null) !== input.expectedVersion)
          throw new AcademicVersionConflict();
        if (existing) {
          const updated = await tx.grade.updateMany({
            where: { id: existing.id, version: existing.version },
            data: {
              score: input.score,
              examDate,
              status,
              publishedAt: input.publish ? new Date() : null,
              version: { increment: 1 },
            },
          });
          if (updated.count !== 1) throw new AcademicVersionConflict();
        } else {
          await tx.grade.create({
            data: {
              score: input.score,
              examDate,
              status,
              publishedAt: input.publish ? new Date() : null,
              enrollmentId: input.enrollmentId,
              component: GradeComponent.INTERDISCIPLINARY,
              classGroupId,
            },
          });
        }
        await tx.auditEvent.create({
          data: {
            actorAccountId: actor.id,
            action: input.publish ? 'GRADE_PUBLISHED' : 'GRADE_SAVED',
            resourceType: 'GRADE',
            resourceId: input.enrollmentId,
            result: 'SUCCESS',
            correlationId,
          },
        });
        return true;
      });
      if (!saved) return { status: 'not-found' };
    } catch (error) {
      if (error instanceof AcademicVersionConflict || isTransactionConflict(error))
        return { status: 'conflict' };
      if (isUniqueViolation(error)) return { status: 'conflict' };
      throw error;
    }
    return { status: 'ok', value: undefined };
  }

  async saveAttendanceBatch(
    actor: Identity,
    offeringId: string,
    input: AttendanceBatchRequest,
    correlationId: string,
  ): Promise<ServiceResult<undefined>> {
    if (actor.role !== 'PROFESSOR') return { status: 'forbidden' };
    const offering = await this.database.subjectOffering.findFirst({
      where: {
        id: offeringId,
        active: true,
        classGroup: { is: { active: true } },
        assignments: {
          some: {
            active: true,
            professor: {
              accountId: actor.id,
              account: {
                status: AccountStatus.ACTIVE,
                roles: { has: Role.PROFESSOR },
              },
            },
          },
        },
      },
      include: {
        subject: true,
        classGroup: {
          include: {
            enrollments: {
              where: {
                active: true,
                student: {
                  account: { status: AccountStatus.ACTIVE, roles: { has: Role.STUDENT } },
                },
              },
            },
          },
        },
      },
    });
    if (!offering?.classGroup) return { status: 'not-found' };
    const requiredUnits = ['MAT-DIS', 'ECO'].includes(offering.subject.code) ? 2 : 4;
    const enrollmentIds = input.entries.map((item) => item.enrollmentId);
    if (
      input.units !== requiredUnits ||
      new Set(enrollmentIds).size !== enrollmentIds.length ||
      input.entries.some(
        (item) =>
          item.absenceUnits > input.units ||
          !offering.classGroup?.enrollments.some(
            (enrollment) => enrollment.id === item.enrollmentId,
          ),
      )
    )
      return { status: 'invalid' };
    try {
      await this.database.$transaction(async (tx) => {
        const authorizedOffering = await tx.subjectOffering.findFirst({
          where: {
            id: offeringId,
            active: true,
            assignments: {
              some: {
                active: true,
                professor: {
                  accountId: actor.id,
                  account: {
                    status: AccountStatus.ACTIVE,
                    roles: { has: Role.PROFESSOR },
                  },
                },
              },
            },
            classGroup: { is: { active: true } },
          },
          select: { classGroupId: true },
        });
        if (!authorizedOffering?.classGroupId) throw new AcademicTargetNotFound();
        const activeEnrollmentCount = await tx.studentEnrollment.count({
          where: {
            id: { in: enrollmentIds },
            classGroupId: authorizedOffering.classGroupId,
            active: true,
            student: {
              account: { status: AccountStatus.ACTIVE, roles: { has: Role.STUDENT } },
            },
          },
        });
        if (activeEnrollmentCount !== enrollmentIds.length) throw new AcademicTargetNotFound();
        const occurredOn = new Date(`${input.occurredOn}T00:00:00.000Z`);
        let meeting = await tx.classMeeting.findUnique({
          where: { offeringId_occurredOn_slot: { offeringId, occurredOn, slot: input.slot } },
        });
        if (meeting && meeting.units !== input.units) throw new AcademicVersionConflict();
        const existingEntries = meeting
          ? await tx.attendanceEntry.findMany({
              where: { meetingId: meeting.id, enrollmentId: { in: enrollmentIds } },
            })
          : [];
        const byEnrollment = new Map(existingEntries.map((item) => [item.enrollmentId, item]));
        const changed = input.entries.filter(
          (entry) => byEnrollment.get(entry.enrollmentId)?.absenceUnits !== entry.absenceUnits,
        );
        if (changed.length === 0) return;
        if ((meeting?.version ?? null) !== input.expectedMeetingVersion)
          throw new AcademicVersionConflict();
        for (const entry of changed) {
          if ((byEnrollment.get(entry.enrollmentId)?.version ?? null) !== entry.expectedVersion)
            throw new AcademicVersionConflict();
        }
        meeting ??= await tx.classMeeting.create({
          data: { offeringId, occurredOn, slot: input.slot, units: input.units },
        });
        for (const entry of changed) {
          const existing = byEnrollment.get(entry.enrollmentId);
          if (!existing) {
            await tx.attendanceEntry.create({
              data: {
                meetingId: meeting.id,
                enrollmentId: entry.enrollmentId,
                absenceUnits: entry.absenceUnits,
              },
            });
            continue;
          }
          const updated = await tx.attendanceEntry.updateMany({
            where: { id: existing.id, version: existing.version },
            data: { absenceUnits: entry.absenceUnits, version: { increment: 1 } },
          });
          if (updated.count !== 1) throw new AcademicVersionConflict();
        }
        await tx.auditEvent.create({
          data: {
            actorAccountId: actor.id,
            action: 'ATTENDANCE_BATCH_SAVED',
            resourceType: 'CLASS_MEETING',
            resourceId: meeting.id,
            result: 'SUCCESS',
            correlationId,
          },
        });
      });
    } catch (error) {
      if (error instanceof AcademicTargetNotFound) return { status: 'not-found' };
      if (
        error instanceof AcademicVersionConflict ||
        isTransactionConflict(error) ||
        isUniqueViolation(error)
      )
        return { status: 'conflict' };
      throw error;
    }
    return { status: 'ok', value: undefined };
  }
}
