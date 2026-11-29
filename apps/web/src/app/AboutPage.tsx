import { Alert, Stack, Typography } from '@mui/material';

import { ContentSection } from '../shared/layout/ContentSection.js';
import { PageHeader } from '../shared/layout/PageHeader.js';

export function AboutPage() {
  return (
    <Stack spacing={3}>
      <PageHeader
        eyebrow="Informações institucionais"
        title="Sobre o piloto"
        description="Conheça o alcance atual desta fundação da Plataforma Estudantil."
      />
      <ContentSection title="Ambiente acadêmico controlado" accent>
        <Stack spacing={2}>
          <Typography>
            Esta versão representa a primeira fatia funcional de acesso e consultas da plataforma.
          </Typography>
          <Alert severity="info">
            O ambiente utiliza somente dados fictícios e não possui liberação externa.
          </Alert>
        </Stack>
      </ContentSection>
    </Stack>
  );
}
