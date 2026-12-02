import { useCallback, useEffect, useRef, useState, type SyntheticEvent } from 'react';

import {
  Alert,
  Button,
  Chip,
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
  AdminClassGroupDetail,
  AdminClassGroupListQuery,
  AdminClassGroupListResponse,
} from '@gestao/shared';

import {
  loadAdminClassGroupDetail,
  loadAdminClassGroups,
  renameAdminClassGroup,
} from '../../services/admin-academic-api.js';
import { userMessage } from '../../shared/errors/user-message.js';
import { ContentSection } from '../../shared/layout/ContentSection.js';
import { PageHeader } from '../../shared/layout/PageHeader.js';
import { StatusPanel } from '../../shared/states/StatusPanel.js';

const INITIAL_QUERY: AdminClassGroupListQuery = { page: 1, pageSize: 20 };
const WEEKDAYS = [
  'domingo',
  'segunda-feira',
  'terça-feira',
  'quarta-feira',
  'quinta-feira',
  'sexta-feira',
  'sábado',
];

export function AdminAcademicStructureFeature() {
  const [query, setQuery] = useState(INITIAL_QUERY);
  const [search, setSearch] = useState('');
  const [result, setResult] = useState<AdminClassGroupListResponse>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>();
  const [selectedId, setSelectedId] = useState<string>();
  const [detail, setDetail] = useState<AdminClassGroupDetail>();
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string>();
  const [renameName, setRenameName] = useState('');
  const [renameLoading, setRenameLoading] = useState(false);
  const [renameError, setRenameError] = useState<string>();
  const [renameSuccess, setRenameSuccess] = useState<string>();
  const mounted = useRef(false);
  const request = useRef(0);
  const detailRequest = useRef(0);
  const detailRegion = useRef<HTMLDivElement>(null);
  const detailTrigger = useRef<HTMLButtonElement | null>(null);

  const load = useCallback(async (next: AdminClassGroupListQuery) => {
    const currentRequest = ++request.current;
    setQuery(next);
    setLoading(true);
    setError(undefined);
    try {
      const value = await loadAdminClassGroups(next);
      if (mounted.current && currentRequest === request.current) setResult(value);
    } catch (cause) {
      if (mounted.current && currentRequest === request.current) setError(userMessage(cause));
    } finally {
      if (mounted.current && currentRequest === request.current) setLoading(false);
    }
  }, []);

  const loadDetail = useCallback(async (classGroupId: string) => {
    const currentRequest = ++detailRequest.current;
    setSelectedId(classGroupId);
    setDetail(undefined);
    setDetailLoading(true);
    setDetailError(undefined);
    setRenameError(undefined);
    setRenameSuccess(undefined);
    try {
      const value = await loadAdminClassGroupDetail(classGroupId);
      if (mounted.current && currentRequest === detailRequest.current) {
        setDetail(value);
        setRenameName(value.name);
      }
    } catch (cause) {
      if (mounted.current && currentRequest === detailRequest.current) {
        setDetailError(userMessage(cause));
      }
    } finally {
      if (mounted.current && currentRequest === detailRequest.current) setDetailLoading(false);
    }
  }, []);

  useEffect(() => {
    mounted.current = true;
    queueMicrotask(() => void load(INITIAL_QUERY));
    return () => {
      mounted.current = false;
      request.current += 1;
      detailRequest.current += 1;
    };
  }, [load]);

  useEffect(() => {
    if (selectedId) detailRegion.current?.focus();
  }, [selectedId, detail, detailError]);

  function submit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalized = search.trim();
    if (normalized.length === 1) return;
    void load({ page: 1, pageSize: query.pageSize, ...(normalized ? { query: normalized } : {}) });
  }

  async function submitRename(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!detail) return;
    const name = renameName.trim();
    if (!name || name.length > 160 || name === detail.name) return;
    setRenameLoading(true);
    setRenameError(undefined);
    setRenameSuccess(undefined);
    try {
      const updated = await renameAdminClassGroup(detail.id, {
        name,
        expectedVersion: detail.version,
      });
      if (!mounted.current) return;
      setDetail((current) =>
        current ? { ...current, name: updated.name, version: updated.version } : current,
      );
      setResult((current) =>
        current
          ? {
              ...current,
              items: current.items.map((item) =>
                item.id === updated.id
                  ? { ...item, name: updated.name, version: updated.version }
                  : item,
              ),
            }
          : current,
      );
      setRenameName(updated.name);
      setRenameSuccess('Nome da turma atualizado.');
    } catch (cause) {
      if (mounted.current) setRenameError(userMessage(cause));
    } finally {
      if (mounted.current) setRenameLoading(false);
    }
  }

  const lastPage = result ? Math.max(1, Math.ceil(result.total / result.pageSize)) : 1;
  const noResults = Boolean(result?.items.length === 0 && query.query);

  return (
    <Stack spacing={3}>
      <PageHeader
        eyebrow="Administração"
        title="Estrutura acadêmica"
        description="Consulte as turmas persistidas e seus vínculos estruturais. O nome da turma pode ser atualizado com controle de versão."
      />
      <ContentSection
        title="Turmas"
        description="Instituição, curso, períodos e contagens são obtidos diretamente da base fictícia."
      >
        <Stack spacing={2.5}>
          <Stack
            component="form"
            direction={{ xs: 'column', sm: 'row' }}
            spacing={1.5}
            onSubmit={submit}
          >
            <TextField
              label="Buscar código ou nome"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
              }}
              error={search.trim().length === 1}
              helperText={
                search.trim().length === 1 ? 'Digite ao menos 2 caracteres ou limpe a busca.' : ' '
              }
              sx={{ flex: 1 }}
            />
            <Button
              type="submit"
              variant="contained"
              disabled={loading || search.trim().length === 1}
            >
              Buscar
            </Button>
            <Button
              type="button"
              disabled={loading || (!search && !query.query)}
              onClick={() => {
                setSearch('');
                void load(INITIAL_QUERY);
              }}
            >
              Limpar
            </Button>
          </Stack>

          {loading && !result && (
            <StatusPanel state="loading" title="Carregando estrutura acadêmica" />
          )}
          {error && (
            <StatusPanel
              state="error"
              title="Não foi possível carregar as turmas"
              description={error}
              actionLabel="Tentar novamente"
              onAction={() => {
                void load(query);
              }}
            />
          )}
          {!loading && !error && result?.items.length === 0 && (
            <StatusPanel
              state="empty"
              title={noResults ? 'Nenhuma turma corresponde à busca' : 'Nenhuma turma cadastrada'}
              description={
                noResults
                  ? 'Limpe a busca ou use outro código ou nome.'
                  : 'A consulta foi concluída sem registros.'
              }
              {...(noResults
                ? {
                    actionLabel: 'Limpar busca',
                    onAction: () => {
                      setSearch('');
                      void load(INITIAL_QUERY);
                    },
                  }
                : {})}
            />
          )}
          {result && result.items.length > 0 && (
            <>
              <TableContainer sx={{ overflowX: 'auto' }}>
                <Table aria-label="Turmas da estrutura acadêmica">
                  <TableHead>
                    <TableRow>
                      <TableCell>Turma</TableCell>
                      <TableCell>Curso e instituição</TableCell>
                      <TableCell>Períodos</TableCell>
                      <TableCell align="right">Matrículas</TableCell>
                      <TableCell align="right">Ofertas</TableCell>
                      <TableCell>Situação</TableCell>
                      <TableCell align="right">Detalhes</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {result.items.map((item) => (
                      <TableRow key={item.id} hover>
                        <TableCell>
                          <Typography sx={{ fontWeight: 700 }}>{item.code}</Typography>
                          <Typography variant="body2" color="text.secondary">
                            {item.name} · {item.shift}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography>
                            {item.course.code} · {item.course.name}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {item.institution
                              ? `${item.institution.code} · ${item.institution.name}`
                              : 'Instituição não vinculada'}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography>
                            {item.period.code} · {item.period.name}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            Letivo {item.term.code}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">{item.enrollmentCount}</TableCell>
                        <TableCell align="right">{item.offeringCount}</TableCell>
                        <TableCell>
                          <Chip
                            size="small"
                            color={item.active ? 'success' : 'default'}
                            variant="outlined"
                            label={item.active ? 'Ativa' : 'Inativa'}
                          />
                        </TableCell>
                        <TableCell align="right">
                          <Button
                            size="small"
                            onClick={(event) => {
                              detailTrigger.current = event.currentTarget;
                              void loadDetail(item.id);
                            }}
                          >
                            Ver detalhes de {item.code}
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={1.5}
                sx={{ alignItems: { sm: 'center' }, justifyContent: 'space-between' }}
              >
                <Typography variant="body2">
                  Página {result.page} de {lastPage} · {result.total} turma(s)
                </Typography>
                <Stack direction="row" spacing={1}>
                  <Button
                    disabled={loading || result.page <= 1}
                    onClick={() => void load({ ...query, page: result.page - 1 })}
                  >
                    Anterior
                  </Button>
                  <Button
                    disabled={loading || result.page >= lastPage}
                    onClick={() => void load({ ...query, page: result.page + 1 })}
                  >
                    Próxima
                  </Button>
                </Stack>
              </Stack>
            </>
          )}
        </Stack>
      </ContentSection>
      {selectedId && (
        <Stack ref={detailRegion} role="region" aria-label="Detalhe da turma" tabIndex={-1}>
          <ContentSection
            title="Detalhe da turma"
            description="Disciplinas, ofertas, horários e vínculos docentes persistidos. Somente o nome da turma pode ser alterado."
            action={
              <Button
                onClick={() => {
                  setSelectedId(undefined);
                  setDetail(undefined);
                  setDetailError(undefined);
                  setRenameError(undefined);
                  setRenameSuccess(undefined);
                  queueMicrotask(() => detailTrigger.current?.focus());
                }}
              >
                Fechar detalhe
              </Button>
            }
          >
            {detailLoading && <StatusPanel state="loading" title="Carregando detalhe da turma" />}
            {detailError && (
              <StatusPanel
                state="error"
                title="Não foi possível carregar o detalhe"
                description={detailError}
                actionLabel="Tentar novamente"
                onAction={() => void loadDetail(selectedId)}
              />
            )}
            {detail && !detailLoading && !detailError && (
              <Stack spacing={2.5}>
                <Typography variant="h3" component="h3">
                  {detail.code} · {detail.name}
                </Typography>
                <Typography color="text.secondary">
                  {detail.course.code} · {detail.course.name} · {detail.period.name} · letivo{' '}
                  {detail.term.code}
                </Typography>
                <Stack
                  component="form"
                  spacing={1.5}
                  onSubmit={(event) => void submitRename(event)}
                  aria-label="Renomear turma"
                >
                  <TextField
                    label="Nome da turma"
                    value={renameName}
                    onChange={(event) => {
                      setRenameName(event.target.value);
                      setRenameError(undefined);
                      setRenameSuccess(undefined);
                    }}
                    error={!renameName.trim() || renameName.trim().length > 160}
                    helperText={`${String(renameName.trim().length)}/160 caracteres`}
                    slotProps={{ htmlInput: { maxLength: 160 } }}
                    disabled={renameLoading}
                  />
                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                    <Button
                      type="submit"
                      variant="contained"
                      disabled={
                        renameLoading ||
                        !renameName.trim() ||
                        renameName.trim().length > 160 ||
                        renameName.trim() === detail.name
                      }
                    >
                      {renameLoading ? 'Salvando…' : 'Salvar nome'}
                    </Button>
                    {renameError && (
                      <Button type="button" onClick={() => void loadDetail(detail.id)}>
                        Recarregar dados
                      </Button>
                    )}
                  </Stack>
                  {renameError && <Alert severity="error">{renameError}</Alert>}
                  {renameSuccess && (
                    <Alert severity="success" role="status">
                      {renameSuccess}
                    </Alert>
                  )}
                </Stack>
                {detail.offerings.length === 0 ? (
                  <StatusPanel
                    state="empty"
                    title="Nenhuma oferta vinculada"
                    description="A turma existe, mas não possui disciplinas ofertadas."
                  />
                ) : (
                  <TableContainer sx={{ overflowX: 'auto' }}>
                    <Table aria-label={`Ofertas e vínculos de ${detail.code}`}>
                      <TableHead>
                        <TableRow>
                          <TableCell>Disciplina</TableCell>
                          <TableCell>Horários</TableCell>
                          <TableCell>Docentes</TableCell>
                          <TableCell>Situação</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {detail.offerings.map((offering) => (
                          <TableRow key={offering.id}>
                            <TableCell>
                              <Typography sx={{ fontWeight: 700 }}>
                                {offering.subject.code}
                              </Typography>
                              <Typography variant="body2">{offering.subject.name}</Typography>
                            </TableCell>
                            <TableCell>
                              {offering.schedules.length === 0
                                ? 'Sem horários'
                                : offering.schedules.map((schedule) => (
                                    <Typography
                                      variant="body2"
                                      key={`${String(schedule.weekday)}-${schedule.startsAt}`}
                                    >
                                      {WEEKDAYS[schedule.weekday - 1]} · {schedule.startsAt}–
                                      {schedule.endsAt}
                                    </Typography>
                                  ))}
                            </TableCell>
                            <TableCell>
                              {offering.professorAssignments.length === 0
                                ? 'Sem vínculo docente'
                                : offering.professorAssignments.map((assignment) => (
                                    <Typography variant="body2" key={assignment.id}>
                                      {assignment.professor.name} ·{' '}
                                      {assignment.active ? 'ativo' : 'inativo'}
                                    </Typography>
                                  ))}
                            </TableCell>
                            <TableCell>
                              <Chip
                                size="small"
                                variant="outlined"
                                color={
                                  offering.active && offering.subject.active ? 'success' : 'default'
                                }
                                label={
                                  offering.active && offering.subject.active ? 'Ativa' : 'Inativa'
                                }
                              />
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                )}
              </Stack>
            )}
          </ContentSection>
        </Stack>
      )}
    </Stack>
  );
}
