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
import type { FinanceService } from '../../src/modules/finance/finance-service.js';

const student: Identity = {
  id: '11111111-1111-4111-8111-111111111111',
  name: 'Aluna Fictícia',
  role: 'STUDENT',
  roles: ['STUDENT'],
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
    getIdentity: (id, activeRole) => {
      if (id !== identity.id) return Promise.resolve(undefined);
      return Promise.resolve({
        ...identity,
        role: activeRole && identity.roles.includes(activeRole) ? activeRole : identity.role,
      });
    },
    changePassword: () => Promise.resolve({ status: 'ok', value: identity }),
    getAdminCatalogOptions: () => Promise.resolve({ status: 'forbidden' }),
    listAdminAccounts: () => Promise.resolve({ status: 'forbidden' }),
    listAdminClassGroups: () => Promise.resolve({ status: 'forbidden' }),
    getAdminClassGroup: () => Promise.resolve({ status: 'forbidden' }),
    renameAdminClassGroup: () => Promise.resolve({ status: 'forbidden' }),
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
    saveInterdisciplinaryGrade: () => Promise.resolve({ status: 'forbidden' }),
    saveAttendanceBatch: () => Promise.resolve({ status: 'forbidden' }),
    ...overrides,
  };
}

function app(
  accessService: AccessService = fakeService(),
  financeOverrides: Partial<FinanceService> = {},
) {
  const financeService: FinanceService = {
    getScholarshipTargets: () => Promise.resolve({ status: 'forbidden' }),
    getChargeTargets: () => Promise.resolve({ status: 'forbidden' }),
    grantScholarship: () => Promise.resolve({ status: 'forbidden' }),
    revokeScholarship: () => Promise.resolve({ status: 'forbidden' }),
    listCharges: () => Promise.resolve({ status: 'forbidden' }),
    createCharge: () => Promise.resolve({ status: 'forbidden' }),
    confirmPayment: () => Promise.resolve({ status: 'forbidden' }),
    cancelCharge: () => Promise.resolve({ status: 'forbidden' }),
    getStudentCharges: () => Promise.resolve({ status: 'not-found' }),
    ...financeOverrides,
  };
  return createApp({
    accessService,
    financeService,
    sessionStore: new session.MemoryStore(),
    appOrigin: 'http://localhost:5173',
    sessionSecret: 'test-only-session-secret-with-32-characters',
  });
}

describe('fatia HTTP de acesso', () => {
  it('alterna somente entre os papéis vinculados à mesma conta', async () => {
    const felipe: Identity = {
      id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
      name: 'Felipe de Paula',
      role: 'PROFESSOR',
      roles: ['PROFESSOR', 'COORDINATOR'],
      mustChangePassword: false,
    };
    const agent = request.agent(app(fakeService(felipe)));
    const csrf = await agent.get('/api/v1/csrf').expect(200);
    const login = await agent
      .post('/api/v1/session')
      .set('Origin', 'http://localhost:5173')
      .set('X-CSRF-Token', csrfResponseSchema.parse(csrf.body as unknown).csrfToken)
      .send({ login: 'felipe@example.com', password: 'senha-ficticia' })
      .expect(200);
    const csrfToken = sessionResponseSchema.parse(login.body as unknown).csrfToken;
    const changed = await agent
      .post('/api/v1/session/role')
      .set('Origin', 'http://localhost:5173')
      .set('X-CSRF-Token', csrfToken)
      .send({ role: 'COORDINATOR' })
      .expect(200);
    expect(sessionResponseSchema.parse(changed.body as unknown).identity).toMatchObject({
      role: 'COORDINATOR',
      roles: ['PROFESSOR', 'COORDINATOR'],
    });
    await agent
      .post('/api/v1/session/role')
      .set('Origin', 'http://localhost:5173')
      .set('X-CSRF-Token', csrfToken)
      .send({ role: 'STUDENT' })
      .expect(403);
  });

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
    const saveInterdisciplinaryGrade = vi
      .fn()
      .mockResolvedValueOnce({ status: 'ok' as const, value: undefined })
      .mockResolvedValueOnce({ status: 'conflict' as const });
    const coordinatorAgent = request.agent(
      app(fakeService(coordinator, { saveInterdisciplinaryGrade })),
    );
    const coordinatorCsrf = await coordinatorAgent.get('/api/v1/csrf').expect(200);
    const login = await coordinatorAgent
      .post('/api/v1/session')
      .set('Origin', 'http://localhost:5173')
      .set('X-CSRF-Token', csrfResponseSchema.parse(coordinatorCsrf.body as unknown).csrfToken)
      .send({ login: 'felipe.de.paula@example.com', password: 'senha-ficticia' })
      .expect(200);
    await coordinatorAgent
      .put(`/api/v1/academic/class-groups/${offeringId}/interdisciplinary-grades`)
      .set('Origin', 'http://localhost:5173')
      .set('X-CSRF-Token', sessionResponseSchema.parse(login.body as unknown).csrfToken)
      .send({
        enrollmentId: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
        score: 10,
        examDate: '2026-11-29',
        publish: true,
      })
      .expect(422);
    expect(saveInterdisciplinaryGrade).not.toHaveBeenCalled();
    await coordinatorAgent
      .put(`/api/v1/academic/class-groups/${offeringId}/interdisciplinary-grades`)
      .set('Origin', 'http://localhost:5173')
      .set('X-CSRF-Token', sessionResponseSchema.parse(login.body as unknown).csrfToken)
      .send({
        enrollmentId: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
        score: 10,
        examDate: '2026-11-29',
        publish: true,
        expectedVersion: null,
      })
      .expect(204);
    const conflict = await coordinatorAgent
      .put(`/api/v1/academic/class-groups/${offeringId}/interdisciplinary-grades`)
      .set('Origin', 'http://localhost:5173')
      .set('X-CSRF-Token', sessionResponseSchema.parse(login.body as unknown).csrfToken)
      .send({
        enrollmentId: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
        score: 9,
        examDate: '2026-11-29',
        publish: true,
        expectedVersion: 1,
      })
      .expect(409);
    expect(apiErrorResponseSchema.parse(conflict.body as unknown).error.code).toBe(
      'VERSION_CONFLICT',
    );
    expect(saveInterdisciplinaryGrade).toHaveBeenCalledTimes(2);
  });

  it('rejeita o componente interdisciplinar na rota regular do professor', async () => {
    const professor: Identity = {
      ...student,
      id: '77777777-7777-4777-8777-777777777777',
      role: 'PROFESSOR',
    };
    const saveGrade = vi.fn(() => Promise.resolve({ status: 'ok' as const, value: undefined }));
    const agent = request.agent(app(fakeService(professor, { saveGrade })));
    const csrf = await agent.get('/api/v1/csrf').expect(200);
    const login = await agent
      .post('/api/v1/session')
      .set('Origin', 'http://localhost:5173')
      .set('X-CSRF-Token', csrfResponseSchema.parse(csrf.body as unknown).csrfToken)
      .send({ login: 'professor@piloto.invalid', password: 'senha-ficticia' })
      .expect(200);
    await agent
      .put('/api/v1/academic/subject-offerings/99999999-9999-4999-8999-999999999999/grades')
      .set('Origin', 'http://localhost:5173')
      .set('X-CSRF-Token', sessionResponseSchema.parse(login.body as unknown).csrfToken)
      .send({
        enrollmentId: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
        component: 'INTERDISCIPLINARY',
        score: 10,
        examDate: '2026-11-29',
        publish: true,
        expectedVersion: null,
      })
      .expect(422);
    expect(saveGrade).not.toHaveBeenCalled();
  });

  it('restringe a rota interdisciplinar à coordenação e a rota regular ao professor', async () => {
    const classGroupId = '99999999-9999-4999-8999-999999999999';
    for (const role of ['STUDENT', 'PROFESSOR', 'ADMIN', 'FINANCE'] as const) {
      const identity: Identity = { ...student, role };
      const agent = request.agent(app(fakeService(identity)));
      const csrf = await agent.get('/api/v1/csrf').expect(200);
      const login = await agent
        .post('/api/v1/session')
        .set('Origin', 'http://localhost:5173')
        .set('X-CSRF-Token', csrfResponseSchema.parse(csrf.body as unknown).csrfToken)
        .send({ login: `${role.toLowerCase()}@piloto.invalid`, password: 'senha-ficticia' })
        .expect(200);
      await agent
        .put(`/api/v1/academic/class-groups/${classGroupId}/interdisciplinary-grades`)
        .set('Origin', 'http://localhost:5173')
        .set('X-CSRF-Token', sessionResponseSchema.parse(login.body as unknown).csrfToken)
        .send({})
        .expect(403);
    }

    const coordinator: Identity = { ...student, role: 'COORDINATOR' };
    const coordinatorAgent = request.agent(app(fakeService(coordinator)));
    const csrf = await coordinatorAgent.get('/api/v1/csrf').expect(200);
    const login = await coordinatorAgent
      .post('/api/v1/session')
      .set('Origin', 'http://localhost:5173')
      .set('X-CSRF-Token', csrfResponseSchema.parse(csrf.body as unknown).csrfToken)
      .send({ login: 'coordenador@piloto.invalid', password: 'senha-ficticia' })
      .expect(200);
    await coordinatorAgent
      .put('/api/v1/academic/subject-offerings/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa/grades')
      .set('Origin', 'http://localhost:5173')
      .set('X-CSRF-Token', sessionResponseSchema.parse(login.body as unknown).csrfToken)
      .send({})
      .expect(403);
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

  it('lista contas somente para administrador e valida paginação e filtros', async () => {
    await request(app()).get('/api/v1/admin/accounts').expect(401);

    const admin: Identity = {
      ...student,
      id: '44444444-4444-4444-8444-444444444444',
      role: 'ADMIN',
    };
    const listAdminAccounts = vi.fn(() =>
      Promise.resolve({
        status: 'ok' as const,
        value: {
          items: [
            {
              id: '55555555-5555-4555-8555-555555555555',
              name: 'Aluna Fictícia',
              login: 'aluna@piloto.invalid',
              role: 'STUDENT' as const,
              status: 'ACTIVE' as const,
              version: 3,
            },
          ],
          page: 2,
          pageSize: 20,
          total: 21,
        },
      }),
    );
    const adminAgent = request.agent(app(fakeService(admin, { listAdminAccounts })));
    const csrf = await adminAgent.get('/api/v1/csrf').expect(200);
    await adminAgent
      .post('/api/v1/session')
      .set('Origin', 'http://localhost:5173')
      .set('X-CSRF-Token', csrfResponseSchema.parse(csrf.body as unknown).csrfToken)
      .send({ login: 'admin@piloto.invalid', password: 'senha-ficticia' })
      .expect(200);

    await adminAgent.get('/api/v1/admin/accounts?query=a').expect(422);
    await adminAgent.get('/api/v1/admin/accounts?pageSize=51').expect(422);
    const response = await adminAgent
      .get('/api/v1/admin/accounts?query=aluna&role=STUDENT&status=ACTIVE&page=2&pageSize=20')
      .expect(200);
    expect(response.body).toEqual({
      items: [
        {
          id: '55555555-5555-4555-8555-555555555555',
          name: 'Aluna Fictícia',
          login: 'aluna@piloto.invalid',
          role: 'STUDENT',
          status: 'ACTIVE',
          version: 3,
        },
      ],
      page: 2,
      pageSize: 20,
      total: 21,
    });
    expect(listAdminAccounts).toHaveBeenCalledWith(admin, {
      query: 'aluna',
      role: 'STUDENT',
      status: 'ACTIVE',
      page: 2,
      pageSize: 20,
    });
  });

  it('lista turmas somente para administrador e valida busca e paginação', async () => {
    await request(app()).get('/api/v1/admin/class-groups').expect(401);

    const admin: Identity = {
      ...student,
      id: '44444444-4444-4444-8444-444444444444',
      role: 'ADMIN',
    };
    const listAdminClassGroups = vi.fn(() =>
      Promise.resolve({
        status: 'ok' as const,
        value: {
          items: [
            {
              id: '55555555-5555-4555-8555-555555555555',
              code: 'ES-4-N',
              name: 'Engenharia de Software — 4º período',
              shift: 'NOTURNO',
              active: true,
              version: 2,
              institution: {
                id: '66666666-6666-4666-8666-666666666666',
                code: 'FANS',
                name: 'Faculdade Fictícia',
              },
              course: {
                id: '77777777-7777-4777-8777-777777777777',
                code: 'ES',
                name: 'Engenharia de Software',
              },
              period: {
                id: '88888888-8888-4888-8888-888888888888',
                code: '4',
                name: '4º período',
              },
              term: {
                id: '99999999-9999-4999-8999-999999999999',
                code: '2/2026',
                year: 2026,
                semester: 2,
              },
              enrollmentCount: 7,
              offeringCount: 6,
            },
          ],
          page: 1,
          pageSize: 20,
          total: 1,
        },
      }),
    );
    const adminAgent = request.agent(app(fakeService(admin, { listAdminClassGroups })));
    const csrf = await adminAgent.get('/api/v1/csrf').expect(200);
    await adminAgent
      .post('/api/v1/session')
      .set('Origin', 'http://localhost:5173')
      .set('X-CSRF-Token', csrfResponseSchema.parse(csrf.body as unknown).csrfToken)
      .send({ login: 'admin@piloto.invalid', password: 'senha-ficticia' })
      .expect(200);

    await adminAgent.get('/api/v1/admin/class-groups?query=e').expect(422);
    await adminAgent.get('/api/v1/admin/class-groups?pageSize=51').expect(422);
    const response = await adminAgent
      .get('/api/v1/admin/class-groups?query=ES-4&page=1&pageSize=20')
      .expect(200);
    expect(response.body).toMatchObject({ total: 1, items: [{ code: 'ES-4-N' }] });
    expect(listAdminClassGroups).toHaveBeenCalledWith(admin, {
      query: 'ES-4',
      page: 1,
      pageSize: 20,
    });
  });

  it('consulta o detalhe estrutural da turma somente para administrador', async () => {
    await request(app()).get('/api/v1/admin/class-groups/not-a-uuid').expect(401);
    const studentAgent = request.agent(app());
    const studentCsrf = await studentAgent.get('/api/v1/csrf').expect(200);
    await studentAgent
      .post('/api/v1/session')
      .set('Origin', 'http://localhost:5173')
      .set('X-CSRF-Token', csrfResponseSchema.parse(studentCsrf.body as unknown).csrfToken)
      .send({ login: 'aluna@piloto.invalid', password: 'senha-ficticia' })
      .expect(200);
    await studentAgent
      .get('/api/v1/admin/class-groups/55555555-5555-4555-8555-555555555555')
      .expect(403);

    const admin: Identity = {
      ...student,
      id: '44444444-4444-4444-8444-444444444444',
      role: 'ADMIN',
    };
    const getAdminClassGroup = vi.fn<AccessService['getAdminClassGroup']>(() =>
      Promise.resolve({
        status: 'ok' as const,
        value: {
          id: '55555555-5555-4555-8555-555555555555',
          code: 'ES-4-N',
          name: 'Engenharia de Software — 4º período',
          shift: 'NOTURNO',
          active: true,
          version: 2,
          institution: null,
          course: {
            id: '66666666-6666-4666-8666-666666666666',
            code: 'ES',
            name: 'Engenharia de Software',
          },
          period: {
            id: '77777777-7777-4777-8777-777777777777',
            code: '4',
            name: '4º período',
          },
          term: {
            id: '88888888-8888-4888-8888-888888888888',
            code: '2/2026',
            year: 2026,
            semester: 2,
          },
          enrollmentCount: 7,
          offeringCount: 1,
          offerings: [
            {
              id: '99999999-9999-4999-8999-999999999999',
              active: true,
              version: 1,
              subject: {
                id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
                code: 'MAT',
                name: 'Matemática',
                active: true,
                version: 1,
              },
              schedules: [{ weekday: 2, startsAt: '19:00', endsAt: '20:40', minutes: 100 }],
              professorAssignments: [
                {
                  id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
                  active: true,
                  version: 1,
                  professor: {
                    id: 'cccccccc-cccc-4ccc-8ccc-cccccccccccc',
                    name: 'Professor Fictício',
                  },
                },
              ],
            },
          ],
        },
      }),
    );
    const adminAgent = request.agent(app(fakeService(admin, { getAdminClassGroup })));
    const csrf = await adminAgent.get('/api/v1/csrf').expect(200);
    await adminAgent
      .post('/api/v1/session')
      .set('Origin', 'http://localhost:5173')
      .set('X-CSRF-Token', csrfResponseSchema.parse(csrf.body as unknown).csrfToken)
      .send({ login: 'admin@piloto.invalid', password: 'senha-ficticia' })
      .expect(200);

    await adminAgent.get('/api/v1/admin/class-groups/not-a-uuid').expect(422);
    getAdminClassGroup.mockResolvedValueOnce({ status: 'not-found' });
    await adminAgent
      .get('/api/v1/admin/class-groups/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa')
      .expect(404);
    const response = await adminAgent
      .get('/api/v1/admin/class-groups/55555555-5555-4555-8555-555555555555')
      .expect(200);
    expect(response.body).toMatchObject({
      code: 'ES-4-N',
      offerings: [{ subject: { code: 'MAT' } }],
    });
    expect(getAdminClassGroup).toHaveBeenCalledWith(admin, '55555555-5555-4555-8555-555555555555');
  });

  it('renomeia turma com CSRF, versão observada e conflitos explícitos', async () => {
    const admin: Identity = {
      ...student,
      id: '44444444-4444-4444-8444-444444444444',
      role: 'ADMIN',
    };
    const renameAdminClassGroup = vi
      .fn<AccessService['renameAdminClassGroup']>()
      .mockResolvedValueOnce({ status: 'conflict' })
      .mockResolvedValueOnce({
        status: 'ok',
        value: {
          id: '55555555-5555-4555-8555-555555555555',
          name: 'Turma renomeada',
          version: 3,
        },
      });
    const adminAgent = request.agent(app(fakeService(admin, { renameAdminClassGroup })));
    const csrf = await adminAgent.get('/api/v1/csrf').expect(200);
    const csrfToken = csrfResponseSchema.parse(csrf.body as unknown).csrfToken;
    const login = await adminAgent
      .post('/api/v1/session')
      .set('Origin', 'http://localhost:5173')
      .set('X-CSRF-Token', csrfToken)
      .send({ login: 'admin@piloto.invalid', password: 'senha-ficticia' })
      .expect(200);
    const adminToken = sessionResponseSchema.parse(login.body as unknown).csrfToken;

    await adminAgent
      .patch('/api/v1/admin/class-groups/not-a-uuid')
      .set('Origin', 'http://localhost:5173')
      .set('X-CSRF-Token', adminToken)
      .send({ name: 'Turma renomeada', expectedVersion: 2 })
      .expect(422);
    await adminAgent
      .patch('/api/v1/admin/class-groups/55555555-5555-4555-8555-555555555555')
      .set('Origin', 'http://localhost:5173')
      .set('X-CSRF-Token', adminToken)
      .send({ name: ' ', expectedVersion: 2 })
      .expect(422);
    const conflict = await adminAgent
      .patch('/api/v1/admin/class-groups/55555555-5555-4555-8555-555555555555')
      .set('Origin', 'http://localhost:5173')
      .set('X-CSRF-Token', adminToken)
      .send({ name: 'Turma renomeada', expectedVersion: 1 })
      .expect(409);
    expect(conflict.body).toMatchObject({ error: { code: 'VERSION_CONFLICT' } });
    const response = await adminAgent
      .patch('/api/v1/admin/class-groups/55555555-5555-4555-8555-555555555555')
      .set('Origin', 'http://localhost:5173')
      .set('X-CSRF-Token', adminToken)
      .send({ name: 'Turma renomeada', expectedVersion: 2 })
      .expect(200);

    expect(response.body).toEqual({
      id: '55555555-5555-4555-8555-555555555555',
      name: 'Turma renomeada',
      version: 3,
    });
    expect(renameAdminClassGroup).toHaveBeenLastCalledWith(
      admin,
      '55555555-5555-4555-8555-555555555555',
      { name: 'Turma renomeada', expectedVersion: 2 },
      expect.any(String),
    );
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
              interdisciplinaryGrades: [],
              subjects: [
                {
                  id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
                  offeringId: 'dddddddd-dddd-4ddd-8ddd-dddddddddddd',
                  code: 'GP',
                  name: 'Gestão de Projetos',
                  schedules: [{ weekday: 4, startsAt: '18:50', endsAt: '20:15', minutes: 85 }],
                  grades: [],
                  attendanceMeetings: [],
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

  it('protege o fluxo financeiro por papel, contrato, versão e idempotência', async () => {
    const finance: Identity = {
      ...student,
      id: 'ffffffff-ffff-4fff-8fff-ffffffffffff',
      name: 'Financeiro Fictício',
      role: 'FINANCE',
    };
    const charge = {
      id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
      enrollmentId: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
      studentName: 'Aluna Fictícia',
      courseCode: 'ES',
      referenceMonth: '2026-11',
      dueOn: '2026-11-30',
      originalAmount: '1000.00',
      scholarshipPercentage: 50,
      scholarshipAmount: '500.00',
      finalAmount: '500.00',
      status: 'PENDING' as const,
      version: 1,
      paidAt: null,
    };
    const createCharge = vi.fn(() => Promise.resolve({ status: 'ok' as const, value: charge }));
    const confirmPayment = vi
      .fn()
      .mockResolvedValueOnce({
        status: 'ok' as const,
        value: { ...charge, status: 'PAID', version: 2, paidAt: '2026-11-30T12:00:00.000Z' },
      })
      .mockResolvedValueOnce({ status: 'conflict' as const });
    const financeAgent = request.agent(
      app(fakeService(finance), {
        getChargeTargets: () => Promise.resolve({ status: 'ok', value: { enrollments: [] } }),
        listCharges: () =>
          Promise.resolve({
            status: 'ok',
            value: { items: [charge], page: 1, pageSize: 20, total: 1 },
          }),
        createCharge,
        confirmPayment,
      }),
    );
    const csrf = await financeAgent.get('/api/v1/csrf').expect(200);
    const login = await financeAgent
      .post('/api/v1/session')
      .set('Origin', 'http://localhost:5173')
      .set('X-CSRF-Token', csrfResponseSchema.parse(csrf.body as unknown).csrfToken)
      .send({ login: 'financeiro@piloto.invalid', password: 'senha-ficticia' })
      .expect(200);
    const token = sessionResponseSchema.parse(login.body as unknown).csrfToken;

    await financeAgent.get('/api/v1/finance/charges').expect(200);
    await financeAgent
      .post('/api/v1/finance/charges')
      .set('Origin', 'http://localhost:5173')
      .set('X-CSRF-Token', token)
      .send({
        enrollmentId: charge.enrollmentId,
        referenceMonth: '2026-11',
        dueOn: '2026-11-30',
        originalAmount: '1000.00',
      })
      .expect(422);
    await financeAgent
      .post('/api/v1/finance/charges')
      .set('Origin', 'http://localhost:5173')
      .set('X-CSRF-Token', token)
      .set('Idempotency-Key', '11111111-1111-4111-8111-111111111111')
      .send({
        enrollmentId: charge.enrollmentId,
        referenceMonth: '2026-11',
        dueOn: '2026-11-30',
        originalAmount: '1000.00',
      })
      .expect(201);
    expect(createCharge).toHaveBeenCalledOnce();
    await financeAgent
      .post(`/api/v1/finance/charges/${charge.id}/confirm-payment`)
      .set('Origin', 'http://localhost:5173')
      .set('X-CSRF-Token', token)
      .set('Idempotency-Key', '22222222-2222-4222-8222-222222222222')
      .send({ expectedVersion: 1 })
      .expect(200);
    const conflict = await financeAgent
      .post(`/api/v1/finance/charges/${charge.id}/confirm-payment`)
      .set('Origin', 'http://localhost:5173')
      .set('X-CSRF-Token', token)
      .set('Idempotency-Key', '33333333-3333-4333-8333-333333333333')
      .send({ expectedVersion: 1 })
      .expect(409);
    expect(apiErrorResponseSchema.parse(conflict.body as unknown).error.code).toBe(
      'VERSION_CONFLICT',
    );

    const admin = { ...finance, role: 'ADMIN' as const };
    const adminAgent = request.agent(app(fakeService(admin)));
    const adminCsrf = await adminAgent.get('/api/v1/csrf').expect(200);
    await adminAgent
      .post('/api/v1/session')
      .set('Origin', 'http://localhost:5173')
      .set('X-CSRF-Token', csrfResponseSchema.parse(adminCsrf.body as unknown).csrfToken)
      .send({ login: 'admin@piloto.invalid', password: 'senha-ficticia' })
      .expect(200);
    await adminAgent.get('/api/v1/finance/charges').expect(403);
  });
});
