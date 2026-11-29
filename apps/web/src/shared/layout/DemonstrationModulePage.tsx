import { useId, useMemo, useState } from 'react';

import {
  Alert,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Snackbar,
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

import type { ModulePageDefinition } from '../../app/module-pages.js';
import { PageHeader } from './PageHeader.js';

export function DemonstrationModulePage(definition: ModulePageDefinition) {
  const filterLabelId = useId();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState(definition.filterOptions[0] ?? 'Todos');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [value, setValue] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const rows = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase('pt-BR');
    return definition.rows.filter((row, index) => {
      const matchesQuery =
        !normalized || row.join(' ').toLocaleLowerCase('pt-BR').includes(normalized);
      const matchesFilter =
        filter === definition.filterOptions[0] ||
        definition.filterValues?.[index] === filter ||
        row.some((cell) => cell.includes(filter));
      return matchesQuery && matchesFilter;
    });
  }, [definition, filter, query]);

  const numericValue = Number(value.replace(',', '.'));
  const validationError = !value.trim()
    ? 'Preencha este campo para continuar.'
    : definition.form.validation &&
        (!Number.isFinite(numericValue) ||
          numericValue < definition.form.validation.min ||
          numericValue > definition.form.validation.max)
      ? `Informe um valor entre ${String(definition.form.validation.min)} e ${String(definition.form.validation.max)}.`
      : undefined;

  function closeDialog() {
    setDialogOpen(false);
    setSubmitted(false);
    setValue('');
  }

  function confirm() {
    setSubmitted(true);
    if (validationError) return;
    closeDialog();
    setConfirmed(true);
  }

  return (
    <Stack spacing={3}>
      <PageHeader
        eyebrow={definition.eyebrow}
        title={definition.title}
        description={definition.description}
        action={
          <Button
            variant="contained"
            onClick={() => {
              setDialogOpen(true);
            }}
          >
            {definition.actionLabel}
          </Button>
        }
      />
      <Alert severity="info" icon={false}>
        <strong>Demonstração:</strong> os dados desta tela são sintéticos e as ações são apenas
        locais.
      </Alert>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr 1fr', lg: 'repeat(4, 1fr)' },
          gap: 2,
        }}
      >
        {definition.metrics.map((metric) => (
          <Paper
            key={metric.label}
            variant="outlined"
            sx={{
              p: { xs: 2, md: 2.5 },
              borderTop: 4,
              borderTopColor:
                metric.tone === 'warning'
                  ? 'warning.main'
                  : metric.tone === 'success'
                    ? 'success.main'
                    : 'secondary.main',
            }}
          >
            <Typography variant="body2" color="text.secondary">
              {metric.label}
            </Typography>
            <Typography variant="h4" sx={{ mt: 0.5 }}>
              {metric.value}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {metric.detail}
            </Typography>
          </Paper>
        ))}
      </Box>
      <Paper component="section" variant="outlined" sx={{ overflow: 'hidden' }}>
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={2}
          sx={{ p: { xs: 2, md: 3 }, alignItems: { md: 'center' } }}
        >
          <Box sx={{ flex: 1 }}>
            <Typography variant="h2">Visão detalhada</Typography>
            <Typography color="text.secondary">
              Use a busca e o filtro para explorar os registros de QA.
            </Typography>
          </Box>
          <TextField
            label="Buscar"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
            }}
            sx={{ maxWidth: { md: 300 } }}
          />
          <FormControl sx={{ minWidth: { md: 210 } }}>
            <InputLabel id={filterLabelId}>{definition.filterLabel}</InputLabel>
            <Select
              labelId={filterLabelId}
              label={definition.filterLabel}
              value={filter}
              onChange={(event) => {
                setFilter(event.target.value);
              }}
            >
              {definition.filterOptions.map((option) => (
                <MenuItem key={option} value={option}>
                  {option}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Stack>
        {rows.length === 0 ? (
          <Stack
            spacing={1.5}
            sx={{
              p: 5,
              alignItems: 'center',
              textAlign: 'center',
              borderTop: 1,
              borderColor: 'divider',
            }}
          >
            <Typography variant="h3">Nenhum resultado encontrado</Typography>
            <Typography color="text.secondary">
              Limpe a busca ou altere o filtro para ver outros registros.
            </Typography>
            <Button
              variant="outlined"
              onClick={() => {
                setQuery('');
                setFilter(definition.filterOptions[0] ?? 'Todos');
              }}
            >
              Limpar filtros
            </Button>
          </Stack>
        ) : (
          <TableContainer sx={{ borderTop: 1, borderColor: 'divider' }}>
            <Table aria-label={`Dados de demonstração: ${definition.title}`}>
              <TableHead>
                <TableRow>
                  {definition.columns.map((column) => (
                    <TableCell key={column} sx={{ fontWeight: 800, whiteSpace: 'nowrap' }}>
                      {column}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {rows.map((row) => (
                  <TableRow key={row.join('-')} hover>
                    {row.map((cell, index) => (
                      <TableCell key={`${cell}-${String(index)}`}>
                        <Stack
                          direction="row"
                          spacing={1}
                          sx={{
                            alignItems: 'center',
                            whiteSpace: index === 0 ? 'normal' : 'nowrap',
                          }}
                        >
                          {index === 3 && (
                            <Chip
                              size="small"
                              variant="outlined"
                              color={
                                /Atenção|Pendente|aberto|falta|análise|Revisar|Acompanhar/.test(
                                  cell,
                                )
                                  ? 'warning'
                                  : /Ativ|Sucesso|Confirm|Vigente|Em dia|Presença/.test(cell)
                                    ? 'success'
                                    : 'default'
                              }
                              label={cell}
                            />
                          )}
                          {index !== 3 && cell}
                        </Stack>
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>
      <Dialog open={dialogOpen} onClose={closeDialog} fullWidth maxWidth="sm">
        <DialogTitle>{definition.actionLabel}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <Alert severity="warning">
              Ação de demonstração, sem persistência ou operação externa.
            </Alert>
            <TextField
              autoFocus
              type={definition.form.validation ? 'number' : 'text'}
              label={definition.form.label}
              value={value}
              onChange={(event) => {
                setValue(event.target.value);
              }}
              slotProps={
                definition.form.validation
                  ? {
                      htmlInput: {
                        min: definition.form.validation.min,
                        max: definition.form.validation.max,
                      },
                    }
                  : undefined
              }
              error={submitted && Boolean(validationError)}
              helperText={submitted && validationError ? validationError : definition.form.helper}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={closeDialog}>Cancelar</Button>
          <Button variant="contained" onClick={confirm}>
            Confirmar demonstração
          </Button>
        </DialogActions>
      </Dialog>
      <Snackbar
        open={confirmed}
        autoHideDuration={4500}
        onClose={() => {
          setConfirmed(false);
        }}
        message="Ação demonstrativa concluída apenas nesta tela."
      />
    </Stack>
  );
}
