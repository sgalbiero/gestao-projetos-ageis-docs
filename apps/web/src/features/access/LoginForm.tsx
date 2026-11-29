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
    <Paper
      component="section"
      variant="outlined"
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', lg: 'minmax(260px, 0.8fr) minmax(420px, 1.2fr)' },
        overflow: 'hidden',
        boxShadow: '0 18px 50px rgba(21, 57, 82, 0.1)',
      }}
    >
      <Stack
        spacing={4}
        sx={{
          display: { xs: 'none', lg: 'flex' },
          justifyContent: 'space-between',
          p: 5,
          bgcolor: 'primary.main',
          color: 'primary.contrastText',
        }}
      >
        <Box>
          <Box
            aria-hidden="true"
            sx={{
              display: 'grid',
              placeItems: 'center',
              width: 52,
              height: 52,
              mb: 4,
              borderRadius: 2.5,
              bgcolor: 'common.white',
              color: 'primary.main',
              fontWeight: 900,
            }}
          >
            PE
          </Box>
          <Typography variant="h2" component="p" color="inherit">
            Plataforma Estudantil
          </Typography>
          <Typography sx={{ mt: 1.5, color: 'rgba(255,255,255,0.72)' }}>
            Um ambiente institucional para os fluxos acadêmicos do piloto.
          </Typography>
        </Box>
        <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.66)' }}>
          Acesso restrito a contas autorizadas
        </Typography>
      </Stack>
      <Stack
        spacing={3}
        component="form"
        onSubmit={submit}
        aria-busy={busy}
        sx={{ p: { xs: 3, sm: 5, lg: 6 } }}
      >
        <Box>
          <Typography
            variant="overline"
            color="secondary.dark"
            sx={{ fontWeight: 800, letterSpacing: '0.1em' }}
          >
            Área segura
          </Typography>
          <Typography variant="h1" component="h1">
            Acesse sua conta
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 1 }}>
            Use somente as credenciais fictícias fornecidas para o piloto.
          </Typography>
        </Box>
        {error && <Alert severity="error">{error}</Alert>}
        <TextField label="Login" name="login" autoComplete="username" required />
        <TextField
          label="Senha"
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
        <Button disabled={busy} type="submit" variant="contained" size="large">
          {busy ? 'Entrando…' : 'Entrar'}
        </Button>
        <Typography variant="caption" color="text.secondary" sx={{ textAlign: 'center' }}>
          O sistema não possui autocadastro público.
        </Typography>
      </Stack>
    </Paper>
  );
}
