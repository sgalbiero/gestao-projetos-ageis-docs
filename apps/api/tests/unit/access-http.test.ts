import {
  apiErrorResponseSchema,
  academicRecordResponseSchema,
  csrfResponseSchema,
  sessionResponseSchema,
  type Identity,
} from '@gestao/shared';
import session from 'express-session';
import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';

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
    getProfessorClasses: () => Promise.resolve({ status: 'ok', value: [] }),
    getStudentAcademicRecord: () => Promise.resolve({ status: 'not-found' }),
    saveGrade: () => Promise.resolve({ status: 'forbidden' }),
    saveAttendanceBatch: () => Promise.resolve({ status: 'forbidden' }),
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
  it('isola o registro acadêmico do aluno e reserva a interdisciplinar ao coordenador', async () => {
    const offeringId = '99999999-9999-4999-8999-999999999999';
    const record = {
      offeringId,
      grades: [
        {
          component: 'STAGE_1' as const,
          maximum: 25,
          status: 'PUBLISHED' as const,
          score: 0,
          publishedAt: '2026-11-29T12:00:00.000Z',
        },
        {
          component: 'STAGE_2' as const,
          maximum: 30,
          status: 'PENDING' as const,
          score: null,
          publishedAt: null,
        },
        {
          component: 'INTERDISCIPLINARY' as const,
          maximum: 10,
          status: 'PENDING' as const,
          score: null,
          publishedAt: null,
        },
        {
          component: 'STAGE_3' as const,
          maximum: 35,
          status: 'PENDING' as const,
          score: null,
          publishedAt: null,
        },
      ],
      total: { status: 'PARTIAL' as const, score: 0, maximum: 100 as const, minimum: 60 as const },
      attendance: { totalAbsences: 2, entries: [] },
    };
    const studentAgent = request.agent(
      app(
        fakeService(student, {
          getStudentAcademicRecord: (_accountId, requested) =>
            Promise.resolve(
              requested === offeringId ? { status: 'ok', value: record } : { status: 'not-found' },
            ),
        }),
      ),
    );
    const csrf = await studentAgent.get('/api/v1/csrf').expect(200);
    await studentAgent
      .post('/api/v1/session')
      .set('Origin', 'http://localhost:5173')
      .set('X-CSRF-Token', csrfResponseSchema.parse(csrf.body as unknown).csrfToken)
      .send({ login: 'aluna@piloto.invalid', password: 'senha-ficticia' })
      .expect(200);
    const response = await studentAgent
      .get(`/api/v1/students/me/subject-offerings/${offeringId}/academic-record`)
      .expect(200);
    expect(academicRecordResponseSchema.parse(response.body as unknown).total).toEqual(
      record.total,
    );

    const coordinator: Identity = {
      ...student,
      id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
      name: 'Felipe de Paula',
      role: 'COORDINATOR',
    };
    const saveGrade = vi
      .fn()
      .mockResolvedValueOnce({ status: 'ok' as const, value: undefined })
      .mockResolvedValueOnce({ status: 'conflict' as const });
    const coordinatorAgent = request.agent(app(fakeService(coordinator, { saveGrade })));
    const coordinatorCsrf = await coordinatorAgent.get('/api/v1/csrf').expect(200);
    const login = await coordinatorAgent
      .post('/api/v1/session')
      .set('Origin', 'http://localhost:5173')
      .set('X-CSRF-Token', csrfResponseSchema.parse(coordinatorCsrf.body as unknown).csrfToken)
      .send({ login: 'felipe.de.paula@example.com', password: 'senha-ficticia' })
      .expect(200);
    await coordinatorAgent
      .put(`/api/v1/academic/subject-offerings/${offeringId}/grades`)
      .set('Origin', 'http://localhost:5173')
      .set('X-CSRF-Token', sessionResponseSchema.parse(login.body as unknown).csrfToken)
      .send({
        enrollmentId: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
        component: 'INTERDISCIPLINARY',
        score: 10,
        examDate: '2026-11-29',
        publish: true,
      })
      .expect(204);
    const conflict = await coordinatorAgent
      .put(`/api/v1/academic/subject-offerings/${offeringId}/grades`)
      .set('Origin', 'http://localhost:5173')
      .set('X-CSRF-Token', sessionResponseSchema.parse(login.body as unknown).csrfToken)
      .send({
        enrollmentId: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
        component: 'INTERDISCIPLINARY',
        score: 9,
        examDate: '2026-11-29',
        publish: true,
        expectedVersion: 1,
      })
      .expect(409);
    expect(apiErrorResponseSchema.parse(conflict.body as unknown).error.code).toBe(
      'VERSION_CONFLICT',
    );
    expect(saveGrade).toHaveBeenCalledTimes(2);
  });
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

  it('protege e valida as operações administrativas de conta usadas pela interface', async () => {
    const accountId = '11111111-1111-4111-8111-111111111111';
    const studentAgent = request.agent(app());
    const studentCsrf = await studentAgent.get('/api/v1/csrf').expect(200);
    const studentLogin = await studentAgent
      .post('/api/v1/session')
      .set('Origin', 'http://localhost:5173')
      .set('X-CSRF-Token', csrfResponseSchema.parse(studentCsrf.body as unknown).csrfToken)
      .send({ login: 'aluna@piloto.invalid', password: 'senha-ficticia' })
      .expect(200);
    const studentToken = sessionResponseSchema.parse(studentLogin.body as unknown).csrfToken;

    await studentAgent
      .post(`/api/v1/admin/accounts/${accountId}/password-resets`)
      .set('Origin', 'http://localhost:5173')
      .set('X-CSRF-Token', studentToken)
      .expect(403);
    await studentAgent
      .post(`/api/v1/admin/accounts/${accountId}/disable`)
      .set('Origin', 'http://localhost:5173')
      .set('X-CSRF-Token', studentToken)
      .send({ expectedVersion: 1 })
      .expect(403);

    const admin: Identity = {
      ...student,
      id: '44444444-4444-4444-8444-444444444444',
      role: 'ADMIN',
    };
    const disableAccount = vi.fn(() =>
      Promise.resolve({ status: 'ok' as const, value: undefined }),
    );
    const adminAgent = request.agent(app(fakeService(admin, { disableAccount })));
    const adminCsrf = await adminAgent.get('/api/v1/csrf').expect(200);
    const adminLogin = await adminAgent
      .post('/api/v1/session')
      .set('Origin', 'http://localhost:5173')
      .set('X-CSRF-Token', csrfResponseSchema.parse(adminCsrf.body as unknown).csrfToken)
      .send({ login: 'admin@piloto.invalid', password: 'senha-ficticia' })
      .expect(200);
    const adminToken = sessionResponseSchema.parse(adminLogin.body as unknown).csrfToken;

    await adminAgent
      .post(`/api/v1/admin/accounts/${accountId}/disable`)
      .set('Origin', 'http://localhost:5173')
      .set('X-CSRF-Token', adminToken)
      .send({ expectedVersion: 0 })
      .expect(422);
    expect(disableAccount).not.toHaveBeenCalled();

    await adminAgent
      .post(`/api/v1/admin/accounts/${accountId}/disable`)
      .set('Origin', 'http://localhost:5173')
      .set('X-CSRF-Token', adminToken)
      .send({ expectedVersion: 1 })
      .expect(204);
    expect(disableAccount).toHaveBeenCalledOnce();
    expect(disableAccount).toHaveBeenCalledWith(
      admin,
      accountId,
      { expectedVersion: 1 },
      expect.any(String),
    );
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

  it('entrega ao professor somente suas turmas pelo papel autenticado', async () => {
    const professor: Identity = {
      ...student,
      id: '77777777-7777-4777-8777-777777777777',
      name: 'Professor Fictício',
      role: 'PROFESSOR',
    };
    const service = fakeService(professor, {
      getProfessorClasses: () =>
        Promise.resolve({
          status: 'ok',
          value: [
            {
              id: '88888888-8888-4888-8888-888888888888',
              code: 'ES-4-NOTURNO',
              name: 'Engenharia de Software — 4º período',
              shift: 'NOTURNO',
              course: {
                id: '99999999-9999-4999-8999-999999999999',
                code: 'ES',
                name: 'Engenharia de Software',
              },
              period: {
                id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
                code: '4',
                name: '4º período',
              },
              subjects: [
                {
                  id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
                  offeringId: 'dddddddd-dddd-4ddd-8ddd-dddddddddddd',
                  code: 'GP',
                  name: 'Gestão de Projetos',
                  schedules: [{ weekday: 4, startsAt: '18:50', endsAt: '20:15', minutes: 85 }],
                },
              ],
              students: [
                {
                  id: 'cccccccc-cccc-4ccc-8ccc-cccccccccccc',
                  enrollmentId: 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee',
                  name: 'Aluna Fictícia',
                },
              ],
            },
          ],
        }),
    });
    const agent = request.agent(app(service));
    const csrf = await agent.get('/api/v1/csrf').expect(200);
    await agent
      .post('/api/v1/session')
      .set('Origin', 'http://localhost:5173')
      .set('X-CSRF-Token', csrfResponseSchema.parse(csrf.body as unknown).csrfToken)
      .send({ login: 'professor@piloto.invalid', password: 'senha-ficticia' })
      .expect(200);

    const response = await agent.get('/api/v1/professors/me/classes').expect(200);
    expect(response.body).toMatchObject([
      {
        code: 'ES-4-NOTURNO',
        subjects: [{ code: 'GP' }],
        students: [{ name: 'Aluna Fictícia' }],
      },
    ]);
    await agent.get('/api/v1/students/me/subjects').expect(403);
  });
});
