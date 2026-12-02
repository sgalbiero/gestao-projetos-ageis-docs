import { AccountStatus, Role } from '../../generated/prisma/enums.js';
import type { DatabaseClient } from '../../infrastructure/database/client.js';

export type AdminPasswordRecoveryResult = 'ok' | 'not-found' | 'conflict';

interface AdminPasswordRecoveryInput {
  loginNormalized: string;
  passwordHash: string;
  correlationId: string;
  now?: Date;
}

export function recoverAdminPassword(
  database: DatabaseClient,
  input: AdminPasswordRecoveryInput,
): Promise<AdminPasswordRecoveryResult> {
  const now = input.now ?? new Date();
  return database.$transaction(async (transaction) => {
    const account = await transaction.account.findFirst({
      where: {
        loginNormalized: input.loginNormalized,
        roles: { has: Role.ADMIN },
        status: AccountStatus.ACTIVE,
      },
    });
    if (!account) return 'not-found';

    const updated = await transaction.account.updateMany({
      where: {
        id: account.id,
        version: account.version,
        roles: { has: Role.ADMIN },
        status: AccountStatus.ACTIVE,
      },
      data: {
        passwordHash: input.passwordHash,
        mustChangePassword: true,
        version: { increment: 1 },
      },
    });
    if (updated.count !== 1) return 'conflict';

    await transaction.session.updateMany({
      where: { accountId: account.id, revokedAt: null },
      data: { revokedAt: now },
    });
    await transaction.passwordResetToken.updateMany({
      where: { accountId: account.id, usedAt: null },
      data: { usedAt: now },
    });
    await transaction.auditEvent.create({
      data: {
        action: 'admin.password-recovered.local',
        resourceType: 'account',
        resourceId: account.id,
        result: 'success',
        correlationId: input.correlationId,
      },
    });
    return 'ok';
  });
}
