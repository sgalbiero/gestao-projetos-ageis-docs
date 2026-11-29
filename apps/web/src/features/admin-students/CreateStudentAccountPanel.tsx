import { type SyntheticEvent } from 'react';

import { Alert, Box, Button, Divider, Stack, TextField, Typography } from '@mui/material';
import { type AdminCatalogOptionsResponse, type CreateStudentAccountRequest } from '@gestao/shared';

import { ContentSection } from '../../shared/layout/ContentSection.js';
import { formValue } from '../../shared/forms/form-data.js';
import { type Feedback } from '../../shared/feedback.js';
import { StatusPanel } from '../../shared/states/StatusPanel.js';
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
    <Box component="form" onSubmit={(event) => void submit(event)} aria-busy={createBusy}>
      <ContentSection
        title="Criar conta de aluno"
        description="Cadastre a conta e o vínculo acadêmico inicial usando opções ativas do catálogo."
      >
        <Stack spacing={3}>
          {feedback && <Alert severity={feedback.severity}>{feedback.message}</Alert>}
          {catalogLoading && (
            <StatusPanel
              state="loading"
              title="Carregando catálogo"
              description="Buscando cursos e períodos ativos para este cadastro."
            />
          )}
          {catalogError && (
            <StatusPanel
              state="error"
              title="Não foi possível carregar cursos e períodos."
              description="Tente novamente antes de preencher o vínculo acadêmico."
              actionLabel="Tentar novamente"
              onAction={() => {
                void onRetryCatalog();
              }}
            />
          )}
          {!catalogLoading &&
            !catalogError &&
            catalog &&
            (catalog.courses.length === 0 || catalog.periods.length === 0) && (
              <StatusPanel
                state="empty"
                title="Não há curso e período ativos disponíveis para o cadastro."
                description="O cadastro permanece indisponível até que o catálogo tenha ambas as opções."
              />
            )}
          <Box>
            <Typography variant="h3" component="h3">
              Dados da conta
            </Typography>
            <Typography color="text.secondary" variant="body2" sx={{ mt: 0.5 }}>
              Informe somente dados fictícios autorizados para o piloto.
            </Typography>
          </Box>
          <Box
            sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2.5 }}
          >
            <TextField required name="name" label="Nome" />
            <TextField required name="studentLogin" label="Login fictício" />
            <TextField
              required
              type="password"
              name="temporaryPassword"
              label="Senha temporária"
              helperText="Use no mínimo 12 caracteres."
              slotProps={{ htmlInput: { minLength: 12 } }}
              sx={{ gridColumn: { md: '1 / -1' } }}
            />
          </Box>
          <Divider />
          <Box>
            <Typography variant="h3" component="h3">
              Vínculo acadêmico
            </Typography>
            <Typography color="text.secondary" variant="body2" sx={{ mt: 0.5 }}>
              Curso e período são selecionados de forma independente conforme o catálogo aprovado.
            </Typography>
          </Box>
          <Box
            sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2.5 }}
          >
            <CoursePeriodFields
              catalog={catalog}
              disabled={catalogLoading || Boolean(catalogError)}
            />
          </Box>
          <Stack direction="row" sx={{ justifyContent: 'flex-end' }}>
            <Button
              disabled={createBusy || catalogUnavailable}
              type="submit"
              variant="contained"
              sx={{ width: { xs: '100%', sm: 'auto' } }}
            >
              {createBusy ? 'Criando…' : 'Criar aluno'}
            </Button>
          </Stack>
        </Stack>
      </ContentSection>
    </Box>
  );
}
