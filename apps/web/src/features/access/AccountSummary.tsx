import { Alert, Button, Paper, Stack, Typography } from '@mui/material';
import { type Identity } from '@gestao/shared';

import { type Feedback } from '../../shared/feedback.js';

interface AccountSummaryProps {
  identity: Identity;
  accessBusy: boolean;
  logoutBusy: boolean;
  logoutError: string | undefined;
  feedback: Feedback | undefined;
  onLogout: () => Promise<void>;
}

export function AccountSummary({
  identity,
  accessBusy,
  logoutBusy,
  logoutError,
  feedback,
  onLogout,
}: AccountSummaryProps) {
  return (
    <Paper component="section" elevation={2} sx={{ p: { xs: 3, md: 5 } }}>
      <Stack spacing={2}>
        <Typography variant="h4" component="h1">
          Olá, {identity.name}
        </Typography>
        <Typography color="text.secondary">Perfil: {identity.role}</Typography>
        {feedback && <Alert severity={feedback.severity}>{feedback.message}</Alert>}
        {logoutError && <Alert severity="error">{logoutError}</Alert>}
        <Button variant="outlined" disabled={accessBusy} onClick={() => void onLogout()}>
          {logoutBusy ? 'Saindo…' : 'Sair'}
        </Button>
      </Stack>
    </Paper>
  );
}
