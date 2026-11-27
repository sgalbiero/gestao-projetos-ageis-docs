import {
  adminCatalogOptionsResponseSchema,
  apiErrorResponseSchema,
  csrfResponseSchema,
  sessionResponseSchema,
  type CreateStudentAccountRequest,
  type AdminCatalogOptionsResponse,
  type Identity,
} from '@gestao/shared';

let csrfToken: string | undefined;

export function resetApiClientState() {
  csrfToken = undefined;
}

export class ApiError extends Error {
  constructor(
    readonly code: string,
    message: string,
  ) {
    super(message);
  }
}

async function responseBody(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) return undefined;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return undefined;
  }
}

async function parseResponse(response: Response): Promise<unknown> {
  const body = await responseBody(response);
  if (response.ok) return body;
  const parsed = apiErrorResponseSchema.safeParse(body);
  throw new ApiError(
    parsed.success ? parsed.data.error.code : 'INTERNAL_ERROR',
    parsed.success ? parsed.data.error.message : 'Não foi possível processar a solicitação.',
  );
}

export async function ensureCsrf() {
  if (csrfToken) return csrfToken;
  const response = await fetch('/api/v1/csrf', { credentials: 'include' });
  const parsed = csrfResponseSchema.parse(await parseResponse(response));
  csrfToken = parsed.csrfToken;
  return csrfToken;
}

async function mutation(
  path: string,
  method: 'POST' | 'DELETE',
  body?: unknown,
  headers: Record<string, string> = {},
): Promise<unknown> {
  const token = await ensureCsrf();
  const request: RequestInit = {
    method,
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': token, ...headers },
  };
  if (body !== undefined) request.body = JSON.stringify(body);
  return parseResponse(await fetch(path, request));
}

export async function login(loginValue: string, password: string) {
  const parsed = sessionResponseSchema.parse(
    await mutation('/api/v1/session', 'POST', { login: loginValue, password }),
  );
  csrfToken = parsed.csrfToken;
  return parsed.identity;
}

export async function changePassword(currentPassword: string, newPassword: string) {
  const parsed = sessionResponseSchema.parse(
    await mutation('/api/v1/session/password', 'POST', { currentPassword, newPassword }),
  );
  csrfToken = parsed.csrfToken;
  return parsed.identity;
}

export async function logout() {
  await mutation('/api/v1/session', 'DELETE');
  resetApiClientState();
}

export async function loadSubjects(): Promise<{ id: string; code: string; name: string }[]> {
  const response = await fetch('/api/v1/students/me/subjects', { credentials: 'include' });
  return (await parseResponse(response)) as { id: string; code: string; name: string }[];
}

export async function loadAdminCatalogOptions(): Promise<AdminCatalogOptionsResponse> {
  const response = await fetch('/api/v1/admin/catalog-options', { credentials: 'include' });
  return adminCatalogOptionsResponseSchema.parse(await parseResponse(response));
}

export async function createStudentAccount(
  input: CreateStudentAccountRequest,
  idempotencyKey: string,
): Promise<unknown> {
  return mutation('/api/v1/admin/student-accounts', 'POST', input, {
    'Idempotency-Key': idempotencyKey,
  });
}

export type { AdminCatalogOptionsResponse, Identity };
