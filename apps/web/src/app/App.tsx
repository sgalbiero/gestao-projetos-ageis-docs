import { type SyntheticEvent, useState } from 'react';

import {
  Alert,
  AppBar,
  Box,
  Button,
  Container,
  CssBaseline,
  List,
  ListItem,
  ListItemText,
  Paper,
  Stack,
  TextField,
  ThemeProvider,
  Toolbar,
  Typography,
  createTheme,
} from '@mui/material';

import {
  ApiError,
  changePassword,
  createStudentAccount,
  loadSubjects,
  login,
  logout,
  type Identity,
} from '../services/api.js';

const theme = createTheme({
  palette: { mode: 'light', primary: { main: '#173f5f' }, secondary: { main: '#d97706' } },
  shape: { borderRadius: 12 },
});

type Page = 'access' | 'about';
interface Subject {
  id: string;
  code: string;
  name: string;
}

function messageOf(error: unknown) {
  return error instanceof ApiError ? error.message : 'Não foi possível processar a solicitação.';
}

function field(data: FormData, name: string) {
  const value = data.get(name);
  return typeof value === 'string' ? value : '';
}

export function App() {
  const [page, setPage] = useState<Page>('access');
  const [identity, setIdentity] = useState<Identity>();
  const [subjects, setSubjects] = useState<Subject[]>();
  const [message, setMessage] = useState<string>();
  const [busy, setBusy] = useState(false);

  async function submitLogin(event: SyntheticEvent<HTMLFormElement, SubmitEvent>) {
    event.preventDefault();
    setBusy(true);
    setMessage(undefined);
    const data = new FormData(event.currentTarget);
    try {
      setIdentity(await login(field(data, 'login'), field(data, 'password')));
    } catch (error) {
      setMessage(messageOf(error));
    } finally {
      setBusy(false);
    }
  }

  async function submitPassword(event: SyntheticEvent<HTMLFormElement, SubmitEvent>) {
    event.preventDefault();
    setBusy(true);
    setMessage(undefined);
    const data = new FormData(event.currentTarget);
    try {
      setIdentity(await changePassword(field(data, 'currentPassword'), field(data, 'newPassword')));
      setMessage('Senha atualizada.');
    } catch (error) {
      setMessage(messageOf(error));
    } finally {
      setBusy(false);
    }
  }

  async function submitStudent(event: SyntheticEvent<HTMLFormElement, SubmitEvent>) {
    event.preventDefault();
    setBusy(true);
    setMessage(undefined);
    const data = new FormData(event.currentTarget);
    try {
      await createStudentAccount({
        name: field(data, 'name'),
        login: field(data, 'studentLogin'),
        temporaryPassword: field(data, 'temporaryPassword'),
        courseId: field(data, 'courseId'),
        periodId: field(data, 'periodId'),
      });
      event.currentTarget.reset();
      setMessage('Conta de aluno criada.');
    } catch (error) {
      setMessage(messageOf(error));
    } finally {
      setBusy(false);
    }
  }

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
              setPage('access');
            }}
          >
            Acesso
          </Button>
          <Button
            color="inherit"
            onClick={() => {
              setPage('about');
            }}
          >
            Sobre
          </Button>
        </Toolbar>
      </AppBar>
      <Container component="main" maxWidth="sm" sx={{ py: { xs: 4, md: 8 } }}>
        {page === 'about' ? (
          <Paper component="section" elevation={2} sx={{ p: { xs: 3, md: 5 } }}>
            <Typography variant="h4" component="h1" gutterBottom>
              Sobre o piloto
            </Typography>
            <Typography>
              Fundação local da primeira fatia de acesso, limitada a dados fictícios e sem liberação
              externa.
            </Typography>
          </Paper>
        ) : !identity ? (
          <Paper component="section" elevation={2} sx={{ p: { xs: 3, md: 5 } }}>
            <Stack
              spacing={3}
              component="form"
              onSubmit={(event) => {
                void submitLogin(event);
              }}
            >
              <Box>
                <Typography variant="h4" component="h1" gutterBottom>
                  Acesse sua conta
                </Typography>
                <Typography color="text.secondary">
                  Use somente as credenciais fictícias fornecidas para o piloto.
                </Typography>
              </Box>
              {message && <Alert severity="error">{message}</Alert>}
              <TextField label="Login" name="login" autoComplete="username" required fullWidth />
              <TextField
                label="Senha"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                fullWidth
              />
              <Button disabled={busy} type="submit" variant="contained" size="large">
                Entrar
              </Button>
            </Stack>
          </Paper>
        ) : (
          <Stack spacing={3}>
            <Paper component="section" elevation={2} sx={{ p: { xs: 3, md: 5 } }}>
              <Stack spacing={2}>
                <Typography variant="h4" component="h1">
                  Olá, {identity.name}
                </Typography>
                <Typography color="text.secondary">Perfil: {identity.role}</Typography>
                {message && <Alert severity="info">{message}</Alert>}
                <Button
                  variant="outlined"
                  onClick={() => {
                    void logout().then(() => {
                      setIdentity(undefined);
                    });
                  }}
                >
                  Sair
                </Button>
              </Stack>
            </Paper>

            {identity.mustChangePassword && (
              <Paper component="section" elevation={2} sx={{ p: 3 }}>
                <Stack
                  spacing={2}
                  component="form"
                  onSubmit={(event) => {
                    void submitPassword(event);
                  }}
                >
                  <Typography variant="h5">Troca obrigatória de senha</Typography>
                  <TextField
                    required
                    type="password"
                    name="currentPassword"
                    label="Senha atual"
                    autoComplete="current-password"
                  />
                  <TextField
                    required
                    type="password"
                    name="newPassword"
                    label="Nova senha (mínimo 12 caracteres)"
                    autoComplete="new-password"
                    slotProps={{ htmlInput: { minLength: 12 } }}
                  />
                  <Button disabled={busy} type="submit" variant="contained">
                    Atualizar senha
                  </Button>
                </Stack>
              </Paper>
            )}

            {!identity.mustChangePassword && identity.role === 'STUDENT' && (
              <Paper component="section" elevation={2} sx={{ p: 3 }}>
                <Stack spacing={2}>
                  <Typography variant="h5">Minhas disciplinas</Typography>
                  <Button
                    disabled={busy}
                    onClick={() => {
                      setBusy(true);
                      void loadSubjects()
                        .then((value) => {
                          setSubjects(value);
                        })
                        .catch((error: unknown) => {
                          setMessage(messageOf(error));
                        })
                        .finally(() => {
                          setBusy(false);
                        });
                    }}
                  >
                    Consultar disciplinas
                  </Button>
                  {subjects?.length === 0 && <Typography>Nenhuma disciplina vinculada.</Typography>}
                  <List>
                    {subjects?.map((subject) => (
                      <ListItem key={subject.id} disablePadding>
                        <ListItemText primary={subject.name} secondary={subject.code} />
                      </ListItem>
                    ))}
                  </List>
                </Stack>
              </Paper>
            )}

            {!identity.mustChangePassword && identity.role === 'ADMIN' && (
              <Paper component="section" elevation={2} sx={{ p: 3 }}>
                <Stack
                  spacing={2}
                  component="form"
                  onSubmit={(event) => {
                    void submitStudent(event);
                  }}
                >
                  <Typography variant="h5">Criar conta de aluno</Typography>
                  <TextField required name="name" label="Nome" />
                  <TextField required name="studentLogin" label="Login fictício" />
                  <TextField
                    required
                    type="password"
                    name="temporaryPassword"
                    label="Senha temporária"
                    slotProps={{ htmlInput: { minLength: 12 } }}
                  />
                  <TextField required name="courseId" label="ID do curso" />
                  <TextField required name="periodId" label="ID do período" />
                  <Button disabled={busy} type="submit" variant="contained">
                    Criar aluno
                  </Button>
                </Stack>
              </Paper>
            )}
          </Stack>
        )}
      </Container>
    </ThemeProvider>
  );
}
