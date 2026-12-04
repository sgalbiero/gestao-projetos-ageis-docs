import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { App } from '../src/app/App.js';
import { resetHttpClientState } from '../src/services/http-client.js';

const catalogOptions = {
  courses: [
    {
      id: '44444444-4444-4444-8444-444444444444',
      code: 'CURSO-A',
      name: 'Curso A',
    },
  ],
  periods: [
    {
      id: '55555555-5555-4555-8555-555555555555',
      code: '2026.1',
      name: 'Primeiro período de 2026',
    },
  ],
};

function catalogResponse() {
  return new Response(JSON.stringify(catalogOptions), { status: 200 });
}

const listedAccount = {
  id: '66666666-6666-4666-8666-666666666666',
  name: 'Aluna Fictícia',
  login: 'aluna@piloto.invalid',
  role: 'STUDENT',
  status: 'ACTIVE',
  version: 1,
} as const;

function accountsResponse(items: (typeof listedAccount)[] = [], page = 1, total = items.length) {
  return new Response(JSON.stringify({ items, page, pageSize: 20, total }), { status: 200 });
}

function classGroupsResponse() {
  return new Response(
    JSON.stringify({
      items: [
        {
          id: '77777777-7777-4777-8777-777777777777',
          code: 'ES-4-N',
          name: 'Engenharia de Software — 4º período',
          shift: 'NOTURNO',
          active: true,
          version: 1,
          institution: {
            id: '88888888-8888-4888-8888-888888888888',
            code: 'FANS',
            name: 'Faculdade Fictícia',
          },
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
          term: {
            id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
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
    }),
    { status: 200 },
  );
}

function classGroupDetailResponse() {
  return new Response(
    JSON.stringify({
      id: '77777777-7777-4777-8777-777777777777',
      code: 'ES-4-N',
      name: 'Engenharia de Software — 4º período',
      shift: 'NOTURNO',
      active: true,
      version: 1,
      institution: {
        id: '88888888-8888-4888-8888-888888888888',
        code: 'FANS',
        name: 'Faculdade Fictícia',
      },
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
      term: {
        id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
        code: '2/2026',
        year: 2026,
        semester: 2,
      },
      enrollmentCount: 7,
      offeringCount: 1,
      offerings: [
        {
          id: 'cccccccc-cccc-4ccc-8ccc-cccccccccccc',
          active: true,
          version: 1,
          subject: {
            id: 'dddddddd-dddd-4ddd-8ddd-dddddddddddd',
            code: 'MAT',
            name: 'Matemática',
            active: true,
            version: 1,
          },
          schedules: [{ weekday: 2, startsAt: '19:00', endsAt: '20:40', minutes: 100 }],
          professorAssignments: [
            {
              id: 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee',
              active: true,
              version: 1,
              professor: {
                id: 'ffffffff-ffff-4fff-8fff-ffffffffffff',
                name: 'Professor Fictício',
              },
            },
          ],
        },
      ],
    }),
    { status: 200 },
  );
}

describe('navegação inicial', () => {
  afterEach(() => {
    cleanup();
    resetHttpClientState();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('permite navegar entre acesso e informações do piloto', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByRole('heading', { name: 'Acesse sua conta' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Acesso' })).toHaveAttribute('aria-current', 'page');
    await user.click(screen.getByRole('button', { name: 'Recolher navegação' }));
    expect(screen.getByRole('button', { name: 'Expandir navegação' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Sobre' }));
    expect(screen.getByRole('heading', { name: 'Sobre o piloto' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sobre' })).toHaveAttribute('aria-current', 'page');
    await user.click(screen.getByRole('button', { name: 'Acesso' }));
    expect(screen.getByRole('heading', { name: 'Acesse sua conta' })).toBeInTheDocument();
  });

  it('autentica pela interface e mostra a área do perfil', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ csrfToken: 'c'.repeat(43) }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            identity: {
              id: '11111111-1111-4111-8111-111111111111',
              name: 'Administrador Fictício',
              role: 'ADMIN',
              mustChangePassword: false,
            },
            csrfToken: 'd'.repeat(43),
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      )
      .mockResolvedValueOnce(catalogResponse())
      .mockResolvedValueOnce(accountsResponse());
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByRole('textbox', { name: 'Login' }), 'admin@piloto.invalid');
    await user.type(screen.getByLabelText(/Senha/), 'senha-ficticia');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));

    expect(await screen.findByRole('heading', { name: 'Olá, Administrador' })).toBeVisible();
    expect(screen.getByRole('heading', { name: 'Ações principais' })).toBeVisible();
    expect(screen.queryByRole('heading', { name: 'Criar conta de aluno' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Abrir Contas de alunos' }));
    expect(screen.getByRole('heading', { name: 'Criar conta de aluno' })).toBeVisible();
    expect(await screen.findByRole('combobox', { name: 'Curso' })).toBeEnabled();
    expect(fetchMock).toHaveBeenCalledTimes(4);
  });

  it('alterna o perfil ativo de uma conta com mais de um papel', async () => {
    const professorIdentity = {
      id: '11111111-1111-4111-8111-111111111111',
      name: 'Felipe de Paula',
      role: 'PROFESSOR',
      roles: ['PROFESSOR', 'COORDINATOR'],
      mustChangePassword: false,
    } as const;
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(JSON.stringify({ csrfToken: 'c'.repeat(43) })))
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ identity: professorIdentity, csrfToken: 'd'.repeat(43) })),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            identity: { ...professorIdentity, role: 'COORDINATOR' },
            csrfToken: 'd'.repeat(43),
          }),
        ),
      )
      .mockResolvedValueOnce(new Response(JSON.stringify([])));
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByRole('textbox', { name: 'Login' }), 'felipe@example.com');
    await user.type(screen.getByLabelText(/^Senha/), 'senha-ficticia');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));
    expect(
      await screen.findByText(/para acessar a Prova F, selecione “Coordenador de curso”/i),
    ).toBeVisible();
    await user.click(await screen.findByRole('combobox', { name: 'Perfil ativo' }));
    await user.click(screen.getByRole('option', { name: 'Coordenador de curso' }));

    expect(await screen.findByRole('button', { name: 'Prova F interdisciplinar' })).toBeVisible();
    expect(
      await screen.findByRole('heading', { name: 'Prova F interdisciplinar', level: 1 }),
    ).toBeVisible();
    expect(screen.getByRole('button', { name: 'Prova F interdisciplinar' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(screen.queryByRole('button', { name: 'Curso e turmas' })).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Acompanhamento de notas' }),
    ).not.toBeInTheDocument();
    expect(fetchMock.mock.calls[2]?.[0]).toBe('/api/v1/session/role');
    expect(fetchMock.mock.calls[3]?.[0]).toBe('/api/v1/professors/me/classes');
  });

  it('busca, filtra e pagina a listagem persistente de contas', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(JSON.stringify({ csrfToken: 'c'.repeat(43) })))
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            identity: {
              id: '11111111-1111-4111-8111-111111111111',
              name: 'Administrador Fictício',
              role: 'ADMIN',
              mustChangePassword: false,
            },
            csrfToken: 'd'.repeat(43),
          }),
        ),
      )
      .mockResolvedValueOnce(catalogResponse())
      .mockResolvedValueOnce(accountsResponse([listedAccount], 1, 21))
      .mockResolvedValueOnce(accountsResponse([listedAccount], 1, 21))
      .mockResolvedValueOnce(accountsResponse([listedAccount], 2, 21));
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByRole('textbox', { name: 'Login' }), 'admin@piloto.invalid');
    await user.type(screen.getByLabelText(/^Senha/), 'senha-ficticia');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));
    await user.click(screen.getByRole('button', { name: 'Abrir Contas de alunos' }));
    expect(await screen.findByRole('table', { name: 'Contas administrativas' })).toBeVisible();

    await user.type(screen.getByRole('textbox', { name: 'Buscar nome ou login' }), 'aluna');
    await user.click(screen.getByRole('combobox', { name: 'Papel' }));
    await user.click(screen.getByRole('option', { name: 'Aluno' }));
    await user.click(screen.getByRole('combobox', { name: 'Situação' }));
    await user.click(screen.getByRole('option', { name: 'Ativa' }));
    await user.click(screen.getByRole('button', { name: 'Aplicar filtros' }));
    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(5);
    });
    expect(fetchMock.mock.calls[4]?.[0]).toBe(
      '/api/v1/admin/accounts?query=aluna&role=STUDENT&status=ACTIVE&page=1&pageSize=20',
    );

    await user.click(screen.getByRole('button', { name: 'Próxima' }));
    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(6);
    });
    expect(fetchMock.mock.calls[5]?.[0]).toBe(
      '/api/v1/admin/accounts?query=aluna&role=STUDENT&status=ACTIVE&page=2&pageSize=20',
    );
    expect(await screen.findByText('Página 2 de 2 · 21 conta(s)')).toBeVisible();
  });

  it('substitui a demonstração administrativa por turmas persistentes', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(JSON.stringify({ csrfToken: 'c'.repeat(43) })))
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            identity: {
              id: '11111111-1111-4111-8111-111111111111',
              name: 'Administrador Fictício',
              role: 'ADMIN',
              mustChangePassword: false,
            },
            csrfToken: 'd'.repeat(43),
          }),
        ),
      )
      .mockResolvedValueOnce(catalogResponse())
      .mockResolvedValueOnce(accountsResponse())
      .mockResolvedValueOnce(classGroupsResponse())
      .mockResolvedValueOnce(classGroupDetailResponse())
      .mockResolvedValueOnce(classGroupsResponse());
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByRole('textbox', { name: 'Login' }), 'admin@piloto.invalid');
    await user.type(screen.getByLabelText(/^Senha/), 'senha-ficticia');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));
    await user.click(await screen.findByRole('button', { name: 'Estrutura acadêmica' }));

    expect(
      await screen.findByRole('table', { name: 'Turmas da estrutura acadêmica' }),
    ).toBeVisible();
    expect(screen.getByText('ES-4-N')).toBeVisible();
    expect(screen.getByText('FANS · Faculdade Fictícia')).toBeVisible();
    expect(screen.queryByText(/os dados desta tela são sintéticos/i)).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Ver detalhes de ES-4-N' }));
    expect(
      await screen.findByRole('table', { name: 'Ofertas e vínculos de ES-4-N' }),
    ).toBeVisible();
    expect(screen.getByText('MAT')).toBeVisible();
    expect(screen.getByText(/Professor Fictício · ativo/)).toBeVisible();
    expect(fetchMock.mock.calls[5]?.[0]).toBe(
      '/api/v1/admin/class-groups/77777777-7777-4777-8777-777777777777',
    );

    await user.type(screen.getByRole('textbox', { name: 'Buscar código ou nome' }), 'ES-4');
    await user.click(screen.getByRole('button', { name: 'Buscar' }));
    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(7);
    });
    expect(fetchMock.mock.calls[6]?.[0]).toBe(
      '/api/v1/admin/class-groups?query=ES-4&page=1&pageSize=20',
    );
  });

  it('reutiliza a chave de idempotência ao repetir o mesmo cadastro após falha', async () => {
    const errorBody = {
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Não foi possível processar a solicitação.',
        correlationId: '22222222-2222-4222-8222-222222222222',
      },
    };
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(JSON.stringify({ csrfToken: 'c'.repeat(43) })))
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            identity: {
              id: '11111111-1111-4111-8111-111111111111',
              name: 'Administrador Fictício',
              role: 'ADMIN',
              mustChangePassword: false,
            },
            csrfToken: 'd'.repeat(43),
          }),
        ),
      )
      .mockResolvedValueOnce(catalogResponse())
      .mockResolvedValueOnce(accountsResponse())
      .mockResolvedValueOnce(new Response(JSON.stringify(errorBody), { status: 500 }))
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            account: {
              id: '66666666-6666-4666-8666-666666666666',
              name: 'Aluna Fictícia',
              role: 'STUDENT',
              mustChangePassword: true,
            },
            studentId: '77777777-7777-4777-8777-777777777777',
            enrollmentId: '88888888-8888-4888-8888-888888888888',
          }),
          { status: 201 },
        ),
      )
      .mockResolvedValueOnce(accountsResponse([listedAccount]));
    vi.stubGlobal('fetch', fetchMock);
    vi.spyOn(crypto, 'randomUUID').mockReturnValue('33333333-3333-4333-8333-333333333333');
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByRole('textbox', { name: 'Login' }), 'admin@piloto.invalid');
    await user.type(screen.getByLabelText(/^Senha/), 'senha-ficticia');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));
    await user.click(screen.getByRole('button', { name: 'Abrir Contas de alunos' }));
    await screen.findByRole('heading', { name: 'Criar conta de aluno' });

    await user.type(screen.getByRole('textbox', { name: 'Nome' }), 'Aluna Fictícia');
    await user.type(
      screen.getByRole('textbox', { name: 'Login fictício' }),
      'aluna@piloto.invalid',
    );
    await user.type(screen.getByLabelText(/^Senha temporária/), 'senha-temporaria-123');
    await user.click(await screen.findByRole('combobox', { name: 'Curso' }));
    await user.click(screen.getByRole('option', { name: 'CURSO-A — Curso A' }));
    await user.click(screen.getByRole('combobox', { name: 'Período' }));
    await user.click(screen.getByRole('option', { name: '2026.1 — Primeiro período de 2026' }));
    await user.click(screen.getByRole('button', { name: 'Criar aluno' }));
    await screen.findByText('Não foi possível processar a solicitação.');

    await user.click(screen.getByRole('button', { name: 'Sobre' }));
    await user.click(screen.getByRole('button', { name: 'Administração' }));
    await user.click(screen.getByRole('button', { name: 'Abrir Contas de alunos' }));
    await user.type(screen.getByRole('textbox', { name: 'Nome' }), 'Aluna Fictícia');
    await user.type(
      screen.getByRole('textbox', { name: 'Login fictício' }),
      'aluna@piloto.invalid',
    );
    await user.type(screen.getByLabelText(/^Senha temporária/), 'senha-temporaria-123');
    await user.click(screen.getByRole('combobox', { name: 'Curso' }));
    await user.click(screen.getByRole('option', { name: 'CURSO-A — Curso A' }));
    await user.click(screen.getByRole('combobox', { name: 'Período' }));
    await user.click(screen.getByRole('option', { name: '2026.1 — Primeiro período de 2026' }));
    await user.click(screen.getByRole('button', { name: 'Criar aluno' }));
    await screen.findByText('Conta de aluno criada.');

    const firstHeaders = fetchMock.mock.calls[4]?.[1]?.headers as Record<string, string>;
    const secondHeaders = fetchMock.mock.calls[5]?.[1]?.headers as Record<string, string>;
    expect(firstHeaders['Idempotency-Key']).toBe('33333333-3333-4333-8333-333333333333');
    expect(secondHeaders['Idempotency-Key']).toBe(firstHeaders['Idempotency-Key']);
  });

  it('opera reset e desabilitação reais somente após confirmação', async () => {
    const createdAccount = {
      account: {
        id: '66666666-6666-4666-8666-666666666666',
        name: 'Aluna Fictícia',
        role: 'STUDENT',
        mustChangePassword: true,
      },
      studentId: '77777777-7777-4777-8777-777777777777',
      enrollmentId: '88888888-8888-4888-8888-888888888888',
    };
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(JSON.stringify({ csrfToken: 'c'.repeat(43) })))
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            identity: {
              id: '11111111-1111-4111-8111-111111111111',
              name: 'Administrador Fictício',
              role: 'ADMIN',
              mustChangePassword: false,
            },
            csrfToken: 'd'.repeat(43),
          }),
        ),
      )
      .mockResolvedValueOnce(catalogResponse())
      .mockResolvedValueOnce(accountsResponse())
      .mockResolvedValueOnce(new Response(JSON.stringify(createdAccount), { status: 201 }))
      .mockResolvedValueOnce(accountsResponse([listedAccount]))
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({ token: 'r'.repeat(43), expiresAt: '2026-11-29T23:00:00.000Z' }),
          { status: 201 },
        ),
      )
      .mockResolvedValueOnce(new Response(null, { status: 204 }));
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByRole('textbox', { name: 'Login' }), 'admin@piloto.invalid');
    await user.type(screen.getByLabelText(/^Senha/), 'senha-ficticia');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));
    await user.click(screen.getByRole('button', { name: 'Abrir Contas de alunos' }));
    expect(await screen.findByText('Nenhuma conta encontrada')).toBeVisible();
    expect(screen.queryByText('Aluno QA 01')).not.toBeInTheDocument();
    expect(
      screen.queryByRole('table', { name: 'Contas de alunos de demonstração' }),
    ).not.toBeInTheDocument();

    await user.type(screen.getByRole('textbox', { name: 'Nome' }), 'Aluna Fictícia');
    await user.type(
      screen.getByRole('textbox', { name: 'Login fictício' }),
      'aluna@piloto.invalid',
    );
    await user.type(screen.getByLabelText(/^Senha temporária/), 'senha-temporaria-123');
    await user.click(await screen.findByRole('combobox', { name: 'Curso' }));
    await user.click(screen.getByRole('option', { name: 'CURSO-A — Curso A' }));
    await user.click(screen.getByRole('combobox', { name: 'Período' }));
    await user.click(screen.getByRole('option', { name: '2026.1 — Primeiro período de 2026' }));
    await user.click(screen.getByRole('button', { name: 'Criar aluno' }));

    expect(await screen.findByRole('table', { name: 'Contas administrativas' })).toBeVisible();
    expect(screen.getByText('aluna@piloto.invalid')).toBeVisible();
    expect(screen.getByText('Ativa')).toBeVisible();

    const resetButton = screen.getByRole('button', { name: 'Gerar reset de Aluna Fictícia' });
    await user.click(resetButton);
    expect(screen.getByRole('heading', { name: 'Gerar reset de senha?' })).toBeVisible();
    await user.keyboard('{Escape}');
    await waitFor(() => {
      expect(
        screen.queryByRole('heading', { name: 'Gerar reset de senha?' }),
      ).not.toBeInTheDocument();
    });
    expect(resetButton).toHaveFocus();
    expect(fetchMock).toHaveBeenCalledTimes(6);

    await user.click(screen.getByRole('button', { name: 'Gerar reset de Aluna Fictícia' }));
    await user.click(screen.getByRole('button', { name: 'Confirmar reset' }));
    expect(await screen.findByDisplayValue('r'.repeat(43))).toBeVisible();
    expect(screen.getByText(/Reset criado/)).toBeVisible();
    await waitFor(() => {
      expect(
        screen.queryByRole('dialog', { name: 'Gerar reset de senha?' }),
      ).not.toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'Desabilitar Aluna Fictícia' }));
    expect(screen.getByRole('heading', { name: 'Desabilitar esta conta?' })).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Confirmar desabilitação' }));
    expect(await screen.findByText('Conta desabilitada e sessões ativas revogadas.')).toBeVisible();
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
    expect(screen.getByText('Desabilitada')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Gerar reset de Aluna Fictícia' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Desabilitar Aluna Fictícia' })).toBeDisabled();
    expect(fetchMock).toHaveBeenCalledTimes(8);
    expect(fetchMock.mock.calls[7]?.[1]?.body).toBe(JSON.stringify({ expectedVersion: 1 }));
  });

  it('mantém a conta ativa e informa conflito na desabilitação', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(JSON.stringify({ csrfToken: 'c'.repeat(43) })))
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            identity: {
              id: '11111111-1111-4111-8111-111111111111',
              name: 'Administrador Fictício',
              role: 'ADMIN',
              mustChangePassword: false,
            },
            csrfToken: 'd'.repeat(43),
          }),
        ),
      )
      .mockResolvedValueOnce(catalogResponse())
      .mockResolvedValueOnce(accountsResponse())
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            account: {
              id: '66666666-6666-4666-8666-666666666666',
              name: 'Aluna Fictícia',
              role: 'STUDENT',
              mustChangePassword: true,
            },
            studentId: '77777777-7777-4777-8777-777777777777',
            enrollmentId: '88888888-8888-4888-8888-888888888888',
          }),
          { status: 201 },
        ),
      )
      .mockResolvedValueOnce(accountsResponse([listedAccount]))
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            error: {
              code: 'VERSION_CONFLICT',
              message: 'Não foi possível processar a solicitação.',
              correlationId: '22222222-2222-4222-8222-222222222222',
            },
          }),
          { status: 409 },
        ),
      );
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByRole('textbox', { name: 'Login' }), 'admin@piloto.invalid');
    await user.type(screen.getByLabelText(/^Senha/), 'senha-ficticia');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));
    await user.click(screen.getByRole('button', { name: 'Abrir Contas de alunos' }));
    await user.type(screen.getByRole('textbox', { name: 'Nome' }), 'Aluna Fictícia');
    await user.type(
      screen.getByRole('textbox', { name: 'Login fictício' }),
      'aluna@piloto.invalid',
    );
    await user.type(screen.getByLabelText(/^Senha temporária/), 'senha-temporaria-123');
    await user.click(await screen.findByRole('combobox', { name: 'Curso' }));
    await user.click(screen.getByRole('option', { name: 'CURSO-A — Curso A' }));
    await user.click(screen.getByRole('combobox', { name: 'Período' }));
    await user.click(screen.getByRole('option', { name: '2026.1 — Primeiro período de 2026' }));
    await user.click(screen.getByRole('button', { name: 'Criar aluno' }));
    await screen.findByRole('table', { name: 'Contas administrativas' });

    await user.click(screen.getByRole('button', { name: 'Desabilitar Aluna Fictícia' }));
    await user.click(screen.getByRole('button', { name: 'Confirmar desabilitação' }));

    expect(
      await screen.findByText(
        'Os dados foram alterados por outra operação. Recarregue os dados, revise os valores e confirme novamente.',
      ),
    ).toBeVisible();
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
    expect(screen.getByText('Ativa')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Desabilitar Aluna Fictícia' })).toBeEnabled();
  });

  it('apresenta o conflito de login duplicado em linguagem compreensível', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(JSON.stringify({ csrfToken: 'c'.repeat(43) })))
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            identity: {
              id: '11111111-1111-4111-8111-111111111111',
              name: 'Administrador Fictício',
              role: 'ADMIN',
              mustChangePassword: false,
            },
            csrfToken: 'd'.repeat(43),
          }),
        ),
      )
      .mockResolvedValueOnce(catalogResponse())
      .mockResolvedValueOnce(accountsResponse())
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            error: {
              code: 'DUPLICATE_RESOURCE',
              message: 'Não foi possível processar a solicitação.',
              correlationId: '22222222-2222-4222-8222-222222222222',
            },
          }),
          { status: 409 },
        ),
      );
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByRole('textbox', { name: 'Login' }), 'admin@piloto.invalid');
    await user.type(screen.getByLabelText(/^Senha/), 'senha-ficticia');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));
    await user.click(screen.getByRole('button', { name: 'Abrir Contas de alunos' }));
    await screen.findByRole('heading', { name: 'Criar conta de aluno' });

    await user.type(screen.getByRole('textbox', { name: 'Nome' }), 'Aluna Fictícia');
    await user.type(
      screen.getByRole('textbox', { name: 'Login fictício' }),
      'aluna@piloto.invalid',
    );
    await user.type(screen.getByLabelText(/^Senha temporária/), 'senha-temporaria-123');
    await user.click(await screen.findByRole('combobox', { name: 'Curso' }));
    await user.click(screen.getByRole('option', { name: 'CURSO-A — Curso A' }));
    await user.click(screen.getByRole('combobox', { name: 'Período' }));
    await user.click(screen.getByRole('option', { name: '2026.1 — Primeiro período de 2026' }));
    await user.click(screen.getByRole('button', { name: 'Criar aluno' }));

    expect(await screen.findByText('Já existe uma conta com esse login.')).toBeVisible();
    expect(screen.queryByText('Não foi possível processar a solicitação.')).not.toBeInTheDocument();
  });

  it('informa catálogo vazio e impede o cadastro', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(JSON.stringify({ csrfToken: 'c'.repeat(43) })))
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            identity: {
              id: '11111111-1111-4111-8111-111111111111',
              name: 'Administrador Fictício',
              role: 'ADMIN',
              mustChangePassword: false,
            },
            csrfToken: 'd'.repeat(43),
          }),
        ),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ courses: [], periods: [] }), { status: 200 }),
      )
      .mockResolvedValueOnce(accountsResponse());
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByRole('textbox', { name: 'Login' }), 'admin@piloto.invalid');
    await user.type(screen.getByLabelText(/^Senha/), 'senha-ficticia');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));
    await user.click(screen.getByRole('button', { name: 'Abrir Contas de alunos' }));

    expect(
      await screen.findByText('Não há curso e período ativos disponíveis para o cadastro.'),
    ).toBeVisible();
    expect(screen.getByRole('button', { name: 'Criar aluno' })).toBeDisabled();
  });

  it('permite tentar novamente quando o catálogo falha', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(JSON.stringify({ csrfToken: 'c'.repeat(43) })))
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            identity: {
              id: '11111111-1111-4111-8111-111111111111',
              name: 'Administrador Fictício',
              role: 'ADMIN',
              mustChangePassword: false,
            },
            csrfToken: 'd'.repeat(43),
          }),
        ),
      )
      .mockResolvedValueOnce(new Response(undefined, { status: 500 }))
      .mockResolvedValueOnce(accountsResponse())
      .mockResolvedValueOnce(catalogResponse());
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByRole('textbox', { name: 'Login' }), 'admin@piloto.invalid');
    await user.type(screen.getByLabelText(/^Senha/), 'senha-ficticia');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));
    await user.click(screen.getByRole('button', { name: 'Abrir Contas de alunos' }));

    expect(await screen.findByText('Não foi possível carregar cursos e períodos.')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Tentar novamente' }));
    expect(await screen.findByRole('combobox', { name: 'Curso' })).toBeEnabled();
    expect(screen.queryByRole('button', { name: 'Acompanhamento' })).not.toBeInTheDocument();
  });

  it('mantém visível a confirmação após concluir a troca obrigatória de senha', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(JSON.stringify({ csrfToken: 'c'.repeat(43) })))
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            identity: {
              id: '11111111-1111-4111-8111-111111111111',
              name: 'Administrador Fictício',
              role: 'ADMIN',
              mustChangePassword: true,
            },
            csrfToken: 'd'.repeat(43),
          }),
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            identity: {
              id: '11111111-1111-4111-8111-111111111111',
              name: 'Administrador Fictício',
              role: 'ADMIN',
              mustChangePassword: false,
            },
            csrfToken: 'e'.repeat(43),
          }),
        ),
      )
      .mockResolvedValueOnce(catalogResponse())
      .mockResolvedValueOnce(accountsResponse());
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByRole('textbox', { name: 'Login' }), 'admin@piloto.invalid');
    await user.type(screen.getByLabelText(/^Senha/), 'senha-ficticia');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));
    await screen.findByRole('heading', { name: 'Troca obrigatória de senha' });

    await user.type(screen.getByLabelText(/^Senha atual/), 'senha-ficticia');
    await user.type(screen.getByLabelText(/Nova senha/), 'nova-senha-ficticia-123');
    await user.click(screen.getByRole('button', { name: 'Atualizar senha' }));

    expect(await screen.findByText('Senha atualizada.')).toBeVisible();
    expect(screen.queryByRole('heading', { name: 'Troca obrigatória de senha' })).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Abrir Contas de alunos' }));
    expect(await screen.findByRole('heading', { name: 'Criar conta de aluno' })).toBeVisible();
  });

  it('carrega automaticamente as matérias e indica carregamento e vazio', async () => {
    let resolveSubjects: ((response: Response) => void) | undefined;
    const subjectsResponse = new Promise<Response>((resolve) => {
      resolveSubjects = resolve;
    });
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(JSON.stringify({ csrfToken: 'c'.repeat(43) })))
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            identity: {
              id: '11111111-1111-4111-8111-111111111111',
              name: 'Aluna Fictícia',
              role: 'STUDENT',
              mustChangePassword: false,
            },
            csrfToken: 'd'.repeat(43),
          }),
        ),
      )
      .mockImplementationOnce(() => subjectsResponse);
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByRole('textbox', { name: 'Login' }), 'aluna@piloto.invalid');
    await user.type(screen.getByLabelText(/^Senha/), 'senha-ficticia');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));
    expect(await screen.findByRole('button', { name: 'Matérias' })).toBeVisible();
    expect(screen.getByRole('heading', { name: 'Ações principais' })).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Abrir Matérias' }));
    expect(screen.getByRole('button', { name: 'Matérias' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(await screen.findByRole('button', { name: 'Atualizando…' })).toBeDisabled();
    resolveSubjects?.(new Response(JSON.stringify([])));

    expect(await screen.findByText('Nenhuma disciplina vinculada.')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Área do aluno' }));
    expect(screen.getByRole('button', { name: 'Área do aluno' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    await user.click(screen.getByRole('button', { name: 'Matérias' }));
    expect(await screen.findByRole('heading', { name: 'Suas matérias', level: 1 })).toBeVisible();
    expect(screen.getByText('Nenhuma disciplina vinculada.')).toBeVisible();
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it('destaca as matérias em cards e abre os detalhes disponíveis', async () => {
    const academicRecord = {
      offeringId: '77777777-7777-4777-8777-777777777777',
      grades: [
        {
          component: 'STAGE_1',
          maximum: 25,
          status: 'PUBLISHED',
          score: 20,
          breakdown: { classroomActivity: 4, exam: 12, interdisciplinary: 4 },
          publishedAt: '2026-11-29T12:00:00.000Z',
        },
        {
          component: 'STAGE_2',
          maximum: 30,
          status: 'PUBLISHED',
          score: 0,
          breakdown: { classroomActivity: 0, exam: 0, interdisciplinary: 0 },
          publishedAt: '2026-11-29T12:00:00.000Z',
        },
        {
          component: 'INTERDISCIPLINARY',
          maximum: 10,
          status: 'PENDING',
          score: null,
          publishedAt: null,
        },
        {
          component: 'STAGE_3',
          maximum: 35,
          status: 'PENDING',
          score: null,
          publishedAt: null,
        },
      ],
      total: { status: 'PARTIAL', score: 20, maximum: 100, minimum: 60 },
      attendance: { totalAbsences: 2, entries: [] },
    };
    const academicRecordWithSeveralAbsences = {
      ...academicRecord,
      attendance: {
        totalAbsences: 2,
        entries: [
          {
            id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
            occurredOn: '2026-11-20',
            absenceUnits: 1,
            meetingUnits: 2,
          },
          {
            id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
            occurredOn: '2026-11-27',
            absenceUnits: 1,
            meetingUnits: 2,
          },
        ],
      },
    };
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(JSON.stringify({ csrfToken: 'c'.repeat(43) })))
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            identity: {
              id: '11111111-1111-4111-8111-111111111111',
              name: 'Aluna Fictícia',
              role: 'STUDENT',
              mustChangePassword: false,
            },
            csrfToken: 'd'.repeat(43),
          }),
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify([
            {
              id: '22222222-2222-4222-8222-222222222222',
              offeringId: '77777777-7777-4777-8777-777777777777',
              code: 'GP-01',
              name: 'Gestão de Projetos',
              professors: [
                {
                  id: '33333333-3333-4333-8333-333333333333',
                  name: 'Igor',
                },
              ],
              schedules: [
                { weekday: 4, startsAt: '18:50', endsAt: '20:15', minutes: 85 },
                { weekday: 4, startsAt: '20:40', endsAt: '22:20', minutes: 100 },
              ],
              classGroup: {
                id: '44444444-4444-4444-8444-444444444444',
                code: 'ES-4-NOTURNO',
                name: 'Engenharia de Software — 4º período',
                shift: 'NOTURNO',
              },
              term: { code: '2/2026', year: 2026, semester: 2 },
            },
          ]),
        ),
      )
      .mockResolvedValue(new Response(JSON.stringify(academicRecordWithSeveralAbsences)));
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByRole('textbox', { name: 'Login' }), 'aluna@piloto.invalid');
    await user.type(screen.getByLabelText(/^Senha/), 'senha-ficticia');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));
    await user.click(await screen.findByRole('button', { name: 'Abrir Matérias' }));

    expect(await screen.findByText('1 matéria')).toBeVisible();
    expect(
      screen.getByRole('list', { name: 'Matérias vinculadas' }).querySelector('li li'),
    ).toBeNull();
    const subjectCard = screen.getByRole('button', { name: 'Abrir Gestão de Projetos' });
    await user.click(subjectCard);

    expect(screen.getByRole('heading', { name: 'Gestão de Projetos', level: 1 })).toBeVisible();
    expect(screen.getByRole('button', { name: '← Voltar para matérias' })).toBeVisible();
    expect(screen.getByText('Vínculo ativo')).toBeVisible();
    expect(screen.getByText('Igor')).toBeVisible();
    expect(screen.getByText('Quinta-feira · 18:50 às 20:15')).toBeVisible();
    expect(screen.getByText('85 minutos')).toBeVisible();
    expect(
      await screen.findByText('Resultado parcial: 20/100. Mínimo de referência: 60.'),
    ).toBeVisible();
    expect(screen.getByRole('heading', { name: 'Notas por etapa' })).toBeVisible();
    const gradeList = screen.getByRole('list', { name: 'Notas por etapa' });
    expect(within(gradeList).getAllByRole('listitem')).toHaveLength(4);
    expect(within(gradeList).getByRole('heading', { name: 'Etapa 1' })).toBeVisible();
    expect(within(gradeList).getByRole('heading', { name: 'Etapa 2' })).toBeVisible();
    expect(within(gradeList).getByRole('heading', { name: 'Prova F' })).toBeVisible();
    expect(within(gradeList).getByRole('heading', { name: 'Etapa 3' })).toBeVisible();
    const stageOneToggle = within(gradeList).getByRole('button', { name: /Etapa 1/ });
    expect(screen.getByLabelText('Pontos por atividade de Etapa 1')).not.toBeVisible();
    await user.click(stageOneToggle);
    const stageOneComposition = screen.getByLabelText('Pontos por atividade de Etapa 1');
    expect(within(stageOneComposition).getByText('Atividade em sala')).toBeVisible();
    expect(within(stageOneComposition).getAllByText('4/5 pts')).toHaveLength(2);
    expect(within(stageOneComposition).getByText('12/15 pts')).toBeVisible();
    expect(within(stageOneComposition).getByText('Interdisciplinar')).toBeVisible();
    expect(screen.getByLabelText('Etapa 1: 20 de 25')).toBeVisible();
    expect(screen.getByText('80% da etapa')).toBeVisible();
    await user.click(within(gradeList).getByRole('button', { name: /Etapa 2/ }));
    const stageTwoComposition = screen.getByLabelText('Pontos por atividade de Etapa 2');
    expect(within(stageTwoComposition).getByText('0/10 pts')).toBeVisible();
    await user.click(within(gradeList).getByRole('button', { name: /Prova F/ }));
    const finalExamComposition = screen.getByLabelText('Composição máxima de Prova F');
    expect(within(finalExamComposition).getByText('Prova F interdisciplinar')).toBeVisible();
    expect(screen.getByText('Nota única aplicada a todas as matérias do período.')).toBeVisible();
    const publishedZeroCard = within(gradeList)
      .getByRole('button', { name: /Etapa 2/ })
      .closest('li');
    expect(publishedZeroCard).not.toBeNull();
    expect(within(publishedZeroCard as HTMLElement).getByText('Publicada')).toBeVisible();
    expect(within(publishedZeroCard as HTMLElement).getByText('0')).toBeVisible();
    const pendingCard = within(gradeList)
      .getByRole('button', { name: /Etapa 3/ })
      .closest('li');
    expect(pendingCard).not.toBeNull();
    expect(within(pendingCard as HTMLElement).getByText('Pendente')).toBeVisible();
    expect(within(pendingCard as HTMLElement).getByText('—/35')).toBeVisible();
    const attendanceSummary = screen.getByRole('button', { name: /Total de faltas: 2/ });
    expect(screen.queryByRole('button', { name: /Total geral: 20\/100/ })).not.toBeInTheDocument();
    expect(screen.getByText('20/100')).toBeVisible();
    await user.click(attendanceSummary);
    expect(
      await screen.findByRole('dialog', { name: 'Faltas em Gestão de Projetos' }),
    ).toBeVisible();
    expect(screen.getByText('20/11/2026')).toBeVisible();
    expect(screen.getByText('27/11/2026')).toBeVisible();
    expect(screen.getAllByText('1 de 2 horário ausente')).toHaveLength(2);
    await user.click(screen.getByRole('button', { name: 'Fechar' }));
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      expect(attendanceSummary).toHaveFocus();
    });
    expect(screen.getByRole('button', { name: 'Matérias' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  it('mostra ao professor suas disciplinas, horários e alunos vinculados', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(JSON.stringify({ csrfToken: 'c'.repeat(43) })))
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            identity: {
              id: '11111111-1111-4111-8111-111111111111',
              name: 'Igor',
              role: 'PROFESSOR',
              mustChangePassword: false,
            },
            csrfToken: 'd'.repeat(43),
          }),
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify([
            {
              id: '22222222-2222-4222-8222-222222222222',
              code: 'ES-4-NOTURNO',
              name: 'Engenharia de Software — 4º período',
              shift: 'NOTURNO',
              course: {
                id: '33333333-3333-4333-8333-333333333333',
                code: 'ES',
                name: 'Engenharia de Software',
              },
              period: {
                id: '44444444-4444-4444-8444-444444444444',
                code: '4',
                name: '4º período',
              },
              interdisciplinaryGrades: [],
              subjects: [
                {
                  id: '55555555-5555-4555-8555-555555555555',
                  offeringId: '77777777-7777-4777-8777-777777777777',
                  code: 'GP',
                  name: 'Gestão de Projetos',
                  schedules: [{ weekday: 4, startsAt: '18:50', endsAt: '20:15', minutes: 85 }],
                  grades: [],
                  attendanceMeetings: [],
                },
              ],
              students: [
                {
                  id: '66666666-6666-4666-8666-666666666666',
                  enrollmentId: '88888888-8888-4888-8888-888888888888',
                  name: 'João Augusto',
                },
              ],
            },
          ]),
        ),
      )
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify([
            {
              id: '22222222-2222-4222-8222-222222222222',
              code: 'ES-4-NOTURNO',
              name: 'Engenharia de Software — 4º período',
              shift: 'NOTURNO',
              course: {
                id: '33333333-3333-4333-8333-333333333333',
                code: 'ES',
                name: 'Engenharia de Software',
              },
              period: {
                id: '44444444-4444-4444-8444-444444444444',
                code: '4',
                name: '4º período',
              },
              interdisciplinaryGrades: [],
              subjects: [
                {
                  id: '55555555-5555-4555-8555-555555555555',
                  offeringId: '77777777-7777-4777-8777-777777777777',
                  code: 'GP',
                  name: 'Gestão de Projetos',
                  schedules: [{ weekday: 4, startsAt: '18:50', endsAt: '20:15', minutes: 85 }],
                  grades: [],
                  attendanceMeetings: [],
                },
              ],
              students: [
                {
                  id: '66666666-6666-4666-8666-666666666666',
                  enrollmentId: '88888888-8888-4888-8888-888888888888',
                  name: 'João Augusto',
                },
              ],
            },
          ]),
        ),
      );
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByRole('textbox', { name: 'Login' }), 'igor@example.com');
    await user.type(screen.getByLabelText(/^Senha/), 'senha-ficticia');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));

    expect(await screen.findByRole('heading', { name: 'Ações principais' })).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Abrir Minhas turmas' }));
    expect(await screen.findByRole('heading', { name: 'Minhas turmas' })).toBeVisible();
    expect(screen.getByText('Gestão de Projetos (GP)')).toBeVisible();
    expect(
      screen.getByText(
        '1 disciplina em 1 turma. Abra uma disciplina para escolher o aluno e lançar somente o que estiver disponível.',
      ),
    ).toBeVisible();
    expect(screen.getByText('1 aluno com nota pendente')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Abrir Gestão de Projetos' }));
    expect(await screen.findByRole('heading', { name: 'Gestão de Projetos (GP)' })).toBeVisible();
    expect(screen.getByText('Quinta-feira — 18:50 às 20:15 (85 min)')).toBeVisible();
    expect(screen.getByText(/selecione um aluno para ver notas pendentes/i)).toBeVisible();
    expect(
      screen.queryByRole('spinbutton', { name: 'Atividade em sala (0 a 5)' }),
    ).not.toBeInTheDocument();
    await user.click(screen.getByRole('combobox', { name: 'Aluno' }));
    await user.click(screen.getByRole('option', { name: 'João Augusto' }));
    expect(screen.getByRole('spinbutton', { name: 'Atividade em sala (0 a 5)' })).toBeVisible();
    expect(screen.getByRole('spinbutton', { name: 'Prova (0 a 15)' })).toBeVisible();
    expect(screen.getByRole('spinbutton', { name: 'Interdisciplinar (0 a 5)' })).toBeVisible();
    expect(
      screen.getByRole('spinbutton', { name: 'Faltas de João Augusto (0 a 4)' }),
    ).toBeVisible();
    const attendanceButton = screen.getByRole('button', { name: 'Registrar faltas' });
    expect(attendanceButton).toBeDisabled();
    await user.type(screen.getByLabelText('Data do encontro'), '2026-11-29');
    await user.type(
      screen.getByRole('spinbutton', { name: 'Faltas de João Augusto (0 a 4)' }),
      '2',
    );
    expect(attendanceButton).toBeEnabled();
    await user.click(attendanceButton);
    expect(screen.getByRole('dialog', { name: 'Confirmar substituição' })).toBeVisible();
    await user.keyboard('{Escape}');
    await waitFor(() => {
      expect(
        screen.queryByRole('dialog', { name: 'Confirmar substituição' }),
      ).not.toBeInTheDocument();
      expect(attendanceButton).toHaveFocus();
    });
    await user.click(attendanceButton);
    await user.click(screen.getByRole('button', { name: 'Confirmar' }));
    expect(await screen.findByText('Faltas registradas.')).toBeVisible();
    await waitFor(() => {
      expect(
        screen.queryByRole('dialog', { name: 'Confirmar substituição' }),
      ).not.toBeInTheDocument();
    });
    expect(fetchMock).toHaveBeenNthCalledWith(
      4,
      '/api/v1/academic/subject-offerings/77777777-7777-4777-8777-777777777777/attendance-batches',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({
          occurredOn: '2026-11-29',
          slot: 1,
          units: 4,
          expectedMeetingVersion: null,
          entries: [
            {
              enrollmentId: '88888888-8888-4888-8888-888888888888',
              absenceUnits: 2,
              expectedVersion: null,
            },
          ],
        }),
      }),
    );

    expect(screen.getByRole('button', { name: 'Turmas' })).toHaveAttribute('aria-current', 'page');
    expect(screen.queryByRole('button', { name: 'Lançamento de notas' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Controle de faltas' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Registrar faltas' })).toBeEnabled();
    await user.click(screen.getByRole('button', { name: '← Voltar para turmas' }));
    expect(await screen.findByRole('heading', { name: 'Minhas turmas' })).toBeVisible();
  });

  it('identifica o coordenador corretamente e oculta ações docentes incompatíveis', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(JSON.stringify({ csrfToken: 'c'.repeat(43) })))
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            identity: {
              id: '11111111-1111-4111-8111-111111111111',
              name: 'Coordenador Fictício',
              role: 'COORDINATOR',
              mustChangePassword: false,
            },
            csrfToken: 'd'.repeat(43),
          }),
        ),
      )
      .mockResolvedValueOnce(new Response(JSON.stringify([])));
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByRole('textbox', { name: 'Login' }), 'coordenador@example.test');
    await user.type(screen.getByLabelText(/^Senha/), 'senha-ficticia');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));

    expect((await screen.findAllByText('Coordenador de curso')).length).toBeGreaterThan(0);
    expect(screen.queryByText('Financeiro')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Abrir Prova F interdisciplinar' }));
    expect(await screen.findByText('Nenhuma turma vinculada.')).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Registrar faltas' })).not.toBeInTheDocument();
  });

  it('preserva o controlador e o catálogo ao retornar para o fluxo administrativo', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(JSON.stringify({ csrfToken: 'c'.repeat(43) })))
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            identity: {
              id: '11111111-1111-4111-8111-111111111111',
              name: 'Administrador Fictício',
              role: 'ADMIN',
              mustChangePassword: false,
            },
            csrfToken: 'd'.repeat(43),
          }),
        ),
      )
      .mockResolvedValueOnce(catalogResponse())
      .mockResolvedValueOnce(accountsResponse())
      .mockResolvedValueOnce(classGroupsResponse());
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByRole('textbox', { name: 'Login' }), 'admin@piloto.invalid');
    await user.type(screen.getByLabelText(/^Senha/), 'senha-ficticia');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));
    expect(await screen.findByRole('heading', { name: 'Ações principais' })).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Sobre' }));
    await user.click(screen.getByRole('button', { name: 'Administração' }));

    expect(screen.queryByRole('combobox', { name: 'Curso' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Abrir Estrutura acadêmica' }));
    expect(
      await screen.findByRole('table', { name: 'Turmas da estrutura acadêmica' }),
    ).toBeVisible();
    expect(screen.getByText('ES-4-N')).toBeVisible();
    expect(fetchMock).toHaveBeenCalledTimes(5);
  });

  it('concentra notas e faltas do aluno dentro das matérias', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(JSON.stringify({ csrfToken: 'c'.repeat(43) })))
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            identity: {
              id: '11111111-1111-4111-8111-111111111111',
              name: 'Aluno QA',
              role: 'STUDENT',
              mustChangePassword: false,
            },
            csrfToken: 'd'.repeat(43),
          }),
        ),
      )
      .mockResolvedValueOnce(new Response(JSON.stringify([])));
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByRole('textbox', { name: 'Login' }), 'aluno.qa@example.test');
    await user.type(screen.getByLabelText(/^Senha/), 'senha-ficticia');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));
    await user.click(await screen.findByRole('button', { name: 'Abrir Matérias' }));

    expect(await screen.findByRole('heading', { name: 'Suas matérias' })).toBeVisible();
    expect(screen.getByText('Nenhuma disciplina vinculada.')).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Avisos' })).not.toBeInTheDocument();
    expect(screen.queryByText('Matemática Aplicada')).not.toBeInTheDocument();
    expect(screen.queryByText('Economia e Finanças')).not.toBeInTheDocument();
    expect(screen.queryByText(/os dados desta tela são sintéticos/)).not.toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it('permite ao financeiro consultar e confirmar uma cobrança persistida', async () => {
    const pendingCharge = {
      id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
      enrollmentId: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
      studentName: 'Aluno QA',
      courseCode: 'ES',
      referenceMonth: '2026-11',
      dueOn: '2026-11-30',
      originalAmount: '1000.00',
      scholarshipPercentage: 50,
      scholarshipAmount: '500.00',
      finalAmount: '500.00',
      status: 'PENDING',
      version: 1,
      paidAt: null,
    };
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(JSON.stringify({ csrfToken: 'c'.repeat(43) })))
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            identity: {
              id: '11111111-1111-4111-8111-111111111111',
              name: 'Financeiro QA',
              role: 'FINANCE',
              mustChangePassword: false,
            },
            csrfToken: 'd'.repeat(43),
          }),
        ),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ items: [pendingCharge], page: 1, pageSize: 50, total: 1 })),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            enrollments: [
              {
                id: pendingCharge.enrollmentId,
                studentName: 'Aluno QA',
                courseCode: 'ES',
                courseName: 'Engenharia de Software',
              },
            ],
          }),
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            ...pendingCharge,
            status: 'PAID',
            version: 2,
            paidAt: '2026-11-30T12:00:00.000Z',
          }),
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            items: [
              {
                ...pendingCharge,
                status: 'PAID',
                version: 2,
                paidAt: '2026-11-30T12:00:00.000Z',
              },
            ],
            page: 1,
            pageSize: 50,
            total: 1,
          }),
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            enrollments: [
              {
                id: pendingCharge.enrollmentId,
                studentName: 'Aluno QA',
                courseCode: 'ES',
                courseName: 'Engenharia de Software',
              },
            ],
          }),
        ),
      );
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByRole('textbox', { name: 'Login' }), 'financeiro.qa@example.test');
    await user.type(screen.getByLabelText(/^Senha/), 'senha-ficticia');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));
    await user.click(await screen.findByRole('button', { name: 'Abrir Mensalidades' }));

    expect(await screen.findByRole('heading', { name: 'Mensalidades' })).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Acompanhamento' })).not.toBeInTheDocument();
    expect(
      await screen.findByRole('table', { name: 'Cobranças fictícias persistidas' }),
    ).toBeVisible();
    expect(screen.getByText('R$ 500.00')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Confirmar pagamento' }));
    expect(screen.getByRole('dialog', { name: 'Confirmar pagamento fictício?' })).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Confirmar' }));
    expect(await screen.findByText('Pagamento fictício confirmado uma única vez.')).toBeVisible();
    expect(await screen.findByText('Paga')).toBeVisible();
    expect(fetchMock).toHaveBeenCalledTimes(7);
  });

  it('mostra ao aluno somente suas mensalidades persistidas', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(JSON.stringify({ csrfToken: 'c'.repeat(43) })))
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            identity: {
              id: '11111111-1111-4111-8111-111111111111',
              name: 'Aluno QA',
              role: 'STUDENT',
              mustChangePassword: false,
            },
            csrfToken: 'd'.repeat(43),
          }),
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify([
            {
              id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
              enrollmentId: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
              studentName: 'Aluno QA',
              courseCode: 'ES',
              referenceMonth: '2026-11',
              dueOn: '2026-11-30',
              originalAmount: '1000.00',
              scholarshipPercentage: 100,
              scholarshipAmount: '1000.00',
              finalAmount: '0.00',
              status: 'SCHOLARSHIP_EXEMPT',
              version: 1,
              paidAt: null,
            },
            {
              id: 'cccccccc-cccc-4ccc-8ccc-cccccccccccc',
              enrollmentId: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
              studentName: 'Aluno QA',
              courseCode: 'ES',
              referenceMonth: '2026-10',
              dueOn: '2026-10-30',
              originalAmount: '1000.00',
              scholarshipPercentage: 25,
              scholarshipAmount: '250.00',
              finalAmount: '750.00',
              status: 'PAID',
              version: 2,
              paidAt: '2026-10-28T12:00:00.000Z',
            },
            {
              id: 'dddddddd-dddd-4ddd-8ddd-dddddddddddd',
              enrollmentId: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
              studentName: 'Aluno QA',
              courseCode: 'ES',
              referenceMonth: '2026-12',
              dueOn: '2026-12-10',
              originalAmount: '1000.00',
              scholarshipPercentage: 0,
              scholarshipAmount: '0.00',
              finalAmount: '1000.00',
              status: 'OVERDUE',
              version: 1,
              paidAt: null,
            },
          ]),
        ),
      );
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();
    render(<App />);
    await user.type(screen.getByRole('textbox', { name: 'Login' }), 'aluno.qa@example.test');
    await user.type(screen.getByLabelText(/^Senha/), 'senha-ficticia');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));
    await user.click(await screen.findByRole('button', { name: 'Abrir Mensalidades' }));
    expect(await screen.findByText('Isenta por bolsa')).toBeVisible();
    const summary = screen.getByLabelText('Resumo das mensalidades');
    expect(within(summary).getByText('R$ 1.000,00')).toBeVisible();
    expect(within(summary).getByText('R$ 1.250,00')).toBeVisible();
    expect(within(summary).getByText('2 de 3')).toBeVisible();
    const charges = screen.getByRole('list', { name: 'Mensalidades do aluno' });
    const chargeItems = within(charges).getAllByRole('listitem');
    expect(chargeItems).toHaveLength(3);
    const [firstCharge, secondCharge] = chargeItems;
    if (!firstCharge || !secondCharge) throw new Error('Cards de mensalidade ausentes');
    expect(within(firstCharge).getByText('dezembro de 2026')).toBeVisible();
    expect(within(firstCharge).getByText('Vencida')).toBeVisible();
    expect(within(firstCharge).getByText('Valor da mensalidade')).toBeVisible();
    expect(within(firstCharge).queryByText('Bolsa aplicada')).not.toBeInTheDocument();
    expect(within(firstCharge).queryByText('Valor original')).not.toBeInTheDocument();
    expect(within(secondCharge).getByText('Bolsa aplicada')).toBeVisible();
    expect(within(secondCharge).getByText('Valor após a bolsa')).toBeVisible();
    expect(within(charges).getByText('Vencida')).toBeVisible();
    expect(within(charges).getByText('Paga')).toBeVisible();
    expect(within(charges).getAllByText('ES')).toHaveLength(3);
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
    expect(screen.getByText(/não movimentam valores reais/i)).toBeVisible();
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it('oculta referências a bolsa quando o aluno não possui benefício aplicado', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(JSON.stringify({ csrfToken: 'c'.repeat(43) })))
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            identity: {
              id: '11111111-1111-4111-8111-111111111111',
              name: 'Aluno sem benefício',
              role: 'STUDENT',
              mustChangePassword: false,
            },
            csrfToken: 'd'.repeat(43),
          }),
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify([
            {
              id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
              enrollmentId: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
              studentName: 'Aluno sem benefício',
              courseCode: 'ES',
              referenceMonth: '2026-12',
              dueOn: '2026-12-10',
              originalAmount: '1000.00',
              scholarshipPercentage: 0,
              scholarshipAmount: '0.00',
              finalAmount: '1000.00',
              status: 'PENDING',
              version: 1,
              paidAt: null,
            },
          ]),
        ),
      );
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();
    render(<App />);
    await user.type(screen.getByRole('textbox', { name: 'Login' }), 'sem.bolsa@example.test');
    await user.type(screen.getByLabelText(/^Senha/), 'senha-ficticia');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));
    await user.click(await screen.findByRole('button', { name: 'Abrir Mensalidades' }));

    expect(await screen.findByText('Valor da mensalidade')).toBeVisible();
    expect(screen.queryByText('Economia com bolsas')).not.toBeInTheDocument();
    expect(screen.queryByText('Bolsa aplicada')).not.toBeInTheDocument();
    expect(screen.queryByText('Valor original')).not.toBeInTheDocument();
    expect(screen.queryByText(/isentas/i)).not.toBeInTheDocument();
  });

  it('reserva ao administrador a concessão real de bolsa por curso', async () => {
    const targets = {
      enrollments: [
        {
          id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
          studentName: 'Aluno QA',
          courseCode: 'ES',
          courseName: 'Engenharia de Software',
        },
      ],
      charges: [],
    };
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(JSON.stringify({ csrfToken: 'c'.repeat(43) })))
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            identity: {
              id: '11111111-1111-4111-8111-111111111111',
              name: 'Admin QA',
              role: 'ADMIN',
              mustChangePassword: false,
            },
            csrfToken: 'd'.repeat(43),
          }),
        ),
      )
      .mockResolvedValueOnce(new Response(JSON.stringify(catalogOptions)))
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ items: [], page: 1, pageSize: 20, total: 0 })),
      )
      .mockResolvedValueOnce(new Response(JSON.stringify(targets)))
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
            scope: 'COURSE',
            enrollmentId: targets.enrollments[0]?.id,
            chargeId: null,
            percentage: 50,
            startsOn: '2026-12',
            endsOn: null,
            status: 'ACTIVE',
            version: 1,
          }),
        ),
      )
      .mockResolvedValueOnce(new Response(JSON.stringify(targets)));
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();
    render(<App />);
    await user.type(screen.getByRole('textbox', { name: 'Login' }), 'admin.qa@example.test');
    await user.type(screen.getByLabelText(/^Senha/), 'senha-ficticia');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));
    await user.click(await screen.findByRole('button', { name: 'Abrir Bolsas' }));
    await user.click(await screen.findByRole('combobox', { name: 'Aluno e curso' }));
    await user.click(screen.getByRole('option', { name: 'Aluno QA · ES' }));
    await user.type(screen.getByRole('spinbutton', { name: 'Percentual' }), '50');
    fireEvent.change(screen.getByLabelText(/Competência inicial/), {
      target: { value: '2026-12' },
    });
    const grantButton = screen.getByRole('button', { name: 'Conceder bolsa' });
    expect(grantButton).toBeEnabled();
    await user.click(grantButton);
    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(7);
    });
    expect(await screen.findByText(/Bolsa por curso concedida/)).toBeVisible();
  });
});
