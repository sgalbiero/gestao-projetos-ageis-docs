import { type SyntheticEvent } from 'react';

import { Alert, Button, Paper, Stack, TextField, Typography } from '@mui/material';
import { type AdminCatalogOptionsResponse, type CreateStudentAccountRequest } from '@gestao/shared';

import { formValue } from '../../shared/forms/form-data.js';
import { type Feedback } from '../../shared/feedback.js';
import { CoursePeriodFields } from './CoursePeriodFields.js';

interface CreateStudentAccountPanelProps {
  catalog: AdminCatalogOptionsResponse | undefined;
  catalogError: string | undefined;
  catalogLoading: boolean;
  createBusy: boolean;
  feedback: Feedback | undefined;
  onCreate: (input: CreateStudentAccountRequest) => Promise<boolean>;
  onRetryCatalog: () => Promise<void>;
}

export function CreateStudentAccountPanel({
  catalog,
  catalogError,
  catalogLoading,
  createBusy,
  feedback,
  onCreate,
  onRetryCatalog,
}: CreateStudentAccountPanelProps) {
  const catalogUnavailable =
    catalogLoading || Boolean(catalogError) || !catalog?.courses.length || !catalog.periods.length;

  async function submit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const created = await onCreate({
      name: formValue(data, 'name'),
      login: formValue(data, 'studentLogin'),
      temporaryPassword: formValue(data, 'temporaryPassword'),
      courseId: formValue(data, 'courseId'),
      periodId: formValue(data, 'periodId'),
    });
    if (created) form.reset();
  }

  return (
    <Paper component="section" elevation={2} sx={{ p: 3 }}>
      <Stack
        spacing={2}
        component="form"
        onSubmit={(event) => void submit(event)}
        aria-busy={createBusy}
      >
        <Typography variant="h5">Criar conta de aluno</Typography>
        {feedback && <Alert severity={feedback.severity}>{feedback.message}</Alert>}
        {catalogLoading && <Typography role="status">Carregando cursos e períodos…</Typography>}
        {catalogError && (
          <Alert
            severity="error"
            action={
              <Button color="inherit" size="small" onClick={() => void onRetryCatalog()}>
                Tentar novamente
              </Button>
            }
          >
            Não foi possível carregar cursos e períodos.
          </Alert>
        )}
        {!catalogLoading &&
          !catalogError &&
          catalog &&
          (catalog.courses.length === 0 || catalog.periods.length === 0) && (
            <Alert severity="info">
              Não há curso e período ativos disponíveis para o cadastro.
            </Alert>
          )}
        <TextField required name="name" label="Nome" />
        <TextField required name="studentLogin" label="Login fictício" />
        <TextField
          required
          type="password"
          name="temporaryPassword"
          label="Senha temporária"
          slotProps={{ htmlInput: { minLength: 12 } }}
        />
        <CoursePeriodFields catalog={catalog} disabled={catalogLoading || Boolean(catalogError)} />
        <Button disabled={createBusy || catalogUnavailable} type="submit" variant="contained">
          {createBusy ? 'Criando…' : 'Criar aluno'}
        </Button>
      </Stack>
    </Paper>
  );
}
