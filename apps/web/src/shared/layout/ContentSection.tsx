import { type ElementType, type ReactNode } from 'react';

import { Box, Paper, Stack, Typography } from '@mui/material';

interface ContentSectionProps {
  title?: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  component?: ElementType;
  compact?: boolean;
  accent?: boolean;
}

export function ContentSection({
  title,
  description,
  action,
  children,
  component = 'section',
  compact = false,
  accent = false,
}: ContentSectionProps) {
  return (
    <Paper
      component={component}
      variant="outlined"
      sx={{
        p: compact ? { xs: 2.5, md: 3 } : { xs: 3, md: 4 },
        borderLeftWidth: accent ? 4 : 1,
        borderLeftColor: accent ? 'secondary.main' : 'divider',
        boxShadow: '0 6px 20px rgba(21, 57, 82, 0.05)',
      }}
    >
      <Stack spacing={3}>
        {(title !== undefined || description !== undefined || action !== undefined) && (
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={2}
            sx={{
              justifyContent: 'space-between',
              alignItems: { xs: 'stretch', sm: 'flex-start' },
            }}
          >
            <Box>
              {title && (
                <Typography variant="h2" component="h2">
                  {title}
                </Typography>
              )}
              {description && (
                <Typography color="text.secondary" sx={{ mt: title ? 0.5 : 0 }}>
                  {description}
                </Typography>
              )}
            </Box>
            {action}
          </Stack>
        )}
        {children}
      </Stack>
    </Paper>
  );
}
