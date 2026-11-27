import { type SyntheticEvent } from 'react';

import { Alert, Box, Button, Paper, Stack, TextField, Typography } from '@mui/material';

import { formValue } from '../../shared/forms/form-data.js';

interface LoginFormProps {
  busy: boolean;
  error: string | undefined;
  onSubmit: (login: string, password: string) => Promise<void>;
}

export function LoginForm({ busy, error, onSubmit }: LoginFormProps) {
  function submit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    void onSubmit(formValue(data, 'login'), formValue(data, 'password'));
  }

  return (
    <Paper component="section" elevation={2} sx={{ p: { xs: 3, md: 5 } }}>
      <Stack spacing={3} component="form" onSubmit={submit} aria-busy={busy}>
        <Box>
          <Typography variant="h4" component="h1" gutterBottom>
            Acesse sua conta
          </Typography>
          <Typography color="text.secondary">
            Use somente as credenciais fictícias fornecidas para o piloto.
          </Typography>
        </Box>
        {error && <Alert severity="error">{error}</Alert>}
        <TextField label="Login" name="login" autoComplete="username" required fullWidth />
        <TextField
          label="Senha"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          fullWidth
        />
        <Button disabled={busy} type="submit" variant="contained" size="large">
          {busy ? 'Entrando…' : 'Entrar'}
        </Button>
      </Stack>
    </Paper>
  );
}
