import { cleanup, render, screen, waitFor } from '@testing-library/react';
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
      .mockResolvedValueOnce(catalogResponse());
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByRole('textbox', { name: 'Login' }), 'admin@piloto.invalid');
    await user.type(screen.getByLabelText(/Senha/), 'senha-ficticia');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));

    expect(await screen.findByRole('heading', { name: 'Olá, Administrador' })).toBeVisible();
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
    await user.click(screen.getByRole('button', { name: 'Administração' }));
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
      .mockResolvedValueOnce(new Response(JSON.stringify(createdAccount), { status: 201 }))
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
    expect(await screen.findByText('Nenhuma conta criada nesta sessão')).toBeVisible();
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

    expect(await screen.findByRole('table', { name: 'Conta de aluno recém-criada' })).toBeVisible();
    expect(screen.getByText('aluna@piloto.invalid')).toBeVisible();
    expect(screen.getByText('Ativa')).toBeVisible();

    const resetButton = screen.getByRole('button', { name: 'Gerar reset' });
    await user.click(resetButton);
    expect(screen.getByRole('heading', { name: 'Gerar reset de senha?' })).toBeVisible();
    await user.keyboard('{Escape}');
    await waitFor(() => {
      expect(
        screen.queryByRole('heading', { name: 'Gerar reset de senha?' }),
      ).not.toBeInTheDocument();
    });
    expect(resetButton).toHaveFocus();
    expect(fetchMock).toHaveBeenCalledTimes(4);

    await user.click(screen.getByRole('button', { name: 'Gerar reset' }));
    await user.click(screen.getByRole('button', { name: 'Confirmar reset' }));
    expect(await screen.findByDisplayValue('r'.repeat(43))).toBeVisible();
    expect(screen.getByText(/Reset criado/)).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Desabilitar conta' }));
    expect(screen.getByRole('heading', { name: 'Desabilitar esta conta?' })).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Confirmar desabilitação' }));
    expect(await screen.findByText('Conta desabilitada e sessões ativas revogadas.')).toBeVisible();
    expect(screen.getByText('Desabilitada')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Gerar reset' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Desabilitar conta' })).toBeDisabled();
    expect(fetchMock).toHaveBeenCalledTimes(6);
    expect(fetchMock.mock.calls[5]?.[1]?.body).toBe(JSON.stringify({ expectedVersion: 1 }));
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
    await screen.findByRole('table', { name: 'Conta de aluno recém-criada' });

    await user.click(screen.getByRole('button', { name: 'Desabilitar conta' }));
    await user.click(screen.getByRole('button', { name: 'Confirmar desabilitação' }));

    expect(
      await screen.findByText(
        'Os dados mudaram desde a última consulta. Atualize a página antes de tentar novamente.',
      ),
    ).toBeVisible();
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
    expect(screen.getByText('Ativa')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Desabilitar conta' })).toBeEnabled();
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
    expect(screen.getByRole('heading', { name: 'Suas matérias' })).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Acessar matérias' }));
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
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            offeringId: '77777777-7777-4777-8777-777777777777',
            grades: [
              {
                component: 'STAGE_1',
                maximum: 25,
                status: 'PUBLISHED',
                score: 20,
                publishedAt: '2026-11-29T12:00:00.000Z',
              },
              {
                component: 'STAGE_2',
                maximum: 30,
                status: 'PENDING',
                score: null,
                publishedAt: null,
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
          }),
        ),
      );
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByRole('textbox', { name: 'Login' }), 'aluna@piloto.invalid');
    await user.type(screen.getByLabelText(/^Senha/), 'senha-ficticia');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));
    await user.click(await screen.findByRole('button', { name: 'Acessar matérias' }));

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
    expect(screen.getByText('Total: 2 faltas.')).toBeVisible();
    expect(fetchMock).toHaveBeenCalledTimes(4);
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
              subjects: [
                {
                  id: '55555555-5555-4555-8555-555555555555',
                  offeringId: '77777777-7777-4777-8777-777777777777',
                  code: 'GP',
                  name: 'Gestão de Projetos',
                  schedules: [{ weekday: 4, startsAt: '18:50', endsAt: '20:15', minutes: 85 }],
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
      .mockResolvedValueOnce(new Response(null, { status: 204 }));
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByRole('textbox', { name: 'Login' }), 'igor@example.com');
    await user.type(screen.getByLabelText(/^Senha/), 'senha-ficticia');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));

    expect(await screen.findByRole('heading', { name: 'Turmas e lançamentos' })).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Abrir minhas turmas' }));
    expect(await screen.findByRole('heading', { name: 'Minhas turmas' })).toBeVisible();
    expect(screen.getByText('Gestão de Projetos (GP)')).toBeVisible();
    await user.click(screen.getByRole('button', { name: /Gestão de Projetos/ }));
    expect(screen.getByText('Quinta-feira — 18:50 às 20:15 (85 min)')).toBeVisible();
    expect(screen.getAllByText('João Augusto').length).toBeGreaterThan(0);
    expect(screen.getByRole('spinbutton', { name: 'Nota (0 a 25)' })).toBeVisible();
    expect(
      screen.getByRole('spinbutton', { name: 'Faltas de João Augusto (0 a 4)' }),
    ).toBeVisible();
    const attendanceButton = screen.getByRole('button', { name: 'Registrar faltas' });
    expect(attendanceButton).toBeDisabled();
    await user.type(screen.getByLabelText('Data'), '2026-11-29');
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
    expect(fetchMock).toHaveBeenLastCalledWith(
      '/api/v1/academic/subject-offerings/77777777-7777-4777-8777-777777777777/attendance-batches',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({
          occurredOn: '2026-11-29',
          slot: 1,
          units: 4,
          entries: [
            {
              enrollmentId: '88888888-8888-4888-8888-888888888888',
              absenceUnits: 2,
            },
          ],
        }),
      }),
    );

    await user.click(screen.getByRole('button', { name: 'Lançamento de notas' }));
    expect(await screen.findByRole('heading', { name: 'Minhas turmas' })).toBeVisible();
    expect(screen.queryByText(/os dados desta tela são sintéticos/)).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Controle de faltas' }));
    expect(await screen.findByRole('heading', { name: 'Minhas turmas' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Registrar faltas' })).toBeEnabled();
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
    await user.click(screen.getByRole('button', { name: 'Abrir coordenação' }));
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
      .mockResolvedValueOnce(catalogResponse());
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByRole('textbox', { name: 'Login' }), 'admin@piloto.invalid');
    await user.type(screen.getByLabelText(/^Senha/), 'senha-ficticia');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));
    expect(await screen.findByRole('combobox', { name: 'Curso' })).toBeEnabled();

    await user.click(screen.getByRole('button', { name: 'Sobre' }));
    await user.click(screen.getByRole('button', { name: 'Administração' }));

    expect(await screen.findByRole('combobox', { name: 'Curso' })).toBeEnabled();
    await user.click(screen.getByRole('button', { name: 'Explorar módulo: Estrutura acadêmica' }));
    await user.click(screen.getByRole('combobox', { name: 'Tipo' }));
    await user.click(screen.getByRole('option', { name: 'Curso' }));
    expect(screen.getByText('Engenharia de Software')).toBeVisible();
    expect(screen.queryByText('Turma do 4º período')).not.toBeInTheDocument();
    await user.click(screen.getByRole('combobox', { name: 'Tipo' }));
    await user.click(screen.getByRole('option', { name: 'Disciplina' }));
    expect(screen.getByText('Arquitetura de Software')).toBeVisible();
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it('direciona notas e faltas do aluno para a consulta acadêmica real', async () => {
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
    await user.click(await screen.findByRole('button', { name: 'Explorar módulo: Notas' }));

    expect(await screen.findByRole('heading', { name: 'Suas matérias' })).toBeVisible();
    expect(screen.getByText('Nenhuma disciplina vinculada.')).toBeVisible();
    expect(screen.queryByText(/os dados desta tela são sintéticos/)).not.toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it('oferece ao financeiro uma navegação demonstrável sem executar operações', async () => {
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
      );
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByRole('textbox', { name: 'Login' }), 'financeiro.qa@example.test');
    await user.type(screen.getByLabelText(/^Senha/), 'senha-ficticia');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));
    await user.click(await screen.findByRole('button', { name: 'Explorar módulo: Mensalidades' }));

    expect(await screen.findByRole('heading', { name: 'Mensalidades' })).toBeVisible();
    expect(screen.getAllByText('Competência').length).toBeGreaterThan(0);
    expect(
      screen.getByRole('table', { name: 'Dados de demonstração: Mensalidades' }),
    ).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Simular confirmação' }));
    expect(screen.getByRole('dialog', { name: 'Simular confirmação' })).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Confirmar demonstração' }));
    expect(screen.getByText('Preencha este campo para continuar.')).toBeVisible();
    await user.keyboard('{Escape}');
    await waitFor(() => {
      expect(screen.queryByRole('dialog', { name: 'Simular confirmação' })).not.toBeInTheDocument();
    });
    await user.click(screen.getByRole('button', { name: 'Simular confirmação' }));
    expect(screen.queryByText('Preencha este campo para continuar.')).not.toBeInTheDocument();
    await user.keyboard('{Escape}');
    await waitFor(() => {
      expect(screen.queryByRole('dialog', { name: 'Simular confirmação' })).not.toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'Bolsas e benefícios' }));
    await user.click(screen.getByRole('button', { name: 'Simular benefício' }));
    await user.type(screen.getByRole('spinbutton', { name: 'Percentual demonstrativo' }), '101');
    await user.click(screen.getByRole('button', { name: 'Confirmar demonstração' }));
    expect(screen.getByText('Informe um valor entre 1 e 100.')).toBeVisible();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
