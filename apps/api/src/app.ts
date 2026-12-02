import { randomBytes, randomUUID } from 'node:crypto';

import {
  adminCatalogOptionsResponseSchema,
  adminAccountListQuerySchema,
  adminAccountListResponseSchema,
  adminClassGroupListQuerySchema,
  adminClassGroupListResponseSchema,
  adminClassGroupDetailSchema,
  renameAdminClassGroupRequestSchema,
  renameAdminClassGroupResponseSchema,
  apiErrorResponseSchema,
  changePasswordRequestSchema,
  consumePasswordResetRequestSchema,
  createPasswordResetRequestSchema,
  createStudentAccountRequestSchema,
  csrfResponseSchema,
  loginRequestSchema,
  professorClassesResponseSchema,
  disableAccountRequestSchema,
  sessionResponseSchema,
  switchRoleRequestSchema,
  studentSubjectsResponseSchema,
  academicRecordResponseSchema,
  saveGradeRequestSchema,
  saveInterdisciplinaryGradeRequestSchema,
  attendanceBatchRequestSchema,
  type ApiErrorCode,
  type Identity,
  cancelChargeRequestSchema,
  chargeTargetOptionsResponseSchema,
  chargeMutationRequestSchema,
  createTuitionChargeRequestSchema,
  financeChargeListQuerySchema,
  financeChargeListResponseSchema,
  grantScholarshipRequestSchema,
  revokeScholarshipRequestSchema,
  scholarshipSchema,
  scholarshipTargetOptionsResponseSchema,
  studentChargesResponseSchema,
  tuitionChargeSchema,
} from '@gestao/shared';
import express, {
  type ErrorRequestHandler,
  type NextFunction,
  type Request,
  type Response,
} from 'express';
import session from 'express-session';
import { z, type ZodError } from 'zod';

import type { AccessService } from './modules/access/access-service.js';
import type { FinanceService } from './modules/finance/finance-service.js';

export interface AppOptions {
  accessService: AccessService;
  financeService: FinanceService;
  sessionStore: session.Store;
  appOrigin: string;
  sessionSecret: string;
}

function sendError(
  response: Response,
  status: number,
  code: ApiErrorCode,
  correlationId: string,
  message = 'Não foi possível processar a solicitação.',
  validation?: ZodError,
) {
  return response.status(status).json(
    apiErrorResponseSchema.parse({
      error: {
        code,
        message,
        correlationId,
        fields: validation?.issues.map((issue) => ({
          path: issue.path.join('.'),
          code: issue.code,
        })),
      },
    }),
  );
}

function regenerate(request: Request) {
  return new Promise<void>((resolve, reject) => {
    request.session.regenerate((error) => {
      if (error) reject(error instanceof Error ? error : new Error('Session regeneration failed'));
      else resolve();
    });
  });
}

function save(request: Request) {
  return new Promise<void>((resolve, reject) => {
    request.session.save((error) => {
      if (error) reject(error instanceof Error ? error : new Error('Session save failed'));
      else resolve();
    });
  });
}

function destroy(request: Request) {
  return new Promise<void>((resolve, reject) => {
    request.session.destroy((error) => {
      if (error) reject(error instanceof Error ? error : new Error('Session destroy failed'));
      else resolve();
    });
  });
}

export function createApp(options: AppOptions) {
  const app = express();
  const secureCookie = options.appOrigin.startsWith('https://');
  app.disable('x-powered-by');

  app.use((request, response, next) => {
    const correlationId = randomUUID();
    response.locals.correlationId = correlationId;
    response.setHeader('X-Correlation-Id', correlationId);
    const origin = request.get('origin');
    if (origin === options.appOrigin) {
      response.setHeader('Access-Control-Allow-Origin', origin);
      response.setHeader('Access-Control-Allow-Credentials', 'true');
      response.setHeader('Vary', 'Origin');
    }
    if (request.method === 'OPTIONS') {
      if (origin !== options.appOrigin) {
        return sendError(response, 403, 'ORIGIN_NOT_ALLOWED', correlationId);
      }
      response.setHeader(
        'Access-Control-Allow-Headers',
        'Content-Type, X-CSRF-Token, Idempotency-Key',
      );
      response.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
      return response.status(204).end();
    }
    if (origin && origin !== options.appOrigin) {
      return sendError(response, 403, 'ORIGIN_NOT_ALLOWED', correlationId);
    }
    next();
  });

  app.use(express.json({ limit: '32kb' }));
  app.use(
    session({
      name: 'sid',
      secret: options.sessionSecret,
      store: options.sessionStore,
      resave: false,
      saveUninitialized: false,
      rolling: true,
      cookie: {
        httpOnly: true,
        sameSite: 'lax',
        secure: secureCookie,
        maxAge: 30 * 60 * 1000,
        path: '/',
      },
    }),
  );

  app.get('/health', (_request, response) => {
    response.status(200).json({ status: 'ok' });
  });

  app.get('/api/v1/csrf', (request, response) => {
    request.session.csrfToken ??= randomBytes(32).toString('base64url');
    response.status(200).json(csrfResponseSchema.parse({ csrfToken: request.session.csrfToken }));
  });

  const requireOrigin = (request: Request, response: Response, next: NextFunction) => {
    if (request.get('origin') !== options.appOrigin) {
      return sendError(
        response,
        403,
        'ORIGIN_NOT_ALLOWED',
        response.locals.correlationId as string,
      );
    }
    next();
  };

  const requireCsrf = (request: Request, response: Response, next: NextFunction) => {
    const supplied = request.get('x-csrf-token');
    if (!request.session.csrfToken || supplied !== request.session.csrfToken) {
      return sendError(response, 403, 'CSRF_INVALID', response.locals.correlationId as string);
    }
    next();
  };

  const requireIdentity = async (request: Request, response: Response, next: NextFunction) => {
    const sessionIdentity = request.session.identity;
    if (!sessionIdentity) {
      return sendError(response, 401, 'AUTH_REQUIRED', response.locals.correlationId as string);
    }
    const current = await options.accessService.getIdentity(
      sessionIdentity.id,
      sessionIdentity.role,
    );
    if (!current) {
      await destroy(request);
      return sendError(
        response,
        401,
        'AUTH_SESSION_EXPIRED',
        response.locals.correlationId as string,
      );
    }
    request.session.identity = current;
    response.locals.identity = current;
    next();
  };

  const requireRole =
    (role: Identity['role']) => (_request: Request, response: Response, next: NextFunction) => {
      const identity = response.locals.identity as Identity;
      if (identity.role !== role) {
        return sendError(response, 403, 'FORBIDDEN', response.locals.correlationId as string);
      }
      next();
    };
  const requireRoles =
    (roles: Identity['role'][]) => (_request: Request, response: Response, next: NextFunction) => {
      if (!roles.includes((response.locals.identity as Identity).role))
        return sendError(response, 403, 'FORBIDDEN', response.locals.correlationId as string);
      next();
    };

  const requirePasswordChanged = (_request: Request, response: Response, next: NextFunction) => {
    const identity = response.locals.identity as Identity;
    if (identity.mustChangePassword) {
      return sendError(
        response,
        403,
        'MUST_CHANGE_PASSWORD',
        response.locals.correlationId as string,
      );
    }
    next();
  };

  app.post('/api/v1/session', requireOrigin, requireCsrf, async (request, response) => {
    const parsed = loginRequestSchema.safeParse(request.body);
    if (!parsed.success) {
      return sendError(
        response,
        422,
        'VALIDATION_FAILED',
        response.locals.correlationId as string,
        undefined,
        parsed.error,
      );
    }
    const result = await options.accessService.authenticate(parsed.data);
    if (result.status === 'rate-limited') {
      response.setHeader('Retry-After', String(result.retryAfterSeconds));
      return sendError(response, 429, 'RATE_LIMITED', response.locals.correlationId as string);
    }
    if (result.status === 'invalid') {
      return sendError(
        response,
        401,
        'AUTH_INVALID_CREDENTIALS',
        response.locals.correlationId as string,
        'Login ou senha inválidos.',
      );
    }
    await regenerate(request);
    request.session.identity = result.identity;
    request.session.csrfToken = randomBytes(32).toString('base64url');
    request.session.absoluteExpiresAt = new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString();
    await save(request);
    return response.status(200).json(
      sessionResponseSchema.parse({
        identity: result.identity,
        csrfToken: request.session.csrfToken,
      }),
    );
  });

  app.get('/api/v1/session', requireIdentity, (request, response) => {
    request.session.csrfToken ??= randomBytes(32).toString('base64url');
    response.status(200).json(
      sessionResponseSchema.parse({
        identity: response.locals.identity as Identity,
        csrfToken: request.session.csrfToken,
      }),
    );
  });

  app.post(
    '/api/v1/session/role',
    requireOrigin,
    requireCsrf,
    requireIdentity,
    requirePasswordChanged,
    async (request, response) => {
      const parsed = switchRoleRequestSchema.safeParse(request.body);
      if (!parsed.success) {
        return sendError(
          response,
          422,
          'VALIDATION_FAILED',
          response.locals.correlationId as string,
          undefined,
          parsed.error,
        );
      }
      const current = response.locals.identity as Identity;
      const identity = await options.accessService.getIdentity(current.id, parsed.data.role);
      if (identity?.role !== parsed.data.role) {
        return sendError(response, 403, 'FORBIDDEN', response.locals.correlationId as string);
      }
      request.session.identity = identity;
      await save(request);
      return response
        .status(200)
        .json(sessionResponseSchema.parse({ identity, csrfToken: request.session.csrfToken }));
    },
  );

  app.delete('/api/v1/session', requireOrigin, requireCsrf, async (request, response) => {
    await destroy(request);
    response.clearCookie('sid', {
      httpOnly: true,
      sameSite: 'lax',
      secure: secureCookie,
      path: '/',
    });
    response.status(204).end();
  });

  app.post(
    '/api/v1/session/password',
    requireOrigin,
    requireCsrf,
    requireIdentity,
    async (request, response) => {
      const parsed = changePasswordRequestSchema.safeParse(request.body);
      if (!parsed.success) {
        return sendError(
          response,
          422,
          'VALIDATION_FAILED',
          response.locals.correlationId as string,
          undefined,
          parsed.error,
        );
      }
      const result = await options.accessService.changePassword(
        (response.locals.identity as Identity).id,
        parsed.data,
      );
      if (result.status === 'conflict') {
        return sendError(
          response,
          409,
          'VERSION_CONFLICT',
          response.locals.correlationId as string,
        );
      }
      if (result.status !== 'ok') {
        return sendError(
          response,
          422,
          'VALIDATION_FAILED',
          response.locals.correlationId as string,
        );
      }
      await regenerate(request);
      request.session.identity = result.value;
      request.session.csrfToken = randomBytes(32).toString('base64url');
      request.session.absoluteExpiresAt = new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString();
      await save(request);
      return response.status(200).json(
        sessionResponseSchema.parse({
          identity: result.value,
          csrfToken: request.session.csrfToken,
        }),
      );
    },
  );

  app.post(
    '/api/v1/admin/student-accounts',
    requireOrigin,
    requireCsrf,
    requireIdentity,
    requirePasswordChanged,
    requireRole('ADMIN'),
    async (request, response) => {
      const key = z.uuid().safeParse(request.get('idempotency-key'));
      const body = createStudentAccountRequestSchema.safeParse(request.body);
      if (!key.success || !body.success) {
        return sendError(
          response,
          422,
          'VALIDATION_FAILED',
          response.locals.correlationId as string,
          undefined,
          body.success ? undefined : body.error,
        );
      }
      const result = await options.accessService.createStudentAccount(
        response.locals.identity as Identity,
        key.data,
        body.data,
        response.locals.correlationId as string,
      );
      if (result.status === 'forbidden') {
        return sendError(response, 403, 'FORBIDDEN', response.locals.correlationId as string);
      }
      if (result.status === 'not-found') {
        return sendError(
          response,
          404,
          'RESOURCE_NOT_FOUND',
          response.locals.correlationId as string,
        );
      }
      if (result.status === 'duplicate') {
        return sendError(
          response,
          409,
          'DUPLICATE_RESOURCE',
          response.locals.correlationId as string,
        );
      }
      if (result.status === 'conflict') {
        return sendError(
          response,
          409,
          'IDEMPOTENCY_CONFLICT',
          response.locals.correlationId as string,
        );
      }
      if (result.status !== 'ok') {
        return sendError(
          response,
          422,
          'VALIDATION_FAILED',
          response.locals.correlationId as string,
        );
      }
      return response.status(201).json(result.value);
    },
  );

  app.get(
    '/api/v1/admin/catalog-options',
    requireIdentity,
    requirePasswordChanged,
    requireRole('ADMIN'),
    async (_request, response) => {
      const result = await options.accessService.getAdminCatalogOptions(
        response.locals.identity as Identity,
      );
      if (result.status !== 'ok') {
        return sendError(response, 403, 'FORBIDDEN', response.locals.correlationId as string);
      }
      return response.status(200).json(adminCatalogOptionsResponseSchema.parse(result.value));
    },
  );

  app.patch(
    '/api/v1/admin/class-groups/:classGroupId',
    requireOrigin,
    requireCsrf,
    requireIdentity,
    requirePasswordChanged,
    requireRole('ADMIN'),
    async (request, response) => {
      const classGroupId = z.uuid().safeParse(request.params.classGroupId);
      const body = renameAdminClassGroupRequestSchema.safeParse(request.body);
      if (!classGroupId.success || !body.success) {
        return sendError(
          response,
          422,
          'VALIDATION_FAILED',
          response.locals.correlationId as string,
          undefined,
          body.success ? classGroupId.error : body.error,
        );
      }
      const result = await options.accessService.renameAdminClassGroup(
        response.locals.identity as Identity,
        classGroupId.data,
        body.data,
        response.locals.correlationId as string,
      );
      if (result.status === 'forbidden') {
        return sendError(response, 403, 'FORBIDDEN', response.locals.correlationId as string);
      }
      if (result.status === 'not-found') {
        return sendError(
          response,
          404,
          'RESOURCE_NOT_FOUND',
          response.locals.correlationId as string,
        );
      }
      if (result.status === 'conflict') {
        return sendError(
          response,
          409,
          'VERSION_CONFLICT',
          response.locals.correlationId as string,
        );
      }
      if (result.status !== 'ok') {
        return sendError(response, 500, 'INTERNAL_ERROR', response.locals.correlationId as string);
      }
      return response.status(200).json(renameAdminClassGroupResponseSchema.parse(result.value));
    },
  );

  app.get(
    '/api/v1/admin/accounts',
    requireIdentity,
    requirePasswordChanged,
    requireRole('ADMIN'),
    async (request, response) => {
      const query = adminAccountListQuerySchema.safeParse(request.query);
      if (!query.success) {
        return sendError(
          response,
          422,
          'VALIDATION_FAILED',
          response.locals.correlationId as string,
          undefined,
          query.error,
        );
      }
      const result = await options.accessService.listAdminAccounts(
        response.locals.identity as Identity,
        query.data,
      );
      if (result.status !== 'ok') {
        return sendError(response, 403, 'FORBIDDEN', response.locals.correlationId as string);
      }
      return response.status(200).json(adminAccountListResponseSchema.parse(result.value));
    },
  );

  app.get(
    '/api/v1/admin/class-groups',
    requireIdentity,
    requirePasswordChanged,
    requireRole('ADMIN'),
    async (request, response) => {
      const query = adminClassGroupListQuerySchema.safeParse(request.query);
      if (!query.success) {
        return sendError(
          response,
          422,
          'VALIDATION_FAILED',
          response.locals.correlationId as string,
          undefined,
          query.error,
        );
      }
      const result = await options.accessService.listAdminClassGroups(
        response.locals.identity as Identity,
        query.data,
      );
      if (result.status !== 'ok') {
        return sendError(response, 403, 'FORBIDDEN', response.locals.correlationId as string);
      }
      return response.status(200).json(adminClassGroupListResponseSchema.parse(result.value));
    },
  );

  app.get(
    '/api/v1/admin/class-groups/:classGroupId',
    requireIdentity,
    requirePasswordChanged,
    requireRole('ADMIN'),
    async (request, response) => {
      const classGroupId = z.uuid().safeParse(request.params.classGroupId);
      if (!classGroupId.success) {
        return sendError(
          response,
          422,
          'VALIDATION_FAILED',
          response.locals.correlationId as string,
          undefined,
          classGroupId.error,
        );
      }
      const result = await options.accessService.getAdminClassGroup(
        response.locals.identity as Identity,
        classGroupId.data,
      );
      if (result.status === 'forbidden') {
        return sendError(response, 403, 'FORBIDDEN', response.locals.correlationId as string);
      }
      if (result.status === 'not-found') {
        return sendError(
          response,
          404,
          'RESOURCE_NOT_FOUND',
          response.locals.correlationId as string,
        );
      }
      if (result.status !== 'ok') {
        return sendError(response, 500, 'INTERNAL_ERROR', response.locals.correlationId as string);
      }
      return response.status(200).json(adminClassGroupDetailSchema.parse(result.value));
    },
  );

  app.post(
    '/api/v1/admin/accounts/:accountId/disable',
    requireOrigin,
    requireCsrf,
    requireIdentity,
    requirePasswordChanged,
    requireRole('ADMIN'),
    async (request, response) => {
      const accountId = z.uuid().safeParse(request.params.accountId);
      const body = disableAccountRequestSchema.safeParse(request.body);
      if (!accountId.success || !body.success) {
        return sendError(
          response,
          422,
          'VALIDATION_FAILED',
          response.locals.correlationId as string,
        );
      }
      const result = await options.accessService.disableAccount(
        response.locals.identity as Identity,
        accountId.data,
        body.data,
        response.locals.correlationId as string,
      );
      if (result.status === 'forbidden') {
        return sendError(response, 403, 'FORBIDDEN', response.locals.correlationId as string);
      }
      if (result.status === 'not-found') {
        return sendError(
          response,
          404,
          'RESOURCE_NOT_FOUND',
          response.locals.correlationId as string,
        );
      }
      if (result.status !== 'ok') {
        return sendError(
          response,
          409,
          'VERSION_CONFLICT',
          response.locals.correlationId as string,
        );
      }
      return response.status(204).end();
    },
  );

  app.post(
    '/api/v1/admin/accounts/:accountId/password-resets',
    requireOrigin,
    requireCsrf,
    requireIdentity,
    requirePasswordChanged,
    requireRole('ADMIN'),
    async (request, response) => {
      const accountId = z.uuid().safeParse(request.params.accountId);
      const body = createPasswordResetRequestSchema.safeParse(request.body ?? {});
      if (!accountId.success || !body.success) {
        return sendError(
          response,
          422,
          'VALIDATION_FAILED',
          response.locals.correlationId as string,
        );
      }
      const result = await options.accessService.createPasswordReset(
        response.locals.identity as Identity,
        accountId.data,
        response.locals.correlationId as string,
      );
      if (result.status === 'forbidden') {
        return sendError(response, 403, 'FORBIDDEN', response.locals.correlationId as string);
      }
      if (result.status !== 'ok') {
        return sendError(
          response,
          404,
          'RESOURCE_NOT_FOUND',
          response.locals.correlationId as string,
        );
      }
      return response.status(201).json(result.value);
    },
  );

  app.post(
    '/api/v1/password-resets/consume',
    requireOrigin,
    requireCsrf,
    async (request, response) => {
      const body = consumePasswordResetRequestSchema.safeParse(request.body);
      if (!body.success) {
        return sendError(
          response,
          422,
          'VALIDATION_FAILED',
          response.locals.correlationId as string,
        );
      }
      const result = await options.accessService.consumePasswordReset(
        body.data,
        response.locals.correlationId as string,
      );
      if (result.status !== 'ok') {
        return sendError(
          response,
          422,
          'RESET_TOKEN_INVALID',
          response.locals.correlationId as string,
        );
      }
      return response.status(204).end();
    },
  );

  app.get(
    '/api/v1/students/me',
    requireIdentity,
    requirePasswordChanged,
    requireRole('STUDENT'),
    async (_request, response) => {
      const result = await options.accessService.getStudentSelf(
        (response.locals.identity as Identity).id,
      );
      if (result.status !== 'ok') {
        return sendError(
          response,
          404,
          'RESOURCE_NOT_FOUND',
          response.locals.correlationId as string,
        );
      }
      return response.status(200).json(result.value);
    },
  );

  app.get(
    '/api/v1/professors/me/classes',
    requireIdentity,
    requirePasswordChanged,
    requireRoles(['PROFESSOR', 'COORDINATOR']),
    async (_request, response) => {
      const result = await options.accessService.getProfessorClasses(
        (response.locals.identity as Identity).id,
        (response.locals.identity as Identity).role as 'PROFESSOR' | 'COORDINATOR',
      );
      if (result.status !== 'ok') {
        return sendError(
          response,
          404,
          'RESOURCE_NOT_FOUND',
          response.locals.correlationId as string,
        );
      }
      return response.status(200).json(professorClassesResponseSchema.parse(result.value));
    },
  );

  app.get(
    '/api/v1/students/me/subjects',
    requireIdentity,
    requirePasswordChanged,
    requireRole('STUDENT'),
    async (_request, response) => {
      const result = await options.accessService.getStudentSubjects(
        (response.locals.identity as Identity).id,
      );
      if (result.status !== 'ok') {
        return sendError(
          response,
          404,
          'RESOURCE_NOT_FOUND',
          response.locals.correlationId as string,
        );
      }
      return response.status(200).json(studentSubjectsResponseSchema.parse(result.value));
    },
  );

  app.get(
    '/api/v1/students/me/subject-offerings/:offeringId/academic-record',
    requireIdentity,
    requirePasswordChanged,
    requireRole('STUDENT'),
    async (request, response) => {
      const result = await options.accessService.getStudentAcademicRecord(
        (response.locals.identity as Identity).id,
        String(request.params.offeringId ?? ''),
      );
      if (result.status !== 'ok')
        return sendError(
          response,
          404,
          'RESOURCE_NOT_FOUND',
          response.locals.correlationId as string,
        );
      return response.status(200).json(academicRecordResponseSchema.parse(result.value));
    },
  );

  app.put(
    '/api/v1/academic/subject-offerings/:offeringId/grades',
    requireOrigin,
    requireCsrf,
    requireIdentity,
    requirePasswordChanged,
    requireRole('PROFESSOR'),
    async (request, response) => {
      const parsed = saveGradeRequestSchema.safeParse(request.body);
      if (!parsed.success)
        return sendError(
          response,
          422,
          'VALIDATION_FAILED',
          response.locals.correlationId as string,
          'Dados inválidos.',
          parsed.error,
        );
      const result = await options.accessService.saveGrade(
        response.locals.identity as Identity,
        String(request.params.offeringId ?? ''),
        parsed.data,
        response.locals.correlationId as string,
      );
      if (result.status === 'conflict')
        return sendError(
          response,
          409,
          'VERSION_CONFLICT',
          response.locals.correlationId as string,
        );
      if (result.status !== 'ok')
        return sendError(
          response,
          result.status === 'invalid' ? 422 : 404,
          result.status === 'invalid' ? 'VALIDATION_FAILED' : 'RESOURCE_NOT_FOUND',
          response.locals.correlationId as string,
        );
      return response.status(204).end();
    },
  );

  app.put(
    '/api/v1/academic/class-groups/:classGroupId/interdisciplinary-grades',
    requireOrigin,
    requireCsrf,
    requireIdentity,
    requirePasswordChanged,
    requireRole('COORDINATOR'),
    async (request, response) => {
      const parsed = saveInterdisciplinaryGradeRequestSchema.safeParse(request.body);
      if (!parsed.success)
        return sendError(
          response,
          422,
          'VALIDATION_FAILED',
          response.locals.correlationId as string,
          'Dados inválidos.',
          parsed.error,
        );
      const result = await options.accessService.saveInterdisciplinaryGrade(
        response.locals.identity as Identity,
        String(request.params.classGroupId ?? ''),
        parsed.data,
        response.locals.correlationId as string,
      );
      if (result.status === 'conflict')
        return sendError(
          response,
          409,
          'VERSION_CONFLICT',
          response.locals.correlationId as string,
        );
      if (result.status !== 'ok')
        return sendError(
          response,
          result.status === 'invalid' ? 422 : 404,
          result.status === 'invalid' ? 'VALIDATION_FAILED' : 'RESOURCE_NOT_FOUND',
          response.locals.correlationId as string,
        );
      return response.status(204).end();
    },
  );

  app.post(
    '/api/v1/academic/subject-offerings/:offeringId/attendance-batches',
    requireOrigin,
    requireCsrf,
    requireIdentity,
    requirePasswordChanged,
    requireRole('PROFESSOR'),
    async (request, response) => {
      const parsed = attendanceBatchRequestSchema.safeParse(request.body);
      if (!parsed.success)
        return sendError(
          response,
          422,
          'VALIDATION_FAILED',
          response.locals.correlationId as string,
          'Dados inválidos.',
          parsed.error,
        );
      const result = await options.accessService.saveAttendanceBatch(
        response.locals.identity as Identity,
        String(request.params.offeringId ?? ''),
        parsed.data,
        response.locals.correlationId as string,
      );
      if (result.status === 'conflict')
        return sendError(
          response,
          409,
          'VERSION_CONFLICT',
          response.locals.correlationId as string,
        );
      if (result.status !== 'ok')
        return sendError(
          response,
          result.status === 'invalid' ? 422 : 404,
          result.status === 'invalid' ? 'VALIDATION_FAILED' : 'RESOURCE_NOT_FOUND',
          response.locals.correlationId as string,
        );
      return response.status(204).end();
    },
  );

  app.get(
    '/api/v1/admin/scholarship-targets',
    requireIdentity,
    requirePasswordChanged,
    requireRole('ADMIN'),
    async (_request, response) => {
      const result = await options.financeService.getScholarshipTargets(
        response.locals.identity as Identity,
      );
      if (result.status !== 'ok')
        return sendError(response, 403, 'FORBIDDEN', response.locals.correlationId as string);
      return response.status(200).json(scholarshipTargetOptionsResponseSchema.parse(result.value));
    },
  );

  app.post(
    '/api/v1/admin/scholarships',
    requireOrigin,
    requireCsrf,
    requireIdentity,
    requirePasswordChanged,
    requireRole('ADMIN'),
    async (request, response) => {
      const key = z.uuid().safeParse(request.get('idempotency-key'));
      const body = grantScholarshipRequestSchema.safeParse(request.body);
      if (!key.success || !body.success)
        return sendError(
          response,
          422,
          'VALIDATION_FAILED',
          response.locals.correlationId as string,
          'Dados inválidos.',
          body.success ? undefined : body.error,
        );
      const result = await options.financeService.grantScholarship(
        response.locals.identity as Identity,
        key.data,
        body.data,
        response.locals.correlationId as string,
      );
      if (result.status !== 'ok')
        return sendError(
          response,
          result.status === 'conflict' ? 409 : result.status === 'invalid' ? 422 : 404,
          result.status === 'conflict'
            ? 'VERSION_CONFLICT'
            : result.status === 'invalid'
              ? 'VALIDATION_FAILED'
              : 'RESOURCE_NOT_FOUND',
          response.locals.correlationId as string,
        );
      return response.status(201).json(scholarshipSchema.parse(result.value));
    },
  );

  app.post(
    '/api/v1/admin/scholarships/:scholarshipId/revoke',
    requireOrigin,
    requireCsrf,
    requireIdentity,
    requirePasswordChanged,
    requireRole('ADMIN'),
    async (request, response) => {
      const scholarshipId = z.uuid().safeParse(request.params.scholarshipId);
      const body = revokeScholarshipRequestSchema.safeParse(request.body);
      if (!scholarshipId.success || !body.success)
        return sendError(
          response,
          422,
          'VALIDATION_FAILED',
          response.locals.correlationId as string,
        );
      const result = await options.financeService.revokeScholarship(
        response.locals.identity as Identity,
        scholarshipId.data,
        body.data,
        response.locals.correlationId as string,
      );
      if (result.status !== 'ok')
        return sendError(
          response,
          result.status === 'conflict' ? 409 : 404,
          result.status === 'conflict' ? 'VERSION_CONFLICT' : 'RESOURCE_NOT_FOUND',
          response.locals.correlationId as string,
        );
      return response.status(200).json(scholarshipSchema.parse(result.value));
    },
  );

  app.get(
    '/api/v1/finance/charges',
    requireIdentity,
    requirePasswordChanged,
    requireRole('FINANCE'),
    async (request, response) => {
      const query = financeChargeListQuerySchema.safeParse(request.query);
      if (!query.success)
        return sendError(
          response,
          422,
          'VALIDATION_FAILED',
          response.locals.correlationId as string,
          'Dados inválidos.',
          query.error,
        );
      const result = await options.financeService.listCharges(
        response.locals.identity as Identity,
        query.data,
      );
      if (result.status !== 'ok')
        return sendError(response, 403, 'FORBIDDEN', response.locals.correlationId as string);
      return response.status(200).json(financeChargeListResponseSchema.parse(result.value));
    },
  );

  app.get(
    '/api/v1/finance/charge-targets',
    requireIdentity,
    requirePasswordChanged,
    requireRole('FINANCE'),
    async (_request, response) => {
      const result = await options.financeService.getChargeTargets(
        response.locals.identity as Identity,
      );
      if (result.status !== 'ok')
        return sendError(response, 403, 'FORBIDDEN', response.locals.correlationId as string);
      return response.status(200).json(chargeTargetOptionsResponseSchema.parse(result.value));
    },
  );

  app.post(
    '/api/v1/finance/charges',
    requireOrigin,
    requireCsrf,
    requireIdentity,
    requirePasswordChanged,
    requireRole('FINANCE'),
    async (request, response) => {
      const key = z.uuid().safeParse(request.get('idempotency-key'));
      const body = createTuitionChargeRequestSchema.safeParse(request.body);
      if (!key.success || !body.success)
        return sendError(
          response,
          422,
          'VALIDATION_FAILED',
          response.locals.correlationId as string,
          'Dados inválidos.',
          body.success ? undefined : body.error,
        );
      const result = await options.financeService.createCharge(
        response.locals.identity as Identity,
        key.data,
        body.data,
        response.locals.correlationId as string,
      );
      if (result.status !== 'ok')
        return sendError(
          response,
          result.status === 'duplicate' || result.status === 'conflict' ? 409 : 404,
          result.status === 'duplicate'
            ? 'DUPLICATE_RESOURCE'
            : result.status === 'conflict'
              ? 'IDEMPOTENCY_CONFLICT'
              : 'RESOURCE_NOT_FOUND',
          response.locals.correlationId as string,
        );
      return response.status(201).json(tuitionChargeSchema.parse(result.value));
    },
  );

  const chargeActionHandler =
    (operation: 'confirm-payment' | 'cancel') => async (request: Request, response: Response) => {
      const chargeId = z.uuid().safeParse(request.params.chargeId);
      const key = z.uuid().safeParse(request.get('idempotency-key'));
      const schema =
        operation === 'cancel' ? cancelChargeRequestSchema : chargeMutationRequestSchema;
      const body = schema.safeParse(request.body);
      if (!chargeId.success || !key.success || !body.success)
        return sendError(
          response,
          422,
          'VALIDATION_FAILED',
          response.locals.correlationId as string,
        );
      const result =
        operation === 'cancel'
          ? await options.financeService.cancelCharge(
              response.locals.identity as Identity,
              chargeId.data,
              key.data,
              body.data as z.infer<typeof cancelChargeRequestSchema>,
              response.locals.correlationId as string,
            )
          : await options.financeService.confirmPayment(
              response.locals.identity as Identity,
              chargeId.data,
              key.data,
              body.data,
              response.locals.correlationId as string,
            );
      if (result.status !== 'ok')
        return sendError(
          response,
          result.status === 'conflict' ? 409 : 404,
          result.status === 'conflict' ? 'VERSION_CONFLICT' : 'RESOURCE_NOT_FOUND',
          response.locals.correlationId as string,
        );
      return response.status(200).json(tuitionChargeSchema.parse(result.value));
    };

  app.post(
    '/api/v1/finance/charges/:chargeId/confirm-payment',
    requireOrigin,
    requireCsrf,
    requireIdentity,
    requirePasswordChanged,
    requireRole('FINANCE'),
    chargeActionHandler('confirm-payment'),
  );
  app.post(
    '/api/v1/finance/charges/:chargeId/cancel',
    requireOrigin,
    requireCsrf,
    requireIdentity,
    requirePasswordChanged,
    requireRole('FINANCE'),
    chargeActionHandler('cancel'),
  );

  app.get(
    '/api/v1/students/me/charges',
    requireIdentity,
    requirePasswordChanged,
    requireRole('STUDENT'),
    async (_request, response) => {
      const result = await options.financeService.getStudentCharges(
        (response.locals.identity as Identity).id,
      );
      if (result.status !== 'ok')
        return sendError(
          response,
          404,
          'RESOURCE_NOT_FOUND',
          response.locals.correlationId as string,
        );
      return response.status(200).json(studentChargesResponseSchema.parse(result.value));
    },
  );

  app.use((_request, response) => {
    sendError(
      response,
      404,
      'RESOURCE_NOT_FOUND',
      response.locals.correlationId as string,
      'Recurso não encontrado.',
    );
  });

  const errorHandler: ErrorRequestHandler = (error, _request, response, _next) => {
    if (response.headersSent) return;
    if (
      error instanceof SyntaxError &&
      'status' in error &&
      (error as { status?: unknown }).status === 400
    ) {
      sendError(response, 422, 'VALIDATION_FAILED', response.locals.correlationId as string);
      return;
    }
    sendError(response, 500, 'INTERNAL_ERROR', response.locals.correlationId as string);
  };
  app.use(errorHandler);

  return app;
}
