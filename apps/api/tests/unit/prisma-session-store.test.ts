import session, { type SessionData } from 'express-session';
import { describe, expect, it, vi } from 'vitest';

import type { DatabaseClient } from '../../src/infrastructure/database/client.js';
import { PrismaSessionStore } from '../../src/infrastructure/session/prisma-session-store.js';

interface StoredSession {
  sid: string;
  accountId: string | null;
  data: unknown;
  createdAt: Date;
  lastActivityAt: Date;
  idleExpiresAt: Date;
  absoluteExpiresAt: Date;
  revokedAt: Date | null;
}

function fakeDatabase() {
  const rows = new Map<string, StoredSession>();
  const database = {
    session: {
      findUnique: ({ where }: { where: { sid: string } }) =>
        Promise.resolve(rows.get(where.sid) ?? null),
      deleteMany: ({ where }: { where: { sid: string } }) => {
        const deleted = rows.delete(where.sid);
        return Promise.resolve({ count: deleted ? 1 : 0 });
      },
      upsert: (args: {
        where: { sid: string };
        create: Omit<StoredSession, 'revokedAt'>;
        update: Partial<StoredSession>;
      }) => {
        const existing = rows.get(args.where.sid);
        const value: StoredSession = existing
          ? { ...existing, ...args.update }
          : { ...args.create, revokedAt: null };
        rows.set(args.where.sid, value);
        return Promise.resolve(value);
      },
      updateMany: (args: {
        where: {
          sid: string;
          revokedAt?: null;
          absoluteExpiresAt?: { gt: Date };
        };
        data: Partial<StoredSession>;
      }) => {
        const existing = rows.get(args.where.sid);
        const matches =
          existing !== undefined &&
          (args.where.revokedAt === undefined || existing.revokedAt === null) &&
          (args.where.absoluteExpiresAt === undefined ||
            existing.absoluteExpiresAt > args.where.absoluteExpiresAt.gt);
        if (matches) rows.set(args.where.sid, { ...existing, ...args.data });
        return Promise.resolve({ count: matches ? 1 : 0 });
      },
    },
  };
  return { database: database as unknown as DatabaseClient, rows };
}

function value(): SessionData {
  const cookie = new session.Cookie();
  cookie.maxAge = 30 * 60 * 1000;
  return {
    cookie,
    identity: {
      id: '11111111-1111-4111-8111-111111111111',
      name: 'Aluna Fictícia',
      role: 'STUDENT',
      roles: ['STUDENT'],
      mustChangePassword: false,
    },
  };
}

function set(store: PrismaSessionStore, sid: string, data: SessionData) {
  return new Promise<void>((resolve, reject) => {
    store.set(sid, data, (error) => {
      if (error) reject(error instanceof Error ? error : new Error('Session store failed'));
      else resolve();
    });
  });
}

function get(store: PrismaSessionStore, sid: string) {
  return new Promise<SessionData | null | undefined>((resolve, reject) => {
    store.get(sid, (error, data) => {
      if (error) reject(error instanceof Error ? error : new Error('Session store failed'));
      else resolve(data);
    });
  });
}

function touch(store: PrismaSessionStore, sid: string, data: SessionData) {
  return new Promise<void>((resolve, reject) => {
    store.touch(sid, data, (error) => {
      if (error) reject(error instanceof Error ? error : new Error('Session store failed'));
      else resolve();
    });
  });
}

function destroy(store: PrismaSessionStore, sid: string) {
  return new Promise<void>((resolve, reject) => {
    store.destroy(sid, (error) => {
      if (error) reject(error instanceof Error ? error : new Error('Session store failed'));
      else resolve();
    });
  });
}

describe('PrismaSessionStore', () => {
  it('implementa set/get/touch/destroy sem reativar uma sessão revogada', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-11-26T12:00:00.000Z'));
    const { database, rows } = fakeDatabase();
    const store = new PrismaSessionStore(database);
    const data = value();

    await set(store, 'sid-1', data);
    expect((await get(store, 'sid-1'))?.identity).toEqual(data.identity);
    expect(rows.get('sid-1')?.createdAt).toEqual(rows.get('sid-1')?.lastActivityAt);
    const firstIdleExpiry = rows.get('sid-1')?.idleExpiresAt;

    vi.setSystemTime(new Date('2026-11-26T12:05:00.000Z'));
    await touch(store, 'sid-1', data);
    expect(rows.get('sid-1')?.idleExpiresAt.getTime()).toBeGreaterThan(
      firstIdleExpiry?.getTime() ?? 0,
    );

    await destroy(store, 'sid-1');
    await set(store, 'sid-1', data);
    expect(rows.get('sid-1')?.revokedAt).not.toBeNull();
    expect(await get(store, 'sid-1')).toBeNull();
    expect(rows.has('sid-1')).toBe(false);
    vi.useRealTimers();
  });

  it.each(['idle', 'absolute'] as const)('remove sessão expirada por %s', async (kind) => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-11-26T12:00:00.000Z'));
    const { database, rows } = fakeDatabase();
    const store = new PrismaSessionStore(database);
    await set(store, 'expired', value());
    const row = rows.get('expired');
    if (!row) throw new Error('Sessão de teste ausente');
    if (kind === 'idle') row.idleExpiresAt = new Date('2026-11-26T11:59:59.000Z');
    else row.absoluteExpiresAt = new Date('2026-11-26T11:59:59.000Z');

    expect(await get(store, 'expired')).toBeNull();
    expect(rows.has('expired')).toBe(false);
    vi.useRealTimers();
  });
});
