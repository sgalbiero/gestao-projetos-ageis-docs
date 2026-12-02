import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { AdminAcademicStructureFeature } from '../src/features/admin-academic/AdminAcademicStructureFeature.js';
import { resetHttpClientState } from '../src/services/http-client.js';

const group = {
  id: '77777777-7777-4777-8777-777777777777',
  code: 'ES-4-N',
  name: 'Engenharia de Software — 4º período',
  shift: 'NOTURNO',
  active: true,
  version: 1,
  institution: null,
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
  offeringCount: 0,
};

function listResponse() {
  return new Response(JSON.stringify({ items: [group], page: 1, pageSize: 20, total: 1 }));
}

function detailResponse(overrides: Partial<typeof group> = {}) {
  return new Response(JSON.stringify({ ...group, ...overrides, offerings: [] }));
}

describe('detalhe administrativo de turma', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    resetHttpClientState();
  });

  it('diferencia uma turma sem ofertas de uma falha de consulta', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(listResponse())
      .mockResolvedValueOnce(detailResponse());
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();
    render(<AdminAcademicStructureFeature />);

    const trigger = await screen.findByRole('button', { name: 'Ver detalhes de ES-4-N' });
    const row = trigger.closest('tr');
    expect(row).not.toBeNull();
    if (!row) throw new Error('A turma deve estar em uma linha da tabela.');
    const cells = within(row).getAllByRole('cell');
    expect(cells).toHaveLength(7);
    const courseCell = cells[1];
    const detailsCell = cells[6];
    if (!courseCell || !detailsCell) throw new Error('A linha deve manter as sete colunas.');
    expect(within(courseCell).getByText('ES · Engenharia de Software')).toBeVisible();
    expect(within(detailsCell).getByRole('button')).toBe(trigger);
    await user.click(trigger);
    expect(await screen.findByText('Nenhuma oferta vinculada')).toBeVisible();
    expect(screen.getByRole('region', { name: 'Detalhe da turma' })).toHaveFocus();
    await user.click(screen.getByRole('button', { name: 'Fechar detalhe' }));
    expect(trigger).toHaveFocus();
  });

  it('mostra erro seguro e permite repetir o detalhe', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(listResponse())
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            error: {
              code: 'INTERNAL_ERROR',
              message: 'Não foi possível processar a solicitação.',
              correlationId: '11111111-1111-4111-8111-111111111111',
            },
          }),
          { status: 500 },
        ),
      )
      .mockResolvedValueOnce(detailResponse());
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();
    render(<AdminAcademicStructureFeature />);

    await user.click(await screen.findByRole('button', { name: 'Ver detalhes de ES-4-N' }));
    expect(await screen.findByText('Não foi possível carregar o detalhe')).toBeVisible();
    expect(screen.getByRole('region', { name: 'Detalhe da turma' })).toHaveFocus();
    await user.click(screen.getByRole('button', { name: 'Tentar novamente' }));
    expect(await screen.findByText('Nenhuma oferta vinculada')).toBeVisible();
    expect(screen.getByRole('region', { name: 'Detalhe da turma' })).toHaveFocus();
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it('renomeia com a versão observada e exige recarga após conflito', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(listResponse())
      .mockResolvedValueOnce(detailResponse())
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ csrfToken: '11111111-1111-4111-8111-111111111111' })),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ id: group.id, name: 'Turma renomeada', version: 2 })),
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
      )
      .mockResolvedValueOnce(detailResponse({ name: 'Nome atual no servidor', version: 4 }));
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();
    render(<AdminAcademicStructureFeature />);

    await user.click(await screen.findByRole('button', { name: 'Ver detalhes de ES-4-N' }));
    const name = await screen.findByRole('textbox', { name: 'Nome da turma' });
    await user.clear(name);
    await user.type(name, '  Turma renomeada  ');
    await user.click(screen.getByRole('button', { name: 'Salvar nome' }));
    expect(await screen.findByText('Nome da turma atualizado.')).toBeVisible();
    expect(screen.getByText('Turma renomeada · NOTURNO')).toBeVisible();
    expect(fetchMock).toHaveBeenNthCalledWith(
      4,
      `/api/v1/admin/class-groups/${group.id}`,
      expect.objectContaining({
        method: 'PATCH',
        body: JSON.stringify({ name: 'Turma renomeada', expectedVersion: 1 }),
      }),
    );

    await user.clear(name);
    await user.type(name, 'Outra turma');
    await user.click(screen.getByRole('button', { name: 'Salvar nome' }));
    expect(
      await screen.findByText(
        'Os dados foram alterados por outra operação. Recarregue os dados, revise os valores e confirme novamente.',
      ),
    ).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Recarregar dados' }));
    await waitFor(() => {
      expect(screen.getByRole('textbox', { name: 'Nome da turma' })).toHaveValue(
        'Nome atual no servidor',
      );
    });
  });
});
