import {
  Alert,
  Button,
  List,
  ListItem,
  ListItemText,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import { type StudentSubjectsResponse } from '@gestao/shared';

interface StudentSubjectsPanelProps {
  subjects: StudentSubjectsResponse | undefined;
  loading: boolean;
  error: string | undefined;
  onRefresh: () => Promise<void>;
}

export function StudentSubjectsPanel({
  subjects,
  loading,
  error,
  onRefresh,
}: StudentSubjectsPanelProps) {
  return (
    <Paper component="section" elevation={2} sx={{ p: 3 }}>
      <Stack spacing={2} aria-busy={loading}>
        <Typography variant="h5">Minhas disciplinas</Typography>
        {error && <Alert severity="error">{error}</Alert>}
        <Button disabled={loading} onClick={() => void onRefresh()}>
          {loading ? 'Consultando…' : 'Consultar disciplinas'}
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
  );
}
