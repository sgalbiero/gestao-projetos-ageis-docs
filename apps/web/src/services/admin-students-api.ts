import {
  adminCatalogOptionsResponseSchema,
  createStudentAccountResponseSchema,
  type AdminCatalogOptionsResponse,
  type CreateStudentAccountRequest,
  type CreateStudentAccountResponse,
} from '@gestao/shared';

import { get, mutate } from './http-client.js';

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
