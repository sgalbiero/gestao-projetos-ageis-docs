import { createHash } from 'node:crypto';

import { studentSubjectsResponseSchema } from '@gestao/shared';
import { describe, expect, it, vi } from 'vitest';

import type { DatabaseClient } from '../../src/infrastructure/database/client.js';
import { PrismaAccessService } from '../../src/modules/access/prisma-access-service.js';

vi.mock('../../src/security/password.js', () => ({
  hashPassword: vi.fn(() => Promise.resolve('next-hash')),
  verifyPassword: vi.fn((password: string, encoded: string) =>
    Promise.resolve(password === 'correct-password' && encoded === 'valid-hash'),
  ),
}));

describe('PrismaAccessService — consulta discente', () => {
  it('expõe somente os campos públicos do termo letivo', async () => {
    const database = {
      student: {
        findFirst: () =>
          Promise.resolve({
            id: '11111111-1111-4111-8111-111111111111',
            enrollments: [
              {
                courseId: '22222222-2222-4222-8222-222222222222',
                periodId: '33333333-3333-4333-8333-333333333333',
                classGroupId: '44444444-4444-4444-8444-444444444444',
              },
            ],
          }),
      },
      subjectOffering: {
        findMany: () =>
          Promise.resolve([
            {
              id: '55555555-5555-4555-8555-555555555555',
              subject: {
                id: '66666666-6666-4666-8666-666666666666',
                code: 'MAT-DIS',
                name: 'Matemática Discreta',
              },
              assignments: [],
              schedules: [],
              classGroup: {
                id: '44444444-4444-4444-8444-444444444444',
                code: 'ES-4-NOTURNO',
                name: 'Engenharia de Software — 4º período',
                shift: 'NOTURNO',
                term: {
                  id: '77777777-7777-4777-8777-777777777777',
                  code: '2/2026',
                  year: 2026,
                  semester: 2,
                  active: true,
                  createdAt: new Date('2026-11-29T00:00:00.000Z'),
                  updatedAt: new Date('2026-11-29T00:00:00.000Z'),
                },
              },
            },
          ]),
      },
    } as unknown as DatabaseClient;
    const service = new PrismaAccessService(database, 'hmac-key-with-at-least-32-characters');

    const result = await service.getStudentSubjects('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa');

    expect(result.status).toBe('ok');
    if (result.status !== 'ok') throw new Error('Consulta discente deveria passar.');
    expect(studentSubjectsResponseSchema.parse(result.value)[0]?.term).toEqual({
      code: '2/2026',
      year: 2026,
      semester: 2,
    });
  });
});

interface ThrottleRow {
  keyHash: string;
  windowStartedAt: Date;
  failureCount: number;
  lastFailureAt: Date;
  blockedUntil: Date | null;
}

function throttleDatabase() {
  const throttles = new Map<string, ThrottleRow>();
  const account = {
    id: '11111111-1111-4111-8111-111111111111',
    name: 'Aluna Fictícia',
    role: 'STUDENT',
    mustChangePassword: false,
    status: 'ACTIVE',
    passwordHash: 'valid-hash',
  };
  const database: Record<string, unknown> = {
    account: {
      findUnique: ({ where }: { where: { loginNormalized: string } }) =>
        Promise.resolve(where.loginNormalized === 'existente@piloto.invalid' ? account : null),
    },
    loginThrottle: {
      findUnique: ({ where }: { where: { keyHash: string } }) =>
        Promise.resolve(throttles.get(where.keyHash) ?? null),
      upsert: (args: {
        where: { keyHash: string };
        create: ThrottleRow;
        update: Omit<ThrottleRow, 'keyHash'>;
      }) => {
        const current = throttles.get(args.where.keyHash);
        const value = current ? { ...current, ...args.update } : args.create;
        throttles.set(args.where.keyHash, value);
        return Promise.resolve(value);
      },
      deleteMany: ({ where }: { where: { keyHash: string } }) => {
        const deleted = throttles.delete(where.keyHash);
        return Promise.resolve({ count: deleted ? 1 : 0 });
      },
    },
    $transaction: (callback: (transaction: unknown) => Promise<unknown>) => callback(database),
  };
  return { database: database as unknown as DatabaseClient, throttles };
}

describe('PrismaAccessService — throttle e enumeração', () => {
  it('mantém a mesma classe de resposta para conta inexistente e senha errada', async () => {
    const { database, throttles } = throttleDatabase();
    const service = new PrismaAccessService(database, 'hmac-key-with-at-least-32-characters');

    const nonexistent = await service.authenticate({
      login: 'inexistente@piloto.invalid',
      password: 'wrong-password',
    });
    const wrongPassword = await service.authenticate({
      login: 'existente@piloto.invalid',
      password: 'wrong-password',
    });

    expect(nonexistent).toEqual({ status: 'invalid' });
    expect(wrongPassword).toEqual({ status: 'invalid' });
    expect([...throttles.values()].map((item) => item.failureCount)).toEqual([1, 1]);
  });

  it('percorre integralmente a progressão aprovada 1/2/4/8/16/30', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-11-26T12:00:00.000Z'));
    const { database } = throttleDatabase();
    const service = new PrismaAccessService(database, 'hmac-key-with-at-least-32-characters');
    const waits: number[] = [];

    for (let failure = 1; failure <= 10; failure += 1) {
      expect(
        await service.authenticate({
          login: 'inexistente@piloto.invalid',
          password: 'wrong-password',
        }),
      ).toEqual({ status: 'invalid' });
      if (failure >= 5) {
        const limited = await service.authenticate({
          login: 'inexistente@piloto.invalid',
          password: 'wrong-password',
        });
        expect(limited.status).toBe('rate-limited');
        if (limited.status !== 'rate-limited') throw new Error('Bloqueio esperado');
        waits.push(limited.retryAfterSeconds);
        vi.setSystemTime(new Date(Date.now() + (limited.retryAfterSeconds + 1) * 1000));
      }
    }

    expect(waits).toEqual([60, 120, 240, 480, 960, 1800]);
    vi.useRealTimers();
  });
});

function passwordChangeDatabase() {
  let account = {
    id: '11111111-1111-4111-8111-111111111111',
    name: 'Aluna Fictícia',
    role: 'STUDENT',
    mustChangePassword: true,
    status: 'ACTIVE',
    passwordHash: 'valid-hash',
    version: 1,
  };
  let reads = 0;
  let releaseReads: (() => void) | undefined;
  const bothReads = new Promise<void>((resolve) => {
    releaseReads = resolve;
  });
  let transactionTail = Promise.resolve();
  let passwordUpdates = 0;
  const sessionRevocations: unknown[] = [];
  const database = {
    account: {
      findUnique: async () => {
        reads += 1;
        if (reads === 2) releaseReads?.();
        await bothReads;
        return { ...account };
      },
    },
    $transaction: async (callback: (transaction: unknown) => Promise<unknown>) => {
      let release: (() => void) | undefined;
      const previous = transactionTail;
      transactionTail = new Promise<void>((resolve) => {
        release = resolve;
      });
      await previous;
      const transaction = {
        account: {
          updateMany: (args: {
            where: { id: string; version: number; status: string };
            data: { passwordHash: string };
          }) => {
            const matches =
              account.id === args.where.id &&
              account.version === args.where.version &&
              account.status === args.where.status;
            if (matches) {
              account = {
                ...account,
                passwordHash: args.data.passwordHash,
                mustChangePassword: false,
                version: account.version + 1,
              };
              passwordUpdates += 1;
            }
            return Promise.resolve({ count: matches ? 1 : 0 });
          },
        },
        session: {
          updateMany: (args: unknown) => {
            sessionRevocations.push(args);
            return Promise.resolve({ count: 1 });
          },
        },
      };
      try {
        return await callback(transaction);
      } finally {
        release?.();
      }
    },
  };
  return {
    database: database as unknown as DatabaseClient,
    passwordUpdates: () => passwordUpdates,
    sessionRevocations,
  };
}

describe('PrismaAccessService — troca de senha', () => {
  it('impede sobrescrita concorrente da senha com a mesma versão', async () => {
    const state = passwordChangeDatabase();
    const service = new PrismaAccessService(state.database, 'hmac-key-with-at-least-32-characters');
    const input = {
      currentPassword: 'correct-password',
      newPassword: 'new-password-with-12-characters',
    };

    const results = await Promise.all([
      service.changePassword('11111111-1111-4111-8111-111111111111', input),
      service.changePassword('11111111-1111-4111-8111-111111111111', input),
    ]);

    expect(results.map((item) => item.status).sort()).toEqual(['conflict', 'ok']);
    expect(state.passwordUpdates()).toBe(1);
    expect(state.sessionRevocations).toHaveLength(1);
    const [revocation] = state.sessionRevocations as {
      where: { accountId: string; revokedAt: null };
      data: { revokedAt: Date };
    }[];
    expect(revocation?.where).toEqual({
      accountId: '11111111-1111-4111-8111-111111111111',
      revokedAt: null,
    });
    expect(revocation?.data.revokedAt).toBeInstanceOf(Date);
  });
});

function resetDatabase(expiresAt: Date) {
  const reset = {
    id: 'reset-id',
    accountId: '11111111-1111-4111-8111-111111111111',
    tokenHash: createHash('sha256').update('valid-token-value-with-32-characters').digest('hex'),
    usedAt: null as Date | null,
    expiresAt,
  };
  let accountUpdates = 0;
  const transaction = {
    passwordResetToken: {
      updateMany: () => {
        if (reset.usedAt || reset.expiresAt <= new Date()) return Promise.resolve({ count: 0 });
        reset.usedAt = new Date();
        return Promise.resolve({ count: 1 });
      },
    },
    account: {
      updateMany: () => {
        accountUpdates += 1;
        return Promise.resolve({ count: 1 });
      },
    },
    session: { updateMany: () => Promise.resolve({ count: 1 }) },
    auditEvent: { create: () => Promise.resolve({}) },
  };
  const database = {
    passwordResetToken: {
      findUnique: ({ where }: { where: { tokenHash: string } }) =>
        Promise.resolve(where.tokenHash === reset.tokenHash ? { ...reset } : null),
    },
    $transaction: (callback: (value: typeof transaction) => Promise<unknown>) =>
      callback(transaction),
  } as unknown as DatabaseClient;
  return { database, accountUpdates: () => accountUpdates };
}

describe('PrismaAccessService — reset de senha', () => {
  it('aceita o token uma única vez mesmo sob consumo concorrente', async () => {
    const { database, accountUpdates } = resetDatabase(new Date(Date.now() + 60_000));
    const service = new PrismaAccessService(database, 'hmac-key-with-at-least-32-characters');
    const input = {
      token: 'valid-token-value-with-32-characters',
      newPassword: 'new-password-with-12-characters',
    };

    const results = await Promise.all([
      service.consumePasswordReset(input, '22222222-2222-4222-8222-222222222222'),
      service.consumePasswordReset(input, '33333333-3333-4333-8333-333333333333'),
    ]);

    expect(results.map((item) => item.status).sort()).toEqual(['invalid', 'ok']);
    expect(accountUpdates()).toBe(1);
  });

  it('rejeita token inexistente, expirado e já utilizado com o mesmo resultado', async () => {
    const expired = resetDatabase(new Date(Date.now() - 1));
    const service = new PrismaAccessService(
      expired.database,
      'hmac-key-with-at-least-32-characters',
    );
    const invalid = await service.consumePasswordReset(
      { token: 'another-invalid-token-with-32-chars', newPassword: 'new-password-12345' },
      '22222222-2222-4222-8222-222222222222',
    );
    const expiredResult = await service.consumePasswordReset(
      { token: 'valid-token-value-with-32-characters', newPassword: 'new-password-12345' },
      '22222222-2222-4222-8222-222222222222',
    );

    expect(invalid.status).toBe('invalid');
    expect(expiredResult.status).toBe('invalid');
  });
});

const admin = {
  id: '44444444-4444-4444-8444-444444444444',
  name: 'Admin Fictício',
  role: 'ADMIN' as const,
  mustChangePassword: false,
};

describe('PrismaAccessService — catálogo administrativo', () => {
  it('lista somente opções ativas ordenadas por código e revalida o administrador', async () => {
    const accountFindFirst = vi.fn(() => Promise.resolve({ id: admin.id }));
    const courseFindMany = vi.fn(() =>
      Promise.resolve([
        {
          id: '55555555-5555-4555-8555-555555555555',
          code: 'CURSO-A',
          name: 'Curso A',
        },
      ]),
    );
    const periodFindMany = vi.fn(() =>
      Promise.resolve([
        {
          id: '66666666-6666-4666-8666-666666666666',
          code: '2026.1',
          name: 'Primeiro período de 2026',
        },
      ]),
    );
    const database = {
      account: { findFirst: accountFindFirst },
      course: { findMany: courseFindMany },
      academicPeriod: { findMany: periodFindMany },
    } as unknown as DatabaseClient;
    const service = new PrismaAccessService(database, 'hmac-key-with-at-least-32-characters');

    await expect(service.getAdminCatalogOptions(admin)).resolves.toEqual({
      status: 'ok',
      value: {
        courses: [
          {
            id: '55555555-5555-4555-8555-555555555555',
            code: 'CURSO-A',
            name: 'Curso A',
          },
        ],
        periods: [
          {
            id: '66666666-6666-4666-8666-666666666666',
            code: '2026.1',
            name: 'Primeiro período de 2026',
          },
        ],
      },
    });
    expect(accountFindFirst).toHaveBeenCalledWith({
      where: { id: admin.id, role: 'ADMIN', status: 'ACTIVE' },
      select: { id: true },
    });
    expect(courseFindMany).toHaveBeenCalledWith({
      where: { active: true },
      orderBy: { code: 'asc' },
      select: { id: true, code: true, name: true },
    });
    expect(periodFindMany).toHaveBeenCalledWith({
      where: { active: true },
      orderBy: { code: 'asc' },
      select: { id: true, code: true, name: true },
    });
  });
});

const studentInput = {
  name: 'Aluna Fictícia',
  login: 'aluna@piloto.invalid',
  temporaryPassword: 'temporary-password-123',
  courseId: '55555555-5555-4555-8555-555555555555',
  periodId: '66666666-6666-4666-8666-666666666666',
};

function studentAccountDatabase(
  options: { failAudit?: boolean; actorActive?: boolean; referencesActive?: boolean } = {},
) {
  const { failAudit = false, actorActive = true, referencesActive = true } = options;
  const records = new Map<string, { requestHash: string; responseBody: unknown }>();
  let accountCreates = 0;
  let auditCreates = 0;
  let transactionTail = Promise.resolve();
  const database = {
    idempotencyRecord: {
      findUnique: (args: { where: { actorAccountId_scope_key: { key: string } } }) =>
        Promise.resolve(records.get(args.where.actorAccountId_scope_key.key) ?? null),
    },
    $transaction: async (callback: (transaction: unknown) => Promise<unknown>) => {
      let release: (() => void) | undefined;
      const previous = transactionTail;
      transactionTail = new Promise<void>((resolve) => {
        release = resolve;
      });
      await previous;
      const accountSnapshot = accountCreates;
      const auditSnapshot = auditCreates;
      const recordsSnapshot = new Map(records);
      const transaction = {
        account: {
          findFirst: () => Promise.resolve(actorActive ? { id: admin.id } : null),
          create: () => {
            accountCreates += 1;
            return Promise.resolve({
              id: '11111111-1111-4111-8111-111111111111',
              name: studentInput.name,
              role: 'STUDENT',
              mustChangePassword: true,
            });
          },
        },
        course: {
          findFirst: () => Promise.resolve(referencesActive ? { id: studentInput.courseId } : null),
        },
        academicPeriod: {
          findFirst: () => Promise.resolve(referencesActive ? { id: studentInput.periodId } : null),
        },
        academicTerm: {
          findFirst: () =>
            Promise.resolve(
              referencesActive ? { id: '99999999-9999-4999-8999-999999999999' } : null,
            ),
        },
        student: {
          create: () => Promise.resolve({ id: '77777777-7777-4777-8777-777777777777' }),
        },
        studentEnrollment: {
          create: () => Promise.resolve({ id: '88888888-8888-4888-8888-888888888888' }),
        },
        auditEvent: {
          create: () => {
            if (failAudit) return Promise.reject(new Error('AUDIT_FAILURE'));
            auditCreates += 1;
            return Promise.resolve({});
          },
        },
        idempotencyRecord: {
          create: (args: { data: { key: string; requestHash: string; responseBody: unknown } }) => {
            if (records.has(args.data.key)) {
              return Promise.reject(
                Object.assign(new Error('UNIQUE_CONSTRAINT'), { code: 'P2002' }),
              );
            }
            records.set(args.data.key, {
              requestHash: args.data.requestHash,
              responseBody: args.data.responseBody,
            });
            return Promise.resolve({});
          },
        },
      };
      try {
        return await callback(transaction);
      } catch (error) {
        accountCreates = accountSnapshot;
        auditCreates = auditSnapshot;
        records.clear();
        for (const [key, value] of recordsSnapshot) records.set(key, value);
        throw error;
      } finally {
        release?.();
      }
    },
  };
  return {
    database: database as unknown as DatabaseClient,
    accountCreates: () => accountCreates,
    auditCreates: () => auditCreates,
    records,
  };
}

describe('PrismaAccessService — idempotência e auditoria', () => {
  it('repete a mesma resposta e conflita quando a mesma chave recebe outro payload', async () => {
    const state = studentAccountDatabase();
    const service = new PrismaAccessService(state.database, 'hmac-key-with-at-least-32-characters');
    const key = '99999999-9999-4999-8999-999999999999';

    const first = await service.createStudentAccount(
      admin,
      key,
      studentInput,
      '22222222-2222-4222-8222-222222222222',
    );
    const repeated = await service.createStudentAccount(
      admin,
      key,
      studentInput,
      '33333333-3333-4333-8333-333333333333',
    );
    const conflicting = await service.createStudentAccount(
      admin,
      key,
      { ...studentInput, name: 'Outro Nome' },
      '33333333-3333-4333-8333-333333333333',
    );

    expect(first).toEqual(repeated);
    expect(conflicting.status).toBe('conflict');
    expect(state.accountCreates()).toBe(1);
    expect(state.auditCreates()).toBe(1);
  });

  it('resolve repetição concorrente sem duplicar conta ou auditoria', async () => {
    const state = studentAccountDatabase();
    const service = new PrismaAccessService(state.database, 'hmac-key-with-at-least-32-characters');
    const key = '99999999-9999-4999-8999-999999999999';

    const results = await Promise.all([
      service.createStudentAccount(
        admin,
        key,
        studentInput,
        '22222222-2222-4222-8222-222222222222',
      ),
      service.createStudentAccount(
        admin,
        key,
        studentInput,
        '33333333-3333-4333-8333-333333333333',
      ),
    ]);

    expect(results[0]).toEqual(results[1]);
    expect(state.accountCreates()).toBe(1);
    expect(state.auditCreates()).toBe(1);
  });

  it('não deixa criação parcial quando a auditoria falha', async () => {
    const state = studentAccountDatabase({ failAudit: true });
    const service = new PrismaAccessService(state.database, 'hmac-key-with-at-least-32-characters');

    await expect(
      service.createStudentAccount(
        admin,
        '99999999-9999-4999-8999-999999999999',
        studentInput,
        '22222222-2222-4222-8222-222222222222',
      ),
    ).rejects.toThrow('AUDIT_FAILURE');
    expect(state.accountCreates()).toBe(0);
    expect(state.auditCreates()).toBe(0);
    expect(state.records.size).toBe(0);
  });

  it('revalida administrador e referências ativas dentro da transação', async () => {
    const inactiveActor = studentAccountDatabase({ actorActive: false });
    const inactiveReference = studentAccountDatabase({ referencesActive: false });
    const actorService = new PrismaAccessService(
      inactiveActor.database,
      'hmac-key-with-at-least-32-characters',
    );
    const referenceService = new PrismaAccessService(
      inactiveReference.database,
      'hmac-key-with-at-least-32-characters',
    );

    await expect(
      actorService.createStudentAccount(
        admin,
        '99999999-9999-4999-8999-999999999999',
        studentInput,
        '22222222-2222-4222-8222-222222222222',
      ),
    ).resolves.toEqual({ status: 'forbidden' });
    await expect(
      referenceService.createStudentAccount(
        admin,
        '99999999-9999-4999-8999-999999999999',
        studentInput,
        '22222222-2222-4222-8222-222222222222',
      ),
    ).resolves.toEqual({ status: 'not-found' });
    expect(inactiveActor.accountCreates()).toBe(0);
    expect(inactiveReference.accountCreates()).toBe(0);
  });
});
