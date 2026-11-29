import { type SyntheticEvent } from 'react';

import { Alert, Box, Button, Stack, TextField, Typography } from '@mui/material';

import { ContentSection } from '../../shared/layout/ContentSection.js';
import { formValue } from '../../shared/forms/form-data.js';
import { type Feedback } from '../../shared/feedback.js';

interface PasswordChangeFormProps {
  busy: boolean;
  disabled: boolean;
  feedback: Feedback | undefined;
  onSubmit: (currentPassword: string, newPassword: string) => Promise<void>;
}

export function PasswordChangeForm({
  busy,
  disabled,
  feedback,
  onSubmit,
}: PasswordChangeFormProps) {
  function submit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    void onSubmit(formValue(data, 'currentPassword'), formValue(data, 'newPassword'));
  }

  return (
    <Box component="form" onSubmit={submit} aria-busy={busy}>
      <ContentSection
        title="Troca obrigatória de senha"
        description="Atualize sua credencial antes de acessar os demais recursos da plataforma."
        accent
      >
        <Stack spacing={2.5}>
          {feedback && <Alert severity={feedback.severity}>{feedback.message}</Alert>}
          <TextField
            required
            type="password"
            name="currentPassword"
            label="Senha atual"
            autoComplete="current-password"
          />
          <TextField
            required
            type="password"
            name="newPassword"
            label="Nova senha (mínimo 12 caracteres)"
            autoComplete="new-password"
            slotProps={{ htmlInput: { minLength: 12 } }}
          />
          <Button disabled={disabled} type="submit" variant="contained">
            {busy ? 'Atualizando…' : 'Atualizar senha'}
          </Button>
          <Typography variant="caption" color="text.secondary">
            A nova senha deve ter no mínimo 12 caracteres.
          </Typography>
        </Stack>
      </ContentSection>
    </Box>
  );
}
