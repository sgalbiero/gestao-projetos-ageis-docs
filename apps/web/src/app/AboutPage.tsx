import { Paper, Typography } from '@mui/material';

export function AboutPage() {
  return (
    <Paper component="section" elevation={2} sx={{ p: { xs: 3, md: 5 } }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Sobre o piloto
      </Typography>
      <Typography>
        Fundação local da primeira fatia de acesso, limitada a dados fictícios e sem liberação
        externa.
      </Typography>
    </Paper>
  );
}
