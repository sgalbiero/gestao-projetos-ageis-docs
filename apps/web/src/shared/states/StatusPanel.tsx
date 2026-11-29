import { Alert, Button, CircularProgress, Stack, Typography } from '@mui/material';

interface StatusPanelProps {
  state: 'loading' | 'empty' | 'error';
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function StatusPanel({
  state,
  title,
  description,
  actionLabel,
  onAction,
}: StatusPanelProps) {
  if (state === 'error') {
    return (
      <Alert severity="error" sx={{ '& .MuiAlert-message': { width: '100%' } }}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1.5}
          sx={{ alignItems: { xs: 'stretch', sm: 'center' } }}
        >
          <Stack spacing={0.25} sx={{ flex: 1, minWidth: 0 }}>
            <Typography sx={{ fontWeight: 700 }}>{title}</Typography>
            {description && <Typography variant="body2">{description}</Typography>}
          </Stack>
          {actionLabel && onAction && (
            <Button color="inherit" size="small" onClick={onAction}>
              {actionLabel}
            </Button>
          )}
        </Stack>
      </Alert>
    );
  }

  return (
    <Stack
      role="status"
      direction={{ xs: 'column', sm: 'row' }}
      spacing={2}
      sx={{
        alignItems: { xs: 'flex-start', sm: 'center' },
        p: 2.5,
        borderRadius: 2,
        bgcolor: 'primary.light',
        color: 'primary.dark',
      }}
    >
      {state === 'loading' && <CircularProgress size={24} aria-hidden="true" />}
      <Stack spacing={0.25} sx={{ flexGrow: 1 }}>
        <Typography sx={{ fontWeight: 700 }}>{title}</Typography>
        {description && <Typography variant="body2">{description}</Typography>}
      </Stack>
      {actionLabel && onAction && (
        <Button size="small" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </Stack>
  );
}
