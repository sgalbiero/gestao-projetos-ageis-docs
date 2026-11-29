import { useState } from 'react';

import {
  Alert,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';

import { type PasswordResetGrant } from '../../services/admin-students-api.js';
import { type Feedback } from '../../shared/feedback.js';
import { ContentSection } from '../../shared/layout/ContentSection.js';
import { StatusPanel } from '../../shared/states/StatusPanel.js';

interface RecentAccount {
  id: string;
  login: string;
  name: string;
  status: 'ACTIVE' | 'DISABLED';
  version: number;
}

interface RecentAccountOperationsProps {
  account: RecentAccount | undefined;
  busy: 'disable' | 'reset' | undefined;
  feedback: Feedback | undefined;
  passwordReset: PasswordResetGrant | undefined;
  onDisable: () => Promise<void>;
  onReset: () => Promise<void>;
}

export function RecentAccountOperations({
  account,
  busy,
  feedback,
  passwordReset,
  onDisable,
  onReset,
}: RecentAccountOperationsProps) {
  const [confirmation, setConfirmation] = useState<'disable' | 'reset'>();
  const active = account?.status === 'ACTIVE';

  async function confirm() {
    const action = confirmation;
    setConfirmation(undefined);
    if (action === 'disable') await onDisable();
    if (action === 'reset') await onReset();
  }

  return (
    <ContentSection
      title="Operações da conta recém-criada"
      description="A API ainda não oferece uma listagem de contas. As ações reais abaixo ficam disponíveis para a última conta criada nesta sessão."
    >
      <Stack spacing={2.5} aria-busy={Boolean(busy)}>
        {feedback && <Alert severity={feedback.severity}>{feedback.message}</Alert>}
        {!account ? (
          <StatusPanel
            state="empty"
            title="Nenhuma conta criada nesta sessão"
            description="Conclua o cadastro abaixo para desabilitar a conta ou gerar um reset administrativo."
          />
        ) : (
          <>
            <TableContainer sx={{ overflowX: 'auto' }}>
              <Table aria-label="Conta de aluno recém-criada" sx={{ minWidth: 680 }}>
                <TableHead>
                  <TableRow>
                    <TableCell>Aluno</TableCell>
                    <TableCell>Login fictício</TableCell>
                    <TableCell>Situação</TableCell>
                    <TableCell align="right">Ações</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  <TableRow>
                    <TableCell>{account.name}</TableCell>
                    <TableCell>{account.login}</TableCell>
                    <TableCell>
                      <Chip
                        label={active ? 'Ativa' : 'Desabilitada'}
                        size="small"
                        color={active ? 'success' : 'default'}
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Stack direction="row" spacing={1} sx={{ justifyContent: 'flex-end' }}>
                        <Button
                          disabled={!active || Boolean(busy)}
                          onClick={() => {
                            setConfirmation('reset');
                          }}
                        >
                          {busy === 'reset' ? 'Gerando…' : 'Gerar reset'}
                        </Button>
                        <Button
                          color="error"
                          disabled={!active || Boolean(busy)}
                          onClick={() => {
                            setConfirmation('disable');
                          }}
                        >
                          {busy === 'disable' ? 'Desabilitando…' : 'Desabilitar conta'}
                        </Button>
                      </Stack>
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </TableContainer>
            {passwordReset && (
              <Alert severity="warning">
                <Stack spacing={1.5}>
                  <Typography sx={{ fontWeight: 700 }}>
                    Token exibido uma única vez nesta tela
                  </Typography>
                  <Typography variant="body2">
                    Expira em {new Date(passwordReset.expiresAt).toLocaleString('pt-BR')}.
                  </Typography>
                  <TextField
                    label="Token de reset"
                    value={passwordReset.token}
                    slotProps={{ htmlInput: { readOnly: true } }}
                    multiline
                  />
                </Stack>
              </Alert>
            )}
          </>
        )}
      </Stack>
      {confirmation && (
        <Dialog
          open
          onClose={() => {
            setConfirmation(undefined);
          }}
          aria-labelledby="account-operation-title"
        >
          <DialogTitle id="account-operation-title">
            {confirmation === 'disable' ? 'Desabilitar esta conta?' : 'Gerar reset de senha?'}
          </DialogTitle>
          <DialogContent>
            <DialogContentText>
              {confirmation === 'disable'
                ? 'A conta perderá o acesso imediatamente e todas as sessões ativas serão revogadas.'
                : 'Um token temporário será exibido uma única vez e deverá ser entregue fora do sistema.'}
            </DialogContentText>
          </DialogContent>
          <DialogActions>
            <Button
              onClick={() => {
                setConfirmation(undefined);
              }}
            >
              Cancelar
            </Button>
            <Button
              autoFocus
              color={confirmation === 'disable' ? 'error' : 'primary'}
              variant="contained"
              onClick={() => {
                void confirm();
              }}
            >
              {confirmation === 'disable' ? 'Confirmar desabilitação' : 'Confirmar reset'}
            </Button>
          </DialogActions>
        </Dialog>
      )}
    </ContentSection>
  );
}
