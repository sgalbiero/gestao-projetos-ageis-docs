import { type ReactNode, type Ref } from 'react';

import { Box, Stack, Typography } from '@mui/material';

interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
  titleRef?: Ref<HTMLHeadingElement>;
  titleTabIndex?: number;
}

export function PageHeader({
  eyebrow,
  title,
  description,
  action,
  titleRef,
  titleTabIndex,
}: PageHeaderProps) {
  return (
    <Stack
      component="header"
      direction={{ xs: 'column', sm: 'row' }}
      spacing={2}
      sx={{
        justifyContent: 'space-between',
        alignItems: { xs: 'stretch', sm: 'flex-start' },
      }}
    >
      <Box>
        {eyebrow && (
          <Typography
            variant="overline"
            color="secondary.dark"
            sx={{ fontWeight: 800, letterSpacing: '0.1em' }}
          >
            {eyebrow}
          </Typography>
        )}
        <Typography ref={titleRef} tabIndex={titleTabIndex} variant="h1" component="h1">
          {title}
        </Typography>
        {description && (
          <Typography color="text.secondary" sx={{ mt: 1, maxWidth: 720 }}>
            {description}
          </Typography>
        )}
      </Box>
      {action}
    </Stack>
  );
}
