import { apiErrorResponseSchema, csrfResponseSchema } from '@gestao/shared';

let csrfToken: string | undefined;

export function resetHttpClientState() {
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

export async function get(path: string): Promise<unknown> {
  return parseResponse(await fetch(path, { credentials: 'include' }));
}

async function ensureCsrf() {
  if (csrfToken) return csrfToken;
  const body = await get('/api/v1/csrf');
  const parsed = csrfResponseSchema.parse(body);
  csrfToken = parsed.csrfToken;
  return csrfToken;
}

export async function mutate(
  path: string,
  method: 'POST' | 'PUT' | 'PATCH' | 'DELETE',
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

export function replaceCsrfToken(token: string) {
  csrfToken = token;
}
