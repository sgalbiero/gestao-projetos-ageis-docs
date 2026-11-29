import {
  adminCatalogOptionsResponseSchema,
  createStudentAccountResponseSchema,
  type AdminCatalogOptionsResponse,
  type CreateStudentAccountRequest,
  type CreateStudentAccountResponse,
} from '@gestao/shared';

import { get, mutate } from './http-client.js';

export interface PasswordResetGrant {
  token: string;
  expiresAt: string;
}

function parsePasswordResetGrant(value: unknown): PasswordResetGrant {
  if (!value || typeof value !== 'object') {
    throw new Error('Invalid password reset response');
  }
  const record = value as Record<string, unknown>;
  const token = record.token;
  const expiresAt = record.expiresAt;
  if (
    typeof token !== 'string' ||
    token.length < 32 ||
    typeof expiresAt !== 'string' ||
    Number.isNaN(Date.parse(expiresAt))
  ) {
    throw new Error('Invalid password reset response');
  }
  return { token, expiresAt };
}

export async function loadAdminCatalogOptions(): Promise<AdminCatalogOptionsResponse> {
  return adminCatalogOptionsResponseSchema.parse(await get('/api/v1/admin/catalog-options'));
}

export async function createStudentAccount(
  input: CreateStudentAccountRequest,
  idempotencyKey: string,
): Promise<CreateStudentAccountResponse> {
  return createStudentAccountResponseSchema.parse(
    await mutate('/api/v1/admin/student-accounts', 'POST', input, {
      'Idempotency-Key': idempotencyKey,
    }),
  );
}

export async function createPasswordReset(accountId: string): Promise<PasswordResetGrant> {
  return parsePasswordResetGrant(
    await mutate(`/api/v1/admin/accounts/${encodeURIComponent(accountId)}/password-resets`, 'POST'),
  );
}

export async function disableAccount(accountId: string, expectedVersion: number): Promise<void> {
  await mutate(`/api/v1/admin/accounts/${encodeURIComponent(accountId)}/disable`, 'POST', {
    expectedVersion,
  });
}
