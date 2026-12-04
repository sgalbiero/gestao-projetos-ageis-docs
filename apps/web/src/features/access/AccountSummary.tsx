import {
  Alert,
  Box,
  Button,
  Chip,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  Typography,
} from '@mui/material';
import { type Identity } from '@gestao/shared';

import { PageHeader } from '../../shared/layout/PageHeader.js';
import { type Feedback } from '../../shared/feedback.js';

interface AccountSummaryProps {
  identity: Identity;
  accessBusy: boolean;
  logoutBusy: boolean;
  logoutError: string | undefined;
  feedback: Feedback | undefined;
  onLogout: () => Promise<void>;
  onRoleChange: (role: Identity['role']) => Promise<void>;
}

const roleNames = {
  ADMIN: 'Administrador',
  STUDENT: 'Aluno',
  PROFESSOR: 'Professor',
  COORDINATOR: 'Coordenador de curso',
  FINANCE: 'Financeiro',
} satisfies Record<Identity['role'], string>;

export function AccountSummary({
  identity,
  accessBusy,
  logoutBusy,
  logoutError,
  feedback,
  onLogout,
  onRoleChange,
}: AccountSummaryProps) {
  const roleName = roleNames[identity.role];
  const [firstName = identity.name] = identity.name.trim().split(/\s+/);

  return (
    <Stack spacing={3}>
      <PageHeader
        eyebrow="Visão geral"
        title={`Olá, ${firstName}`}
        description="Acompanhe as informações e ações disponíveis para o seu perfil."
      />
      <Paper component="section" variant="outlined" sx={{ p: { xs: 2.5, sm: 3 } }}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={2}
          sx={{ alignItems: { xs: 'stretch', sm: 'center' }, justifyContent: 'space-between' }}
        >
          <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
            <Box
              aria-hidden="true"
              sx={{
                display: 'grid',
                placeItems: 'center',
                width: 46,
                height: 46,
                flexShrink: 0,
                borderRadius: '50%',
                bgcolor: 'secondary.light',
                color: 'primary.dark',
                fontWeight: 900,
              }}
            >
              {identity.name.trim().charAt(0).toUpperCase()}
            </Box>
            <Box>
              <Typography sx={{ fontWeight: 800 }}>{identity.name}</Typography>
              <Chip
                label={roleName}
                size="small"
                color="primary"
                variant="outlined"
                sx={{ mt: 0.75 }}
              />
            </Box>
          </Stack>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
            {identity.roles.length > 1 && (
              <FormControl size="small" sx={{ minWidth: 210 }} disabled={accessBusy}>
                <InputLabel id="active-role-label">Perfil ativo</InputLabel>
                <Select
                  labelId="active-role-label"
                  label="Perfil ativo"
                  value={identity.role}
                  onChange={(event) => void onRoleChange(event.target.value)}
                >
                  {identity.roles.map((role) => (
                    <MenuItem key={role} value={role}>
                      {roleNames[role]}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}
            <Button variant="outlined" disabled={accessBusy} onClick={() => void onLogout()}>
              {logoutBusy ? 'Saindo…' : 'Sair da conta'}
            </Button>
          </Stack>
        </Stack>
      </Paper>
      {identity.roles.length > 1 && (
        <Alert severity="info">
          Esta conta possui mais de um perfil. Para acessar a Prova F, selecione “Coordenador de
          curso” em “Perfil ativo”; a plataforma abrirá a área correspondente automaticamente.
        </Alert>
      )}
      {feedback && <Alert severity={feedback.severity}>{feedback.message}</Alert>}
      {logoutError && <Alert severity="error">{logoutError}</Alert>}
    </Stack>
  );
}
