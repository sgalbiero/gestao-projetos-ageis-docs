import { cleanup, render, screen } from '@testing-library/react';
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
    await user.click(screen.getByRole('button', { name: 'Sobre' }));
    expect(screen.getByRole('heading', { name: 'Sobre o piloto' })).toBeInTheDocument();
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
      .mockResolvedValueOnce(catalogResponse());
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByRole('textbox', { name: 'Login' }), 'admin@piloto.invalid');
    await user.type(screen.getByLabelText(/Senha/), 'senha-ficticia');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));

    expect(
      await screen.findByRole('heading', { name: 'Olá, Administrador Fictício' }),
    ).toBeVisible();
    expect(screen.getByRole('heading', { name: 'Criar conta de aluno' })).toBeVisible();
    expect(await screen.findByRole('combobox', { name: 'Curso' })).toBeEnabled();
    expect(fetchMock).toHaveBeenCalledTimes(3);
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
      );
    vi.stubGlobal('fetch', fetchMock);
    vi.spyOn(crypto, 'randomUUID').mockReturnValue('33333333-3333-4333-8333-333333333333');
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByRole('textbox', { name: 'Login' }), 'admin@piloto.invalid');
    await user.type(screen.getByLabelText(/^Senha/), 'senha-ficticia');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));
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
    await user.click(screen.getByRole('button', { name: 'Acesso' }));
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

    const firstHeaders = fetchMock.mock.calls[3]?.[1]?.headers as Record<string, string>;
    const secondHeaders = fetchMock.mock.calls[4]?.[1]?.headers as Record<string, string>;
    expect(firstHeaders['Idempotency-Key']).toBe('33333333-3333-4333-8333-333333333333');
    expect(secondHeaders['Idempotency-Key']).toBe(firstHeaders['Idempotency-Key']);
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
      );
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByRole('textbox', { name: 'Login' }), 'admin@piloto.invalid');
    await user.type(screen.getByLabelText(/^Senha/), 'senha-ficticia');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));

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
      .mockResolvedValueOnce(catalogResponse());
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByRole('textbox', { name: 'Login' }), 'admin@piloto.invalid');
    await user.type(screen.getByLabelText(/^Senha/), 'senha-ficticia');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));

    expect(await screen.findByText('Não foi possível carregar cursos e períodos.')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Tentar novamente' }));
    expect(await screen.findByRole('combobox', { name: 'Curso' })).toBeEnabled();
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
      .mockResolvedValueOnce(catalogResponse());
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
    expect(await screen.findByRole('heading', { name: 'Criar conta de aluno' })).toBeVisible();
  });

  it('isola a consulta de disciplinas e indica carregamento e vazio', async () => {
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
    await screen.findByRole('heading', { name: 'Minhas disciplinas' });

    await user.click(screen.getByRole('button', { name: 'Consultar disciplinas' }));
    expect(await screen.findByRole('button', { name: 'Consultando…' })).toBeDisabled();
    resolveSubjects?.(new Response(JSON.stringify([])));

    expect(await screen.findByText('Nenhuma disciplina vinculada.')).toBeVisible();
    expect(fetchMock).toHaveBeenCalledTimes(3);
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
      .mockResolvedValueOnce(catalogResponse());
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByRole('textbox', { name: 'Login' }), 'admin@piloto.invalid');
    await user.type(screen.getByLabelText(/^Senha/), 'senha-ficticia');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));
    expect(await screen.findByRole('combobox', { name: 'Curso' })).toBeEnabled();

    await user.click(screen.getByRole('button', { name: 'Sobre' }));
    await user.click(screen.getByRole('button', { name: 'Acesso' }));

    expect(await screen.findByRole('combobox', { name: 'Curso' })).toBeEnabled();
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });
});
