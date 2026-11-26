import type { Prisma } from '../../generated/prisma/client.js';
import session, { type SessionData } from 'express-session';

import type { DatabaseClient } from '../database/client.js';

const IDLE_MILLISECONDS = 30 * 60 * 1000;
const ABSOLUTE_MILLISECONDS = 8 * 60 * 60 * 1000;

function serialize(value: SessionData): Prisma.InputJsonValue {
  return JSON.parse(JSON.stringify(value)) as Prisma.InputJsonValue;
}

export class PrismaSessionStore extends session.Store {
  constructor(private readonly database: DatabaseClient) {
    super();
  }

  override get(sid: string, callback: (error: unknown, session?: SessionData | null) => void) {
    void this.database.session
      .findUnique({ where: { sid } })
      .then(async (stored) => {
        if (!stored) {
          callback(null, null);
          return;
        }
        const now = new Date();
        if (
          stored.revokedAt ||
          stored.idleExpiresAt.getTime() <= now.getTime() ||
          stored.absoluteExpiresAt.getTime() <= now.getTime()
        ) {
          await this.database.session.deleteMany({ where: { sid } });
          callback(null, null);
          return;
        }
        callback(null, stored.data as unknown as SessionData);
      })
      .catch(callback);
  }

  override set(sid: string, value: SessionData, callback?: (error?: unknown) => void) {
    const now = new Date();
    const requestedAbsolute = value.absoluteExpiresAt
      ? new Date(value.absoluteExpiresAt)
      : new Date(now.getTime() + ABSOLUTE_MILLISECONDS);
    const absoluteExpiresAt = Number.isNaN(requestedAbsolute.getTime())
      ? new Date(now.getTime() + ABSOLUTE_MILLISECONDS)
      : requestedAbsolute;
    value.absoluteExpiresAt = absoluteExpiresAt.toISOString();

    void this.database.session
      .upsert({
        where: { sid },
        create: {
          sid,
          accountId: value.identity?.id ?? null,
          data: serialize(value),
          createdAt: now,
          lastActivityAt: now,
          idleExpiresAt: new Date(now.getTime() + IDLE_MILLISECONDS),
          absoluteExpiresAt,
        },
        update: {
          accountId: value.identity?.id ?? null,
          data: serialize(value),
          lastActivityAt: now,
          idleExpiresAt: new Date(now.getTime() + IDLE_MILLISECONDS),
          absoluteExpiresAt,
        },
      })
      .then(() => callback?.())
      .catch((error: unknown) => callback?.(error));
  }

  override touch(sid: string, value: SessionData, callback?: (error?: unknown) => void) {
    const now = new Date();
    void this.database.session
      .updateMany({
        where: { sid, revokedAt: null, absoluteExpiresAt: { gt: now } },
        data: {
          data: serialize(value),
          lastActivityAt: now,
          idleExpiresAt: new Date(now.getTime() + IDLE_MILLISECONDS),
        },
      })
      .then(() => callback?.())
      .catch((error: unknown) => callback?.(error));
  }

  override destroy(sid: string, callback?: (error?: unknown) => void) {
    void this.database.session
      .updateMany({ where: { sid }, data: { revokedAt: new Date() } })
      .then(() => callback?.())
      .catch((error: unknown) => callback?.(error));
  }
}
