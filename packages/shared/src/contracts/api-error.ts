import { z } from 'zod';

export const apiErrorCodeSchema = z.enum([
  'AUTH_REQUIRED',
  'AUTH_INVALID_CREDENTIALS',
  'AUTH_SESSION_EXPIRED',
  'FORBIDDEN',
  'MUST_CHANGE_PASSWORD',
  'CSRF_INVALID',
  'ORIGIN_NOT_ALLOWED',
  'RESOURCE_NOT_FOUND',
  'DUPLICATE_RESOURCE',
  'VERSION_CONFLICT',
  'IDEMPOTENCY_CONFLICT',
  'VALIDATION_FAILED',
  'RESET_TOKEN_INVALID',
  'RATE_LIMITED',
  'INTERNAL_ERROR',
]);

export const apiErrorResponseSchema = z
  .object({
    error: z
      .object({
        code: apiErrorCodeSchema,
        message: z.string(),
        fields: z.array(z.object({ path: z.string(), code: z.string() }).strict()).optional(),
        correlationId: z.uuid(),
      })
      .strict(),
  })
  .strict();

export type ApiErrorCode = z.infer<typeof apiErrorCodeSchema>;
export type ApiErrorResponse = z.infer<typeof apiErrorResponseSchema>;
