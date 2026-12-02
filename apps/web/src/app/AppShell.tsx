import { type ReactNode, useEffect, useRef, useState } from 'react';

import {
  AppBar,
  Box,
  Button,
  Chip,
  Container,
  CssBaseline,
  Divider,
  Drawer,
  List,
  ListItemButton,
  ListItemText,
  Stack,
  ThemeProvider,
  Toolbar,
  Typography,
} from '@mui/material';
import { type Identity } from '@gestao/shared';

import { layoutTokens, theme } from './theme.js';

export type Page =
  | 'access'
  | 'subjects'
  | 'subject-detail'
  | 'student-results'
  | 'student-attendance'
  | 'student-notices'
  | 'student-billing'
  | 'classes'
  | 'professor-grades'
  | 'professor-attendance'
  | 'coordinator-courses'
  | 'coordinator-results'
  | 'coordinator-interdisciplinary'
  | 'admin-accounts'
  | 'admin-academic'
  | 'admin-reports'
  | 'admin-scholarships'
  | 'finance-billing'
  | 'finance-scholarships'
  | 'finance-reports'
  | 'about';

interface AppShellProps {
  children: ReactNode;
  identity: Identity | undefined;
  page: Page;
  onNavigate: (page: Page) => void;
}

const roleNames: Record<Identity['role'], string> = {
  ADMIN: 'Administrador',
  STUDENT: 'Aluno',
  PROFESSOR: 'Professor',
  COORDINATOR: 'Coordenador de curso',
  FINANCE: 'Financeiro',
};

interface NavigationItem {
  page: Page;
  label: string;
  icon: string;
  roles?: Identity['role'][];
}

const navigationItems: NavigationItem[] = [
  { page: 'access', label: 'Início', icon: 'I' },
  { page: 'subjects', label: 'Matérias', icon: 'M', roles: ['STUDENT'] },
  { page: 'student-results', label: 'Notas e resultados', icon: 'N', roles: ['STUDENT'] },
  { page: 'student-attendance', label: 'Faltas e frequência', icon: 'F', roles: ['STUDENT'] },
  { page: 'student-notices', label: 'Avisos', icon: 'A', roles: ['STUDENT'] },
  { page: 'student-billing', label: 'Mensalidades', icon: 'M', roles: ['STUDENT'] },
  { page: 'classes', label: 'Turmas', icon: 'T', roles: ['PROFESSOR'] },
  { page: 'professor-grades', label: 'Lançamento de notas', icon: 'N', roles: ['PROFESSOR'] },
  { page: 'professor-attendance', label: 'Controle de faltas', icon: 'F', roles: ['PROFESSOR'] },
  { page: 'coordinator-courses', label: 'Curso e turmas', icon: 'C', roles: ['COORDINATOR'] },
  {
    page: 'coordinator-results',
    label: 'Acompanhamento de notas',
    icon: 'N',
    roles: ['COORDINATOR'],
  },
  {
    page: 'coordinator-interdisciplinary',
    label: 'Nota interdisciplinar',
    icon: 'I',
    roles: ['COORDINATOR'],
  },
  { page: 'admin-accounts', label: 'Contas de alunos', icon: 'C', roles: ['ADMIN'] },
  { page: 'admin-academic', label: 'Estrutura acadêmica', icon: 'E', roles: ['ADMIN'] },
  { page: 'admin-reports', label: 'Acompanhamento', icon: 'R', roles: ['ADMIN'] },
  { page: 'admin-scholarships', label: 'Bolsas', icon: 'B', roles: ['ADMIN'] },
  { page: 'finance-billing', label: 'Mensalidades', icon: 'M', roles: ['FINANCE'] },
  { page: 'finance-reports', label: 'Acompanhamento', icon: 'R', roles: ['FINANCE'] },
  { page: 'about', label: 'Sobre', icon: 'i' },
];

export function AppShell({ children, identity, page, onNavigate }: AppShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const mainRef = useRef<HTMLElement>(null);
  const mobileMenuButtonRef = useRef<HTMLButtonElement>(null);
  const firstRender = useRef(true);
  const focusDelayRef = useRef(0);
  const restoreMobileMenuFocusRef = useRef(false);
  const drawerWidth = collapsed ? layoutTokens.drawerCollapsedWidth : layoutTokens.drawerWidth;
  const accessLabel = identity
    ? identity.role === 'ADMIN'
      ? 'Administração'
      : identity.role === 'STUDENT'
        ? 'Área do aluno'
        : identity.role === 'PROFESSOR'
          ? 'Área do professor'
          : identity.role === 'COORDINATOR'
            ? 'Área da coordenação'
            : 'Minha conta'
    : 'Acesso';
  const visibleNavigationItems = navigationItems.filter(
    (item) =>
      item.page === 'about' ||
      item.page === 'access' ||
      (identity && !identity.mustChangePassword && item.roles?.includes(identity.role)),
  );
  const currentLabel =
    page === 'subject-detail'
      ? 'Detalhes da matéria'
      : (visibleNavigationItems.find((item) => item.page === page)?.label ?? accessLabel);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    const timeout = window.setTimeout(() => {
      mainRef.current?.focus();
    }, focusDelayRef.current);
    focusDelayRef.current = 0;
    return () => {
      window.clearTimeout(timeout);
    };
  }, [page]);

  function navigate(nextPage: Page) {
    focusDelayRef.current = mobileOpen ? theme.transitions.duration.leavingScreen : 0;
    restoreMobileMenuFocusRef.current = false;
    onNavigate(nextPage);
    setMobileOpen(false);
  }

  function navigation(compact: boolean) {
    return (
      <Stack sx={{ height: '100%', bgcolor: 'primary.main', color: 'primary.contrastText' }}>
        <Stack
          direction="row"
          spacing={1.5}
          sx={{
            minHeight: 80,
            px: compact ? 1 : 2.5,
            alignItems: 'center',
            justifyContent: compact ? 'center' : 'flex-start',
          }}
        >
          <Box
            aria-hidden="true"
            sx={{
              display: 'grid',
              placeItems: 'center',
              width: 42,
              height: 42,
              flexShrink: 0,
              borderRadius: 2,
              bgcolor: 'common.white',
              color: 'primary.main',
              fontWeight: 900,
            }}
          >
            PE
          </Box>
          {!compact && (
            <Typography variant="subtitle1" sx={{ lineHeight: 1.2 }}>
              Plataforma
              <br />
              Estudantil
            </Typography>
          )}
        </Stack>
        <Divider sx={{ borderColor: 'rgba(255,255,255,0.16)' }} />
        <List
          component="nav"
          aria-label="Navegação principal"
          sx={{ px: 1.5, py: 2, overflowY: 'auto' }}
        >
          {visibleNavigationItems.map((item) => {
            const label = item.page === 'access' ? accessLabel : item.label;
            return (
              <ListItemButton
                key={`${item.page}-${item.label}`}
                selected={
                  page === item.page || (page === 'subject-detail' && item.page === 'subjects')
                }
                aria-current={
                  page === item.page || (page === 'subject-detail' && item.page === 'subjects')
                    ? 'page'
                    : undefined
                }
                aria-label={compact ? label : undefined}
                onClick={() => {
                  navigate(item.page);
                }}
                sx={{
                  justifyContent: compact ? 'center' : 'flex-start',
                  mb: 0.75,
                  color: 'rgba(255,255,255,0.76)',
                  '&.Mui-selected': { bgcolor: 'primary.light', color: 'primary.dark' },
                  '&.Mui-selected:hover': { bgcolor: 'primary.light' },
                  '&:hover': { bgcolor: 'rgba(255,255,255,0.08)' },
                }}
              >
                <Box aria-hidden="true" sx={{ width: 28, textAlign: 'center', fontWeight: 900 }}>
                  {item.icon}
                </Box>
                {!compact && <ListItemText primary={label} sx={{ ml: 1 }} />}
              </ListItemButton>
            );
          })}
        </List>
        <Box sx={{ mt: 'auto', p: 1.5 }}>
          {identity && !compact && (
            <Stack
              direction="row"
              spacing={1.25}
              sx={{
                alignItems: 'center',
                mb: 1.5,
                px: 1,
                py: 1.5,
                borderTop: '1px solid rgba(255,255,255,0.16)',
              }}
            >
              <Box
                aria-hidden="true"
                sx={{
                  display: 'grid',
                  placeItems: 'center',
                  width: 36,
                  height: 36,
                  flexShrink: 0,
                  borderRadius: '50%',
                  bgcolor: 'secondary.light',
                  color: 'primary.dark',
                  fontWeight: 900,
                }}
              >
                {identity.name.trim().charAt(0).toUpperCase()}
              </Box>
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="body2" noWrap sx={{ fontWeight: 700 }}>
                  {identity.name}
                </Typography>
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.68)' }}>
                  {roleNames[identity.role]}
                </Typography>
              </Box>
            </Stack>
          )}
          <Button
            fullWidth
            color="inherit"
            aria-label={collapsed ? 'Expandir navegação' : 'Recolher navegação'}
            onClick={() => {
              setCollapsed((value) => !value);
            }}
            sx={{
              display: { xs: 'none', md: 'flex' },
              minWidth: 0,
              color: 'rgba(255,255,255,0.72)',
              border: '1px solid rgba(255,255,255,0.16)',
            }}
          >
            {collapsed ? '›' : '‹ Recolher menu'}
          </Button>
        </Box>
      </Stack>
    );
  }

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Button
        component="a"
        href="#main-content"
        sx={{
          position: 'fixed',
          zIndex: 2000,
          top: 8,
          left: 8,
          transform: 'translateY(-150%)',
          bgcolor: 'common.white',
          '&:focus': { transform: 'translateY(0)' },
        }}
      >
        Ir para o conteúdo
      </Button>
      <Box sx={{ display: 'flex', minHeight: '100vh' }}>
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: 'none', md: 'block' },
            width: drawerWidth,
            flexShrink: 0,
            '& .MuiDrawer-paper': {
              width: drawerWidth,
              overflowX: 'hidden',
              border: 0,
              transition: theme.transitions.create('width'),
            },
          }}
        >
          {navigation(collapsed)}
        </Drawer>
        <AppBar
          position="fixed"
          color="inherit"
          elevation={0}
          sx={{ display: { md: 'none' }, borderBottom: 1, borderColor: 'divider' }}
        >
          <Toolbar>
            <Button
              ref={mobileMenuButtonRef}
              color="primary"
              aria-label="Abrir navegação"
              onClick={(event) => {
                event.currentTarget.blur();
                setMobileOpen(true);
              }}
              sx={{ minWidth: 42, px: 1, mr: 1 }}
            >
              ☰
            </Button>
            <Typography variant="h6" sx={{ flexGrow: 1 }}>
              Plataforma Estudantil
            </Typography>
          </Toolbar>
        </AppBar>
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={() => {
            restoreMobileMenuFocusRef.current = true;
            setMobileOpen(false);
          }}
          ModalProps={{
            keepMounted: true,
            onTransitionExited: () => {
              if (!restoreMobileMenuFocusRef.current) return;
              restoreMobileMenuFocusRef.current = false;
              mobileMenuButtonRef.current?.focus();
            },
          }}
          sx={{
            display: { md: 'none' },
            '& .MuiDrawer-paper': { width: layoutTokens.drawerWidth, border: 0 },
          }}
        >
          {navigation(false)}
        </Drawer>
        <Box sx={{ display: 'flex', flex: 1, minWidth: 0, flexDirection: 'column' }}>
          <Box
            component="header"
            sx={{
              display: { xs: 'none', md: 'flex' },
              minHeight: 64,
              px: 4,
              alignItems: 'center',
              justifyContent: 'space-between',
              bgcolor: 'background.paper',
              borderBottom: 1,
              borderColor: 'divider',
            }}
          >
            <Typography color="text.secondary" sx={{ fontWeight: 700 }}>
              {page === 'about' ? 'Informações do piloto' : currentLabel}
            </Typography>
            {identity && <Chip size="small" label={roleNames[identity.role]} color="primary" />}
          </Box>
          <Container
            ref={mainRef}
            id="main-content"
            component="main"
            tabIndex={-1}
            maxWidth={false}
            sx={{
              width: '100%',
              maxWidth: layoutTokens.contentMaxWidth,
              mt: { xs: 8, md: 0 },
              mx: 'auto',
              px: { xs: 2, sm: 3, md: 4 },
              py: { xs: 3, md: 4 },
              outline: 'none',
            }}
          >
            {children}
          </Container>
        </Box>
      </Box>
    </ThemeProvider>
  );
}
