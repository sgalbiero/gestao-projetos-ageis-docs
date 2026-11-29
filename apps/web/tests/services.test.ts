import { afterEach, describe, expect, it, vi } from 'vitest';

import { createPasswordReset, createStudentAccount } from '../src/services/admin-students-api.js';
import { resetHttpClientState } from '../src/services/http-client.js';
import { loadSubjects } from '../src/services/student-subjects-api.js';

describe('serviços do frontend', () => {
  afterEach(() => {
    resetHttpClientState();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('rejeita uma resposta de disciplinas fora do contrato compartilhado', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn<typeof fetch>()
        .mockResolvedValueOnce(
          new Response(JSON.stringify([{ id: 'inválido', code: 'MAT', name: 'Matemática' }])),
        ),
    );

    await expect(loadSubjects()).rejects.toThrow();
  });

  it('valida a resposta do cadastro e preserva o cabeçalho de idempotência', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(JSON.stringify({ csrfToken: 'c'.repeat(43) })))
      .mockResolvedValueOnce(new Response(JSON.stringify({ account: {} }), { status: 201 }));
    vi.stubGlobal('fetch', fetchMock);

    await expect(
      createStudentAccount(
        {
          name: 'Aluna Fictícia',
          login: 'aluna@piloto.invalid',
          temporaryPassword: 'senha-temporaria-123',
          courseId: '44444444-4444-4444-8444-444444444444',
          periodId: '55555555-5555-4555-8555-555555555555',
        },
        '33333333-3333-4333-8333-333333333333',
      ),
    ).rejects.toThrow();

    const headers = fetchMock.mock.calls[1]?.[1]?.headers as Record<string, string>;
    expect(headers['Idempotency-Key']).toBe('33333333-3333-4333-8333-333333333333');
  });

  it('rejeita token ou expiração inválidos na resposta do reset administrativo', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn<typeof fetch>()
        .mockResolvedValueOnce(new Response(JSON.stringify({ csrfToken: 'c'.repeat(43) })))
        .mockResolvedValueOnce(
          new Response(JSON.stringify({ token: 'curto', expiresAt: 'data-inválida' }), {
            status: 201,
          }),
        ),
    );

    await expect(createPasswordReset('66666666-6666-4666-8666-666666666666')).rejects.toThrow();
  });
});
