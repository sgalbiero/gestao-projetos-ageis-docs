import { describe, expect, it } from 'vitest';

import type { DatabaseClient } from '../../src/infrastructure/database/client.js';
import { recoverAdminPassword } from '../../src/modules/access/admin-password-recovery.js';

describe('recuperação local de senha administrativa', () => {
  it('altera uma única conta ativa e revoga sessões/tokens com auditoria atômica', async () => {
    const now = new Date('2026-11-26T22:00:00.000Z');
    const calls: string[] = [];
    const transaction = {
      account: {
        findFirst: () =>
          Promise.resolve({ id: '11111111-1111-4111-8111-111111111111', version: 3 }),
        updateMany: () => {
          calls.push('account');
          return Promise.resolve({ count: 1 });
        },
      },
      session: {
        updateMany: () => {
          calls.push('sessions');
          return Promise.resolve({ count: 2 });
        },
      },
      passwordResetToken: {
        updateMany: () => {
          calls.push('tokens');
          return Promise.resolve({ count: 1 });
        },
      },
      auditEvent: {
        create: () => {
          calls.push('audit');
          return Promise.resolve({});
        },
      },
    };
    const database = {
      $transaction: (callback: (value: typeof transaction) => Promise<unknown>) =>
        callback(transaction),
    } as unknown as DatabaseClient;

    await expect(
      recoverAdminPassword(database, {
        loginNormalized: 'vsgalbiero',
        passwordHash: 'argon2id-test-hash',
        correlationId: '22222222-2222-4222-8222-222222222222',
        now,
      }),
    ).resolves.toBe('ok');
    expect(calls).toEqual(['account', 'sessions', 'tokens', 'audit']);
  });
});
