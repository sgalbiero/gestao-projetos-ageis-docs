import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { App } from '../src/app/App.js';

describe('navegação inicial', () => {
  afterEach(() => {
    cleanup();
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
      );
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
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
