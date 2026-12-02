import { sessionResponseSchema, type Identity } from '@gestao/shared';

import { mutate, replaceCsrfToken, resetHttpClientState } from './http-client.js';

export async function login(loginValue: string, password: string): Promise<Identity> {
  const parsed = sessionResponseSchema.parse(
    await mutate('/api/v1/session', 'POST', { login: loginValue, password }),
  );
  replaceCsrfToken(parsed.csrfToken);
  return parsed.identity;
}

export async function changePassword(
  currentPassword: string,
  newPassword: string,
): Promise<Identity> {
  const parsed = sessionResponseSchema.parse(
    await mutate('/api/v1/session/password', 'POST', { currentPassword, newPassword }),
  );
  replaceCsrfToken(parsed.csrfToken);
  return parsed.identity;
}

export async function switchRole(role: Identity['role']): Promise<Identity> {
  const parsed = sessionResponseSchema.parse(
    await mutate('/api/v1/session/role', 'POST', { role }),
  );
  replaceCsrfToken(parsed.csrfToken);
  return parsed.identity;
}

export async function logout() {
  await mutate('/api/v1/session', 'DELETE');
  resetHttpClientState();
}
