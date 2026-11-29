import session from 'express-session';
import request from 'supertest';
import { describe, expect, it } from 'vitest';

import { createApp } from '../../src/app.js';
import type { AccessService } from '../../src/modules/access/access-service.js';

const unusedService: AccessService = {
  authenticate: () => Promise.resolve({ status: 'invalid' }),
  getIdentity: () => Promise.resolve(undefined),
  changePassword: () => Promise.resolve({ status: 'invalid' }),
  getAdminCatalogOptions: () => Promise.resolve({ status: 'forbidden' }),
  createStudentAccount: () => Promise.resolve({ status: 'invalid' }),
  disableAccount: () => Promise.resolve({ status: 'forbidden' }),
  createPasswordReset: () => Promise.resolve({ status: 'forbidden' }),
  consumePasswordReset: () => Promise.resolve({ status: 'invalid' }),
  getStudentSelf: () => Promise.resolve({ status: 'not-found' }),
  getStudentSubjects: () => Promise.resolve({ status: 'not-found' }),
  getProfessorClasses: () => Promise.resolve({ status: 'not-found' }),
  getStudentAcademicRecord: () => Promise.resolve({ status: 'not-found' }),
  saveGrade: () => Promise.resolve({ status: 'forbidden' }),
  saveAttendanceBatch: () => Promise.resolve({ status: 'forbidden' }),
};

describe('GET /health', () => {
  it('retorna somente o estado sanitizado', async () => {
    const response = await request(
      createApp({
        accessService: unusedService,
        sessionStore: new session.MemoryStore(),
        appOrigin: 'http://localhost:5173',
        sessionSecret: 'test-only-session-secret-with-32-characters',
      }),
    ).get('/health');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: 'ok' });
    expect(response.headers['x-powered-by']).toBeUndefined();
  });
});
