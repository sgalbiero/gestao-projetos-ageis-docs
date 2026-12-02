import { useCallback, useEffect, useState, type SyntheticEvent } from 'react';

import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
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
import type {
  ChargeTargetOptionsResponse,
  ScholarshipTargetOptionsResponse,
  TuitionCharge,
} from '@gestao/shared';

import {
  cancelCharge,
  confirmPayment,
  createCharge,
  grantScholarship,
  loadChargeTargets,
  loadFinanceCharges,
  loadScholarshipTargets,
  loadStudentCharges,
} from '../../services/finance-api.js';
import { userMessage } from '../../shared/errors/user-message.js';
import { ContentSection } from '../../shared/layout/ContentSection.js';
import { PageHeader } from '../../shared/layout/PageHeader.js';
import { StatusPanel } from '../../shared/states/StatusPanel.js';

const statusLabels: Record<TuitionCharge['status'], string> = {
  PENDING: 'Pendente',
  OVERDUE: 'Vencida',
  PAID: 'Paga',
  CANCELLED: 'Cancelada',
  SCHOLARSHIP_EXEMPT: 'Isenta por bolsa',
};

function ChargeTable({
  charges,
  onAction,
}: {
  charges: TuitionCharge[];
  onAction?: (charge: TuitionCharge, action: 'pay' | 'cancel') => void;
}) {
  return (
    <TableContainer sx={{ overflowX: 'auto' }}>
      <Table aria-label="Cobranças fictícias persistidas" size="small">
        <TableHead>
          <TableRow>
            <TableCell>Aluno</TableCell>
            <TableCell>Competência</TableCell>
            <TableCell>Vencimento</TableCell>
            <TableCell>Original</TableCell>
            <TableCell>Bolsa</TableCell>
            <TableCell>Final</TableCell>
            <TableCell>Situação</TableCell>
            {onAction && <TableCell align="right">Ações</TableCell>}
          </TableRow>
        </TableHead>
        <TableBody>
          {charges.map((charge) => (
            <TableRow key={charge.id}>
              <TableCell>{charge.studentName}</TableCell>
              <TableCell>{charge.referenceMonth}</TableCell>
              <TableCell>{charge.dueOn}</TableCell>
              <TableCell>R$ {charge.originalAmount}</TableCell>
              <TableCell>{charge.scholarshipPercentage}%</TableCell>
              <TableCell>R$ {charge.finalAmount}</TableCell>
              <TableCell>{statusLabels[charge.status]}</TableCell>
              {onAction && (
                <TableCell align="right">
                  <Stack
                    direction={{ xs: 'column', sm: 'row' }}
                    spacing={1}
                    sx={{ justifyContent: 'flex-end' }}
                  >
                    <Button
                      size="small"
                      disabled={!['PENDING', 'OVERDUE'].includes(charge.status)}
                      onClick={() => {
                        onAction(charge, 'pay');
                      }}
                    >
                      Confirmar pagamento
                    </Button>
                    <Button
                      size="small"
                      color="warning"
                      disabled={!['PENDING', 'OVERDUE'].includes(charge.status)}
                      onClick={() => {
                        onAction(charge, 'cancel');
                      }}
                    >
                      Cancelar
                    </Button>
                  </Stack>
                </TableCell>
              )}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

export function FinanceChargesFeature({ visible }: { visible: boolean }) {
  const [charges, setCharges] = useState<TuitionCharge[]>([]);
  const [targets, setTargets] = useState<ChargeTargetOptionsResponse>();
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const [feedback, setFeedback] = useState<string>();
  const [enrollmentId, setEnrollmentId] = useState('');
  const [referenceMonth, setReferenceMonth] = useState('');
  const [dueOn, setDueOn] = useState('');
  const [originalAmount, setOriginalAmount] = useState('');
  const [confirmation, setConfirmation] = useState<{
    charge: TuitionCharge;
    action: 'pay' | 'cancel';
  }>();
  const [cancellationReason, setCancellationReason] = useState('');

  const reload = useCallback(async () => {
    setLoading(true);
    setError(undefined);
    try {
      const [nextCharges, nextTargets] = await Promise.all([
        loadFinanceCharges(),
        loadChargeTargets(),
      ]);
      setCharges(nextCharges.items);
      setTargets(nextTargets);
    } catch (nextError) {
      setError(userMessage(nextError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (visible) {
      queueMicrotask(() => {
        void reload();
      });
    }
  }, [reload, visible]);

  if (!visible) return null;

  async function submitCharge(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(undefined);
    setFeedback(undefined);
    try {
      await createCharge(
        { enrollmentId, referenceMonth, dueOn, originalAmount },
        crypto.randomUUID(),
      );
      setFeedback('Cobrança fictícia criada e auditada.');
      setReferenceMonth('');
      setDueOn('');
      setOriginalAmount('');
      await reload();
    } catch (nextError) {
      setError(userMessage(nextError));
    } finally {
      setBusy(false);
    }
  }

  async function finalize() {
    if (!confirmation) return;
    setBusy(true);
    setError(undefined);
    try {
      if (confirmation.action === 'pay') {
        await confirmPayment(
          confirmation.charge.id,
          { expectedVersion: confirmation.charge.version },
          crypto.randomUUID(),
        );
        setFeedback('Pagamento fictício confirmado uma única vez.');
      } else {
        await cancelCharge(
          confirmation.charge.id,
          { expectedVersion: confirmation.charge.version, reason: cancellationReason },
          crypto.randomUUID(),
        );
        setFeedback('Cobrança cancelada com histórico preservado.');
      }
      setConfirmation(undefined);
      setCancellationReason('');
      await reload();
    } catch (nextError) {
      setError(userMessage(nextError));
      setConfirmation(undefined);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Stack spacing={3}>
      <PageHeader
        eyebrow="Área financeira"
        title="Mensalidades"
        description="Crie cobranças fictícias, confira bolsas aplicadas e confirme pagamentos manualmente."
      />
      {error && <Alert severity="error">{error}</Alert>}
      {feedback && <Alert severity="success">{feedback}</Alert>}
      <ContentSection
        title="Nova cobrança"
        description="Valor, competência e vencimento são informados pelo Financeiro; nenhum dado é inventado pelo sistema."
        accent
      >
        {loading && !targets ? (
          <StatusPanel state="loading" title="Carregando vínculos autorizados" />
        ) : (
          <Stack
            component="form"
            spacing={2}
            onSubmit={(event) => {
              void submitCharge(event);
            }}
          >
            <FormControl fullWidth required>
              <InputLabel id="charge-enrollment-label">Aluno e curso</InputLabel>
              <Select
                labelId="charge-enrollment-label"
                label="Aluno e curso"
                value={enrollmentId}
                onChange={(event) => {
                  setEnrollmentId(event.target.value);
                }}
              >
                {targets?.enrollments.map((item) => (
                  <MenuItem key={item.id} value={item.id}>
                    {item.studentName} · {item.courseCode}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                required
                fullWidth
                label="Competência"
                type="month"
                value={referenceMonth}
                onChange={(event) => {
                  setReferenceMonth(event.target.value);
                }}
                slotProps={{ inputLabel: { shrink: true } }}
              />
              <TextField
                required
                fullWidth
                label="Vencimento"
                type="date"
                value={dueOn}
                onChange={(event) => {
                  setDueOn(event.target.value);
                }}
                slotProps={{ inputLabel: { shrink: true } }}
              />
              <TextField
                required
                fullWidth
                label="Valor original"
                placeholder="1000.00"
                inputMode="decimal"
                value={originalAmount}
                onChange={(event) => {
                  setOriginalAmount(event.target.value);
                }}
                helperText="Use duas casas decimais, por exemplo 1000.00."
              />
            </Stack>
            <Button
              type="submit"
              variant="contained"
              disabled={
                busy ||
                !enrollmentId ||
                !referenceMonth ||
                !dueOn ||
                !/^\d+\.\d{2}$/.test(originalAmount)
              }
            >
              Criar cobrança
            </Button>
          </Stack>
        )}
      </ContentSection>
      <ContentSection
        title="Cobranças persistidas"
        description="Vencida é calculada pela data civil de São Paulo; estados finais não são reabertos."
      >
        {loading ? (
          <StatusPanel state="loading" title="Atualizando cobranças" />
        ) : charges.length === 0 ? (
          <StatusPanel
            state="empty"
            title="Nenhuma cobrança cadastrada"
            description="Crie a primeira cobrança usando o formulário acima."
          />
        ) : (
          <ChargeTable
            charges={charges}
            onAction={(charge, action) => {
              setConfirmation({ charge, action });
            }}
          />
        )}
      </ContentSection>
      <Dialog
        open={Boolean(confirmation)}
        onClose={() => {
          if (!busy) setConfirmation(undefined);
        }}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>
          {confirmation?.action === 'pay' ? 'Confirmar pagamento fictício?' : 'Cancelar cobrança?'}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <Typography>
              {confirmation?.charge.studentName} · {confirmation?.charge.referenceMonth} · R${' '}
              {confirmation?.charge.finalAmount}
            </Typography>
            {confirmation?.action === 'pay' ? (
              <Alert severity="warning">
                A confirmação é única e não possui estorno nesta fatia.
              </Alert>
            ) : (
              <TextField
                autoFocus
                required
                label="Justificativa"
                value={cancellationReason}
                onChange={(event) => {
                  setCancellationReason(event.target.value);
                }}
                slotProps={{ htmlInput: { minLength: 3, maxLength: 500 } }}
              />
            )}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => {
              setConfirmation(undefined);
            }}
            disabled={busy}
          >
            Voltar
          </Button>
          <Button
            variant="contained"
            color={confirmation?.action === 'cancel' ? 'warning' : 'primary'}
            disabled={
              busy || (confirmation?.action === 'cancel' && cancellationReason.trim().length < 3)
            }
            onClick={() => {
              void finalize();
            }}
          >
            Confirmar
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}

export function AdminScholarshipsFeature({ visible }: { visible: boolean }) {
  const [targets, setTargets] = useState<ScholarshipTargetOptionsResponse>();
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const [feedback, setFeedback] = useState<string>();
  const [scope, setScope] = useState<'COURSE' | 'CHARGE'>('COURSE');
  const [targetId, setTargetId] = useState('');
  const [percentage, setPercentage] = useState('');
  const [startsOn, setStartsOn] = useState('');
  const [endsOn, setEndsOn] = useState('');

  const reload = useCallback(async () => {
    setLoading(true);
    setError(undefined);
    try {
      setTargets(await loadScholarshipTargets());
    } catch (nextError) {
      setError(userMessage(nextError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (visible) {
      queueMicrotask(() => {
        void reload();
      });
    }
  }, [reload, visible]);
  if (!visible) return null;

  async function submit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(undefined);
    setFeedback(undefined);
    try {
      const numericPercentage = Number(percentage);
      if (scope === 'COURSE') {
        await grantScholarship(
          {
            scope,
            enrollmentId: targetId,
            percentage: numericPercentage,
            startsOn,
            endsOn: endsOn || null,
          },
          crypto.randomUUID(),
        );
      } else {
        const charge = targets?.charges.find((item) => item.id === targetId);
        if (!charge) throw new Error('Cobrança indisponível.');
        await grantScholarship(
          {
            scope,
            chargeId: targetId,
            percentage: numericPercentage,
            expectedVersion: charge.version,
          },
          crypto.randomUUID(),
        );
      }
      setFeedback(
        scope === 'COURSE'
          ? 'Bolsa por curso concedida para cobranças futuras dentro da vigência.'
          : 'Bolsa aplicada à mensalidade selecionada.',
      );
      setTargetId('');
      setPercentage('');
      await reload();
    } catch (nextError) {
      setError(userMessage(nextError));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Stack spacing={3}>
      <PageHeader
        eyebrow="Administração"
        title="Bolsas"
        description="Conceda a maior redução elegível por curso ou por mensalidade, sem acumulação."
      />
      {error && <Alert severity="error">{error}</Alert>}
      {feedback && <Alert severity="success">{feedback}</Alert>}
      <ContentSection
        title="Conceder bolsa"
        description="Bolsas por curso não recalculam cobranças existentes; bolsas por mensalidade atuam somente sobre cobrança aberta."
        accent
      >
        {loading && !targets ? (
          <StatusPanel state="loading" title="Carregando alvos autorizados" />
        ) : (
          <Stack
            component="form"
            spacing={2}
            onSubmit={(event) => {
              void submit(event);
            }}
          >
            <FormControl fullWidth>
              <InputLabel id="scholarship-scope-label">Alcance</InputLabel>
              <Select
                labelId="scholarship-scope-label"
                label="Alcance"
                value={scope}
                onChange={(event) => {
                  setScope(event.target.value);
                  setTargetId('');
                }}
              >
                <MenuItem value="COURSE">Curso do aluno</MenuItem>
                <MenuItem value="CHARGE">Mensalidade específica</MenuItem>
              </Select>
            </FormControl>
            <FormControl fullWidth required>
              <InputLabel id="scholarship-target-label">
                {scope === 'COURSE' ? 'Aluno e curso' : 'Cobrança aberta'}
              </InputLabel>
              <Select
                labelId="scholarship-target-label"
                label={scope === 'COURSE' ? 'Aluno e curso' : 'Cobrança aberta'}
                value={targetId}
                onChange={(event) => {
                  setTargetId(event.target.value);
                }}
              >
                {scope === 'COURSE'
                  ? targets?.enrollments.map((item) => (
                      <MenuItem key={item.id} value={item.id}>
                        {item.studentName} · {item.courseCode}
                      </MenuItem>
                    ))
                  : targets?.charges.map((item) => (
                      <MenuItem key={item.id} value={item.id}>
                        {item.studentName} · {item.referenceMonth} · R$ {item.originalAmount}
                      </MenuItem>
                    ))}
              </Select>
            </FormControl>
            <TextField
              required
              label="Percentual"
              type="number"
              value={percentage}
              onChange={(event) => {
                setPercentage(event.target.value);
              }}
              slotProps={{ htmlInput: { min: 1, max: 100, step: 1 } }}
              helperText="Informe um inteiro de 1 a 100%."
            />
            {scope === 'COURSE' && (
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <TextField
                  required
                  fullWidth
                  type="month"
                  label="Competência inicial"
                  value={startsOn}
                  onChange={(event) => {
                    setStartsOn(event.target.value);
                  }}
                  slotProps={{ inputLabel: { shrink: true } }}
                />
                <TextField
                  fullWidth
                  type="month"
                  label="Competência final (opcional)"
                  value={endsOn}
                  onChange={(event) => {
                    setEndsOn(event.target.value);
                  }}
                  slotProps={{ inputLabel: { shrink: true } }}
                />
              </Stack>
            )}
            <Button
              type="submit"
              variant="contained"
              disabled={
                busy ||
                !targetId ||
                Number(percentage) < 1 ||
                Number(percentage) > 100 ||
                (scope === 'COURSE' && !startsOn)
              }
            >
              Conceder bolsa
            </Button>
          </Stack>
        )}
      </ContentSection>
    </Stack>
  );
}

export function StudentChargesFeature({ visible }: { visible: boolean }) {
  const [charges, setCharges] = useState<TuitionCharge[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>();
  const reload = useCallback(async () => {
    setLoading(true);
    setError(undefined);
    try {
      setCharges(await loadStudentCharges());
    } catch (nextError) {
      setError(userMessage(nextError));
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    if (visible) {
      queueMicrotask(() => {
        void reload();
      });
    }
  }, [reload, visible]);
  if (!visible) return null;
  return (
    <Stack spacing={3}>
      <PageHeader
        eyebrow="Área do aluno"
        title="Mensalidades"
        description="Consulte somente suas cobranças fictícias, bolsas aplicadas e confirmações."
      />
      {error && (
        <StatusPanel
          state="error"
          title="Não foi possível carregar as mensalidades"
          description={error}
          actionLabel="Tentar novamente"
          onAction={() => {
            void reload();
          }}
        />
      )}
      {loading ? (
        <StatusPanel state="loading" title="Carregando mensalidades" />
      ) : charges.length === 0 ? (
        <StatusPanel state="empty" title="Nenhuma mensalidade disponível" />
      ) : (
        <ContentSection title="Histórico financeiro fictício">
          <ChargeTable charges={charges} />
        </ContentSection>
      )}
    </Stack>
  );
}
