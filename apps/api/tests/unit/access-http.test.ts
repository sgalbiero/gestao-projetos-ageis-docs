import {
  apiErrorResponseSchema,
  csrfResponseSchema,
  sessionResponseSchema,
  type Identity,
} from '@gestao/shared';
import session from 'express-session';
import request from 'supertest';
import { describe, expect, it } from 'vitest';

import { createApp } from '../../src/app.js';
import type { AccessService } from '../../src/modules/access/access-service.js';

const student: Identity = {
  id: '11111111-1111-4111-8111-111111111111',
  name: 'Aluna Fictícia',
  role: 'STUDENT',
  mustChangePassword: false,
};

function fakeService(
  identity: Identity = student,
  overrides: Partial<AccessService> = {},
): AccessService {
  return {
    authenticate: (input) =>
      Promise.resolve(
        input.password === 'senha-ficticia'
          ? { status: 'authenticated', identity }
          : { status: 'invalid' },
      ),
    getIdentity: (id) => Promise.resolve(id === identity.id ? identity : undefined),
    changePassword: () => Promise.resolve({ status: 'ok', value: identity }),
    getAdminCatalogOptions: () => Promise.resolve({ status: 'forbidden' }),
    createStudentAccount: () => Promise.resolve({ status: 'forbidden' }),
    disableAccount: () => Promise.resolve({ status: 'forbidden' }),
    createPasswordReset: () => Promise.resolve({ status: 'forbidden' }),
    consumePasswordReset: () => Promise.resolve({ status: 'invalid' }),
    getStudentSelf: () =>
      Promise.resolve({ status: 'ok', value: { id: 'student-id', enrollments: [] } }),
    getStudentSubjects: () => Promise.resolve({ status: 'ok', value: [] }),
    ...overrides,
  };
}

function app(accessService: AccessService = fakeService()) {
  return createApp({
    accessService,
    sessionStore: new session.MemoryStore(),
    appOrigin: 'http://localhost:5173',
    sessionSecret: 'test-only-session-secret-with-32-characters',
  });
}

describe('fatia HTTP de acesso', () => {
  it('protege origem/CSRF, gira a sessão e encerra o acesso', async () => {
    const agent = request.agent(app());
    const csrf = await agent.get('/api/v1/csrf').expect(200);
    const anonymousCookie = csrf.headers['set-cookie']?.[0];
    const csrfPayload = csrfResponseSchema.parse(csrf.body as unknown);
    const csrfToken = csrfPayload.csrfToken;

    expect(anonymousCookie).toContain('HttpOnly');
    expect(anonymousCookie).toContain('SameSite=Lax');

    const missingCsrf = await agent
      .post('/api/v1/session')
      .set('Origin', 'http://localhost:5173')
      .send({ login: 'aluna@piloto.invalid', password: 'senha-ficticia' })
      .expect(403);
    expect(apiErrorResponseSchema.parse(missingCsrf.body as unknown).error.code).toBe(
      'CSRF_INVALID',
    );

    const login = await agent
      .post('/api/v1/session')
      .set('Origin', 'http://localhost:5173')
      .set('X-CSRF-Token', csrfToken)
      .send({ login: 'aluna@piloto.invalid', password: 'senha-ficticia' })
      .expect(200);

    const loginPayload = sessionResponseSchema.parse(login.body as unknown);
    expect(loginPayload.identity).toEqual(student);
    expect(login.headers['set-cookie']?.[0]).not.toBe(anonymousCookie);
    const authenticatedCsrf = loginPayload.csrfToken;

    const subjects = await agent.get('/api/v1/students/me/subjects').expect(200);
    expect(subjects.body as unknown).toEqual([]);

    const forbidden = await agent
      .post('/api/v1/admin/student-accounts')
      .set('Origin', 'http://localhost:5173')
      .set('X-CSRF-Token', authenticatedCsrf)
      .set('Idempotency-Key', '22222222-2222-4222-8222-222222222222')
      .send({})
      .expect(403);
    expect(apiErrorResponseSchema.parse(forbidden.body as unknown).error.code).toBe('FORBIDDEN');

    await agent
      .delete('/api/v1/session')
      .set('Origin', 'http://localhost:5173')
      .set('X-CSRF-Token', authenticatedCsrf)
      .expect(204);
    await agent.get('/api/v1/session').expect(401);
  });

  it('mantém resposta externa uniforme para credencial inválida', async () => {
    const agent = request.agent(app());
    const csrf = await agent.get('/api/v1/csrf').expect(200);
    const response = await agent
      .post('/api/v1/session')
      .set('Origin', 'http://localhost:5173')
      .set('X-CSRF-Token', csrfResponseSchema.parse(csrf.body as unknown).csrfToken)
      .send({ login: 'inexistente@piloto.invalid', password: 'incorreta' })
      .expect(401);

    const error = apiErrorResponseSchema.parse(response.body as unknown).error;
    expect(error.code).toBe('AUTH_INVALID_CREDENTIALS');
    expect(error.message).toBe('Login ou senha inválidos.');
    expect(error.correlationId).toMatch(/^[0-9a-f-]{36}$/);
  });

  it('bloqueia rotas funcionais enquanto a troca de senha for obrigatória', async () => {
    const mustChange = { ...student, mustChangePassword: true };
    const agent = request.agent(app(fakeService(mustChange)));
    const csrf = await agent.get('/api/v1/csrf').expect(200);
    await agent
      .post('/api/v1/session')
      .set('Origin', 'http://localhost:5173')
      .set('X-CSRF-Token', csrfResponseSchema.parse(csrf.body as unknown).csrfToken)
      .send({ login: 'aluna@piloto.invalid', password: 'senha-ficticia' })
      .expect(200);

    const response = await agent.get('/api/v1/students/me/subjects').expect(403);
    expect(apiErrorResponseSchema.parse(response.body as unknown).error.code).toBe(
      'MUST_CHANGE_PASSWORD',
    );
  });

  it('gira a sessão após a troca de senha e invalida o SID anterior', async () => {
    const application = app();
    const agent = request.agent(application);
    const csrf = await agent.get('/api/v1/csrf').expect(200);
    const login = await agent
      .post('/api/v1/session')
      .set('Origin', 'http://localhost:5173')
      .set('X-CSRF-Token', csrfResponseSchema.parse(csrf.body as unknown).csrfToken)
      .send({ login: 'aluna@piloto.invalid', password: 'senha-ficticia' })
      .expect(200);
    const oldCookie = login.headers['set-cookie']?.[0]?.split(';')[0];
    if (!oldCookie) throw new Error('Cookie autenticado ausente');
    const token = sessionResponseSchema.parse(login.body as unknown).csrfToken;

    const changed = await agent
      .post('/api/v1/session/password')
      .set('Origin', 'http://localhost:5173')
      .set('X-CSRF-Token', token)
      .send({
        currentPassword: 'senha-ficticia',
        newPassword: 'nova-senha-ficticia',
      })
      .expect(200);

    expect(changed.headers['set-cookie']?.[0]).not.toContain(oldCookie);
    await request(application).get('/api/v1/session').set('Cookie', oldCookie).expect(401);
  });

  it('invalida a sessão quando a conta deixa de estar ativa', async () => {
    const service = fakeService(student, { getIdentity: () => Promise.resolve(undefined) });
    const agent = request.agent(app(service));
    const csrf = await agent.get('/api/v1/csrf').expect(200);
    await agent
      .post('/api/v1/session')
      .set('Origin', 'http://localhost:5173')
      .set('X-CSRF-Token', csrfResponseSchema.parse(csrf.body as unknown).csrfToken)
      .send({ login: 'aluna@piloto.invalid', password: 'senha-ficticia' })
      .expect(200);

    const response = await agent.get('/api/v1/session').expect(401);
    expect(apiErrorResponseSchema.parse(response.body as unknown).error.code).toBe(
      'AUTH_SESSION_EXPIRED',
    );
  });

  it('rejeita origem, JSON malformado e campos adicionais', async () => {
    const agent = request.agent(app());
    const csrf = await agent.get('/api/v1/csrf').expect(200);
    const token = csrfResponseSchema.parse(csrf.body as unknown).csrfToken;

    const origin = await agent
      .post('/api/v1/session')
      .set('Origin', 'https://origem-nao-permitida.invalid')
      .set('X-CSRF-Token', token)
      .send({ login: 'aluna@piloto.invalid', password: 'senha-ficticia' })
      .expect(403);
    expect(apiErrorResponseSchema.parse(origin.body as unknown).error.code).toBe(
      'ORIGIN_NOT_ALLOWED',
    );

    const extra = await agent
      .post('/api/v1/session')
      .set('Origin', 'http://localhost:5173')
      .set('X-CSRF-Token', token)
      .send({ login: 'aluna@piloto.invalid', password: 'senha-ficticia', role: 'ADMIN' })
      .expect(422);
    expect(apiErrorResponseSchema.parse(extra.body as unknown).error.code).toBe(
      'VALIDATION_FAILED',
    );

    const malformed = await agent
      .post('/api/v1/session')
      .set('Origin', 'http://localhost:5173')
      .set('X-CSRF-Token', token)
      .set('Content-Type', 'application/json')
      .send('{')
      .expect(422);
    expect(apiErrorResponseSchema.parse(malformed.body as unknown).error.code).toBe(
      'VALIDATION_FAILED',
    );
  });

  it('rejeita corpo adicional na criação administrativa de reset', async () => {
    const admin: Identity = {
      ...student,
      id: '44444444-4444-4444-8444-444444444444',
      role: 'ADMIN',
    };
    const agent = request.agent(app(fakeService(admin)));
    const csrf = await agent.get('/api/v1/csrf').expect(200);
    const login = await agent
      .post('/api/v1/session')
      .set('Origin', 'http://localhost:5173')
      .set('X-CSRF-Token', csrfResponseSchema.parse(csrf.body as unknown).csrfToken)
      .send({ login: 'admin@piloto.invalid', password: 'senha-ficticia' })
      .expect(200);
    const token = sessionResponseSchema.parse(login.body as unknown).csrfToken;

    const response = await agent
      .post('/api/v1/admin/accounts/11111111-1111-4111-8111-111111111111/password-resets')
      .set('Origin', 'http://localhost:5173')
      .set('X-CSRF-Token', token)
      .send({ role: 'ADMIN' })
      .expect(422);
    expect(apiErrorResponseSchema.parse(response.body as unknown).error.code).toBe(
      'VALIDATION_FAILED',
    );
  });

  it('aceita reset administrativo sem corpo, conforme o OpenAPI', async () => {
    const admin: Identity = {
      ...student,
      id: '44444444-4444-4444-8444-444444444444',
      role: 'ADMIN',
    };
    const service = fakeService(admin, {
      createPasswordReset: () =>
        Promise.resolve({
          status: 'ok',
          value: {
            token: 'reset-token-ficticio-com-32-caracteres',
            expiresAt: '2026-11-26T13:00:00.000Z',
          },
        }),
    });
    const agent = request.agent(app(service));
    const csrf = await agent.get('/api/v1/csrf').expect(200);
    const login = await agent
      .post('/api/v1/session')
      .set('Origin', 'http://localhost:5173')
      .set('X-CSRF-Token', csrfResponseSchema.parse(csrf.body as unknown).csrfToken)
      .send({ login: 'admin@piloto.invalid', password: 'senha-ficticia' })
      .expect(200);
    const token = sessionResponseSchema.parse(login.body as unknown).csrfToken;

    await agent
      .post('/api/v1/admin/accounts/11111111-1111-4111-8111-111111111111/password-resets')
      .set('Origin', 'http://localhost:5173')
      .set('X-CSRF-Token', token)
      .expect(201);
  });

  it('restringe o catálogo ao administrador sem troca de senha pendente', async () => {
    await request(app()).get('/api/v1/admin/catalog-options').expect(401);

    const studentAgent = request.agent(app());
    const studentCsrf = await studentAgent.get('/api/v1/csrf').expect(200);
    await studentAgent
      .post('/api/v1/session')
      .set('Origin', 'http://localhost:5173')
      .set('X-CSRF-Token', csrfResponseSchema.parse(studentCsrf.body as unknown).csrfToken)
      .send({ login: 'aluna@piloto.invalid', password: 'senha-ficticia' })
      .expect(200);
    await studentAgent.get('/api/v1/admin/catalog-options').expect(403);

    const admin: Identity = {
      ...student,
      id: '44444444-4444-4444-8444-444444444444',
      role: 'ADMIN',
    };
    const service = fakeService(admin, {
      getAdminCatalogOptions: () =>
        Promise.resolve({
          status: 'ok',
          value: {
            courses: [
              {
                id: '55555555-5555-4555-8555-555555555555',
                code: 'CURSO-A',
                name: 'Curso A',
              },
            ],
            periods: [
              {
                id: '66666666-6666-4666-8666-666666666666',
                code: '2026.1',
                name: 'Primeiro período de 2026',
              },
            ],
          },
        }),
    });
    const adminAgent = request.agent(app(service));
    const adminCsrf = await adminAgent.get('/api/v1/csrf').expect(200);
    await adminAgent
      .post('/api/v1/session')
      .set('Origin', 'http://localhost:5173')
      .set('X-CSRF-Token', csrfResponseSchema.parse(adminCsrf.body as unknown).csrfToken)
      .send({ login: 'admin@piloto.invalid', password: 'senha-ficticia' })
      .expect(200);
    const response = await adminAgent.get('/api/v1/admin/catalog-options').expect(200);
    expect(response.body).toEqual({
      courses: [
        {
          id: '55555555-5555-4555-8555-555555555555',
          code: 'CURSO-A',
          name: 'Curso A',
        },
      ],
      periods: [
        {
          id: '66666666-6666-4666-8666-666666666666',
          code: '2026.1',
          name: 'Primeiro período de 2026',
        },
      ],
    });
  });
});
