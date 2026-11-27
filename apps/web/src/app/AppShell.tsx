import { type ReactNode } from 'react';

import {
  AppBar,
  Button,
  Container,
  CssBaseline,
  ThemeProvider,
  Toolbar,
  Typography,
} from '@mui/material';

import { theme } from './theme.js';

export type Page = 'access' | 'about';

interface AppShellProps {
  children: ReactNode;
  onNavigate: (page: Page) => void;
}

export function AppShell({ children, onNavigate }: AppShellProps) {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AppBar position="static">
        <Toolbar sx={{ gap: 2 }}>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Plataforma Estudantil
          </Typography>
          <Button
            color="inherit"
            onClick={() => {
              onNavigate('access');
            }}
          >
            Acesso
          </Button>
          <Button
            color="inherit"
            onClick={() => {
              onNavigate('about');
            }}
          >
            Sobre
          </Button>
        </Toolbar>
      </AppBar>
      <Container component="main" maxWidth="sm" sx={{ py: { xs: 4, md: 8 } }}>
        {children}
      </Container>
    </ThemeProvider>
  );
}
