import { Box, Button, Card, CardActionArea, Chip, Stack, Typography } from '@mui/material';
import { type StudentSubjectsResponse } from '@gestao/shared';

import { ContentSection } from '../../shared/layout/ContentSection.js';
import { PageHeader } from '../../shared/layout/PageHeader.js';
import { StatusPanel } from '../../shared/states/StatusPanel.js';

interface StudentSubjectsPanelProps {
  subjects: StudentSubjectsResponse | undefined;
  loading: boolean;
  error: string | undefined;
  onRefresh: () => Promise<void>;
  onOpenSubject: (subject: StudentSubjectsResponse[number]) => void;
}

export function StudentSubjectsPanel({
  subjects,
  loading,
  error,
  onRefresh,
  onOpenSubject,
}: StudentSubjectsPanelProps) {
  return (
    <Stack spacing={3}>
      <PageHeader
        eyebrow="Área do aluno"
        title="Suas matérias"
        description="Consulte as disciplinas vinculadas ao seu período e abra cada uma para ver os detalhes disponíveis."
      />
      <ContentSection
        title="Disciplinas vinculadas"
        action={
          <Button disabled={loading} variant="outlined" onClick={() => void onRefresh()}>
            {loading ? 'Atualizando…' : 'Atualizar matérias'}
          </Button>
        }
      >
        <Stack spacing={2.5} aria-busy={loading || (subjects === undefined && !error)}>
          {(loading || (subjects === undefined && !error)) && (
            <StatusPanel
              state="loading"
              title="Carregando suas matérias"
              description="Aguarde enquanto buscamos seus vínculos acadêmicos."
            />
          )}
          {error && (
            <StatusPanel
              state="error"
              title="Não foi possível consultar suas disciplinas."
              description={error}
              actionLabel="Tentar novamente"
              onAction={() => {
                void onRefresh();
              }}
            />
          )}
          {!loading && !error && subjects?.length === 0 && (
            <StatusPanel
              state="empty"
              title="Nenhuma disciplina vinculada."
              description="Não há vínculos acadêmicos disponíveis para sua conta neste momento."
            />
          )}
          {!loading && !error && subjects && subjects.length > 0 && (
            <>
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={1}
                sx={{ alignItems: { xs: 'flex-start', sm: 'center' } }}
              >
                <Chip
                  label={`${String(subjects.length)} ${subjects.length === 1 ? 'matéria' : 'matérias'}`}
                  color="primary"
                  size="small"
                />
                <Typography variant="body2" color="text.secondary">
                  Selecione um card para consultar os detalhes disponíveis.
                </Typography>
              </Stack>
              <Box
                component="ul"
                aria-label="Matérias vinculadas"
                sx={{
                  display: 'grid',
                  gridTemplateColumns: 'minmax(0, 1fr)',
                  gap: 2,
                  p: 0,
                  m: 0,
                  listStyle: 'none',
                }}
              >
                {subjects.map((subject) => {
                  return (
                    <Box component="li" key={subject.offeringId} sx={{ listStyle: 'none' }}>
                      <Typography variant="overline" color="text.secondary">
                        Período letivo {subject.term.code}
                      </Typography>
                      <Card
                        variant="outlined"
                        sx={{
                          alignSelf: 'start',
                          borderColor: 'divider',
                        }}
                      >
                        <CardActionArea
                          aria-label={`Abrir ${subject.name}`}
                          onClick={() => {
                            onOpenSubject(subject);
                          }}
                          sx={{ p: 2.5, textAlign: 'left' }}
                        >
                          <Stack direction="row" spacing={2} sx={{ alignItems: 'flex-start' }}>
                            <Box
                              aria-hidden="true"
                              sx={{
                                display: 'grid',
                                placeItems: 'center',
                                width: 48,
                                height: 48,
                                flexShrink: 0,
                                borderRadius: 2,
                                bgcolor: 'secondary.light',
                                color: 'primary.dark',
                                fontWeight: 900,
                              }}
                            >
                              {subject.code.slice(0, 2).toUpperCase()}
                            </Box>
                            <Box sx={{ minWidth: 0, flex: 1 }}>
                              <Typography variant="h6" component="h3" sx={{ lineHeight: 1.3 }}>
                                {subject.name}
                              </Typography>
                              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                                {subject.code}
                              </Typography>
                              <Typography
                                variant="body2"
                                color="secondary.main"
                                sx={{ mt: 1.5, fontWeight: 800 }}
                              >
                                Ver detalhes, notas e faltas
                              </Typography>
                            </Box>
                            <Typography aria-hidden="true" color="text.secondary" sx={{ mt: 0.25 }}>
                              →
                            </Typography>
                          </Stack>
                        </CardActionArea>
                      </Card>
                    </Box>
                  );
                })}
              </Box>
            </>
          )}
        </Stack>
      </ContentSection>
    </Stack>
  );
}
