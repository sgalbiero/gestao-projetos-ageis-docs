import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ProfessorClassesResponse } from '@gestao/shared';

import { AcademicEntryPanel } from '../src/features/professor-classes/AcademicEntryPanel.js';
import { InterdisciplinaryGradePanel } from '../src/features/professor-classes/InterdisciplinaryGradePanel.js';
import { ProfessorClassesPanel } from '../src/features/professor-classes/ProfessorClassesPanel.js';
import { resetHttpClientState } from '../src/services/http-client.js';

const classGroup: ProfessorClassesResponse[number] = {
  id: '22222222-2222-4222-8222-222222222222',
  code: 'QA-1',
  name: 'Turma QA',
  shift: 'NOTURNO',
  course: {
    id: '33333333-3333-4333-8333-333333333333',
    code: 'QA',
    name: 'Curso QA',
  },
  period: {
    id: '44444444-4444-4444-8444-444444444444',
    code: '1',
    name: '1º período',
  },
  interdisciplinaryGrades: [],
  subjects: [
    {
      id: '55555555-5555-4555-8555-555555555555',
      offeringId: '66666666-6666-4666-8666-666666666666',
      code: 'QA-DIS',
      name: 'Disciplina QA',
      schedules: [],
      grades: [
        {
          enrollmentId: '77777777-7777-4777-8777-777777777777',
          component: 'STAGE_1',
          score: 20,
          examDate: '2026-11-29',
          status: 'PUBLISHED',
          version: 3,
        },
      ],
      attendanceMeetings: [],
    },
  ],
  students: [
    {
      id: '88888888-8888-4888-8888-888888888888',
      enrollmentId: '77777777-7777-4777-8777-777777777777',
      name: 'Aluna QA',
    },
  ],
};

describe('concorrência dos lançamentos acadêmicos', () => {
  afterEach(() => {
    cleanup();
    resetHttpClientState();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('envia a versão observada e exige revisão manual depois de conflito', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(JSON.stringify({ csrfToken: 'c'.repeat(43) })))
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            error: {
              code: 'VERSION_CONFLICT',
              message: 'Não foi possível processar a solicitação.',
              correlationId: '99999999-9999-4999-8999-999999999999',
            },
          }),
          { status: 409 },
        ),
      );
    vi.stubGlobal('fetch', fetchMock);
    const onRefresh = vi.fn(() => Promise.resolve());
    const user = userEvent.setup();
    const subject = classGroup.subjects[0];
    if (!subject) throw new Error('Fixture acadêmico sem disciplina.');

    render(<AcademicEntryPanel classGroup={classGroup} subject={subject} onRefresh={onRefresh} />);

    expect(await screen.findByRole('spinbutton', { name: 'Nota (0 a 25)' })).toHaveValue(20);
    expect(screen.getByLabelText('Data da avaliação')).toHaveValue('2026-11-29');
    await user.click(screen.getByRole('button', { name: 'Publicar nota' }));
    await user.click(screen.getByRole('button', { name: 'Confirmar' }));

    const reload = await screen.findByRole('button', { name: 'Recarregar dados' });
    expect(reload).toHaveFocus();
    expect(
      screen.getByText(
        'Os dados foram alterados por outra operação. Recarregue os dados, revise os valores e confirme novamente.',
      ),
    ).toBeVisible();
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls[1]?.[1]?.body).toBe(
      JSON.stringify({
        enrollmentId: '77777777-7777-4777-8777-777777777777',
        component: 'STAGE_1',
        score: 20,
        examDate: '2026-11-29',
        publish: true,
        expectedVersion: 3,
      }),
    );

    await user.click(reload);
    await waitFor(() => {
      expect(onRefresh).toHaveBeenCalledOnce();
      expect(screen.queryByRole('button', { name: 'Recarregar dados' })).not.toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Publicar nota' })).toHaveFocus();
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('renderiza um único formulário interdisciplinar por turma e usa a rota canônica', async () => {
    const baseSubject = classGroup.subjects[0];
    if (!baseSubject) throw new Error('Fixture acadêmico sem disciplina.');
    const coordinatorClass: ProfessorClassesResponse[number] = {
      ...classGroup,
      interdisciplinaryGrades: [
        {
          enrollmentId: '77777777-7777-4777-8777-777777777777',
          score: 8,
          examDate: '2026-11-29',
          status: 'PUBLISHED',
          version: 2,
        },
      ],
      subjects: [
        ...classGroup.subjects,
        {
          ...baseSubject,
          id: '99999999-9999-4999-8999-999999999999',
          offeringId: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
          code: 'QA-DIS-2',
          name: 'Outra disciplina QA',
          grades: [],
        },
      ],
    };
    const onRefresh = vi.fn(() => Promise.resolve());
    const { unmount } = render(
      <ProfessorClassesPanel
        classes={[coordinatorClass]}
        loading={false}
        error={undefined}
        onRefresh={onRefresh}
        role="COORDINATOR"
      />,
    );
    expect(screen.getAllByText('Publicar Prova F interdisciplinar')).toHaveLength(1);
    unmount();

    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(JSON.stringify({ csrfToken: 'c'.repeat(43) })))
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            error: {
              code: 'VERSION_CONFLICT',
              message: 'Não foi possível processar a solicitação.',
              correlationId: '99999999-9999-4999-8999-999999999999',
            },
          }),
          { status: 409 },
        ),
      );
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();
    render(<InterdisciplinaryGradePanel classGroup={coordinatorClass} onRefresh={onRefresh} />);
    await user.click(screen.getByRole('button', { name: 'Publicar nota' }));
    await user.click(screen.getByRole('button', { name: 'Confirmar' }));
    expect(await screen.findByRole('button', { name: 'Recarregar dados' })).toHaveFocus();
    expect(fetchMock.mock.calls[1]?.[0]).toBe(
      '/api/v1/academic/class-groups/22222222-2222-4222-8222-222222222222/interdisciplinary-grades',
    );
    expect(fetchMock.mock.calls[1]?.[1]?.body).toBe(
      JSON.stringify({
        enrollmentId: '77777777-7777-4777-8777-777777777777',
        score: 8,
        examDate: '2026-11-29',
        publish: true,
        expectedVersion: 2,
      }),
    );
    await user.click(screen.getByRole('button', { name: 'Recarregar dados' }));
    await waitFor(() => {
      expect(onRefresh).toHaveBeenCalledOnce();
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
