import { type SyntheticEvent, useRef, useState } from 'react';

import {
  Alert,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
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
import {
  type AdminAccount,
  type AdminAccountListQuery,
  type AdminAccountListResponse,
} from '@gestao/shared';

import { type PasswordResetGrant } from '../../services/admin-students-api.js';
import { type Feedback } from '../../shared/feedback.js';
import { ContentSection } from '../../shared/layout/ContentSection.js';
import { StatusPanel } from '../../shared/states/StatusPanel.js';

const roleLabels = {
  ADMIN: 'Administrador',
  STUDENT: 'Aluno',
  PROFESSOR: 'Professor',
  COORDINATOR: 'Coordenador',
  FINANCE: 'Financeiro',
} as const;

interface AccountOperationsProps {
  accounts: AdminAccountListResponse | undefined;
  query: AdminAccountListQuery;
  loading: boolean;
  error: string | undefined;
  busy: { accountId: string; action: 'disable' | 'reset' } | undefined;
  feedback: Feedback | undefined;
  passwordReset: (PasswordResetGrant & { accountId: string }) | undefined;
  onQuery: (query: AdminAccountListQuery) => Promise<void>;
  onDisable: (account: AdminAccount) => Promise<void>;
  onReset: (account: AdminAccount) => Promise<void>;
}

export function RecentAccountOperations({
  accounts,
  query,
  loading,
  error,
  busy,
  feedback,
  passwordReset,
  onQuery,
  onDisable,
  onReset,
}: AccountOperationsProps) {
  const [search, setSearch] = useState(query.query ?? '');
  const [role, setRole] = useState(query.role ?? '');
  const [status, setStatus] = useState(query.status ?? '');
  const [confirmation, setConfirmation] = useState<{
    action: 'disable' | 'reset';
    account: AdminAccount;
  }>();
  const trigger = useRef<HTMLButtonElement | null>(null);

  function submitFilters(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = search.trim();
    if (trimmed.length === 1) return;
    void onQuery({
      page: 1,
      pageSize: query.pageSize,
      ...(trimmed ? { query: trimmed } : {}),
      ...(role ? { role: role as AdminAccountListQuery['role'] } : {}),
      ...(status ? { status: status as AdminAccountListQuery['status'] } : {}),
    });
  }

  function closeConfirmation() {
    setConfirmation(undefined);
    queueMicrotask(() => trigger.current?.focus());
  }

  async function confirm() {
    const current = confirmation;
    setConfirmation(undefined);
    if (!current) return;
    if (current.action === 'disable') await onDisable(current.account);
    else await onReset(current.account);
    queueMicrotask(() => trigger.current?.focus());
  }

  const lastPage = accounts ? Math.max(1, Math.ceil(accounts.total / accounts.pageSize)) : 1;

  return (
    <ContentSection
      title="Contas existentes"
      description="Encontre contas por nome, perfil ou situação e acesse somente as ações disponíveis."
    >
      <Stack spacing={2.5} aria-busy={loading || Boolean(busy)}>
        <Stack
          component="form"
          direction={{ xs: 'column', md: 'row' }}
          spacing={2}
          onSubmit={submitFilters}
        >
          <TextField
            label="Buscar nome ou login"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
            }}
            error={search.trim().length === 1}
            helperText={
              search.trim().length === 1 ? 'Digite ao menos 2 caracteres.' : 'Busca opcional.'
            }
            slotProps={{ htmlInput: { maxLength: 120 } }}
            fullWidth
          />
          <TextField
            select
            label="Papel"
            value={role}
            onChange={(event) => {
              setRole(event.target.value);
            }}
            sx={{ minWidth: 180 }}
          >
            <MenuItem value="">Todos</MenuItem>
            {Object.entries(roleLabels).map(([value, label]) => (
              <MenuItem key={value} value={value}>
                {label}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            label="Situação"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
            }}
            sx={{ minWidth: 180 }}
          >
            <MenuItem value="">Todas</MenuItem>
            <MenuItem value="ACTIVE">Ativa</MenuItem>
            <MenuItem value="DISABLED">Desabilitada</MenuItem>
          </TextField>
          <Button
            type="submit"
            variant="contained"
            disabled={loading || search.trim().length === 1}
          >
            Aplicar filtros
          </Button>
        </Stack>

        {feedback && <Alert severity={feedback.severity}>{feedback.message}</Alert>}
        {error ? (
          <StatusPanel
            state="error"
            title="Não foi possível carregar as contas"
            description={error}
            actionLabel="Tentar novamente"
            onAction={() => void onQuery(query)}
          />
        ) : loading && !accounts ? (
          <StatusPanel
            state="loading"
            title="Carregando contas"
            description="Consultando registros persistentes."
          />
        ) : !accounts?.items.length ? (
          <StatusPanel
            state="empty"
            title="Nenhuma conta encontrada"
            description="Revise a busca ou os filtros aplicados."
          />
        ) : (
          <>
            <TableContainer sx={{ overflowX: { xs: 'visible', md: 'auto' } }}>
              <Table
                aria-label="Contas administrativas"
                sx={{
                  minWidth: { xs: 0, md: 880 },
                  '& .MuiTableHead-root': { display: { xs: 'none', md: 'table-header-group' } },
                  '& .MuiTableRow-root': {
                    display: { xs: 'block', md: 'table-row' },
                    mb: { xs: 2, md: 0 },
                    p: { xs: 1.5, md: 0 },
                    border: { xs: 1, md: 0 },
                    borderColor: { xs: 'divider', md: 'transparent' },
                    borderRadius: { xs: 2, md: 0 },
                  },
                  '& .MuiTableCell-root': {
                    display: { xs: 'grid', md: 'table-cell' },
                    gridTemplateColumns: { xs: 'minmax(105px, .7fr) minmax(0, 1.3fr)' },
                    gap: { xs: 2, md: 0 },
                    px: { xs: 0, md: 2 },
                    py: { xs: 0.75, md: 2 },
                    borderBottom: { xs: 0, md: 1 },
                    textAlign: { xs: 'left', md: 'inherit' },
                    '&::before': {
                      display: { xs: 'block', md: 'none' },
                      content: 'attr(data-label)',
                      fontWeight: 700,
                      color: 'text.secondary',
                    },
                  },
                }}
              >
                <TableHead>
                  <TableRow>
                    <TableCell>Nome</TableCell>
                    <TableCell>Login fictício</TableCell>
                    <TableCell>Papel</TableCell>
                    <TableCell>Situação</TableCell>
                    <TableCell align="right">Ações</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {accounts.items.map((account) => {
                    const active = account.status === 'ACTIVE';
                    const rowBusy = busy?.accountId === account.id;
                    return (
                      <TableRow key={account.id}>
                        <TableCell data-label="Nome">{account.name}</TableCell>
                        <TableCell data-label="Login">{account.login}</TableCell>
                        <TableCell data-label="Papel">{roleLabels[account.role]}</TableCell>
                        <TableCell data-label="Situação">
                          <Chip
                            label={active ? 'Ativa' : 'Desabilitada'}
                            size="small"
                            color={active ? 'success' : 'default'}
                            variant="outlined"
                          />
                        </TableCell>
                        <TableCell data-label="Ações" align="right">
                          <Stack direction="row" spacing={1} sx={{ justifyContent: 'flex-end' }}>
                            <Button
                              ref={
                                confirmation?.account.id === account.id &&
                                confirmation.action === 'reset'
                                  ? trigger
                                  : undefined
                              }
                              size="small"
                              disabled={!active || Boolean(busy)}
                              onClick={(event) => {
                                trigger.current = event.currentTarget;
                                setConfirmation({ action: 'reset', account });
                              }}
                            >
                              {rowBusy && busy.action === 'reset'
                                ? 'Gerando…'
                                : `Gerar reset de ${account.name}`}
                            </Button>
                            <Button
                              color="error"
                              size="small"
                              disabled={!active || Boolean(busy)}
                              onClick={(event) => {
                                trigger.current = event.currentTarget;
                                setConfirmation({ action: 'disable', account });
                              }}
                            >
                              {rowBusy && busy.action === 'disable'
                                ? 'Desabilitando…'
                                : `Desabilitar ${account.name}`}
                            </Button>
                          </Stack>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={2}
              sx={{ alignItems: 'center', justifyContent: 'space-between' }}
            >
              <Typography variant="body2">
                Página {accounts.page} de {lastPage} · {accounts.total} conta(s)
              </Typography>
              <Stack direction="row" spacing={1}>
                <Button
                  disabled={loading || accounts.page <= 1}
                  onClick={() => void onQuery({ ...query, page: accounts.page - 1 })}
                >
                  Anterior
                </Button>
                <Button
                  disabled={loading || accounts.page >= lastPage}
                  onClick={() => void onQuery({ ...query, page: accounts.page + 1 })}
                >
                  Próxima
                </Button>
              </Stack>
            </Stack>
          </>
        )}

        {passwordReset && (
          <TextField
            label="Token de reset — exibição única"
            value={passwordReset.token}
            helperText={`Expira em ${new Date(passwordReset.expiresAt).toLocaleString('pt-BR')}. Entregue somente pelo canal externo autorizado.`}
            slotProps={{ htmlInput: { readOnly: true } }}
            fullWidth
          />
        )}
      </Stack>

      <Dialog
        open={Boolean(confirmation)}
        onClose={closeConfirmation}
        aria-labelledby="account-operation-title"
      >
        <DialogTitle id="account-operation-title">
          {confirmation?.action === 'disable' ? 'Desabilitar esta conta?' : 'Gerar reset de senha?'}
        </DialogTitle>
        <DialogContent>
          <Typography>
            {confirmation?.action === 'disable'
              ? 'A conta perderá acesso e todas as sessões serão revogadas.'
              : 'O token será mostrado uma única vez e deverá ser entregue fora do sistema.'}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={closeConfirmation}>Cancelar</Button>
          <Button
            color={confirmation?.action === 'disable' ? 'error' : 'primary'}
            variant="contained"
            onClick={() => void confirm()}
          >
            {confirmation?.action === 'disable' ? 'Confirmar desabilitação' : 'Confirmar reset'}
          </Button>
        </DialogActions>
      </Dialog>
    </ContentSection>
  );
}
