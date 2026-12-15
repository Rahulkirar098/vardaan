import { isValidElement } from 'react';
import { Box, Stack, Typography } from '@mui/material';
import InboxRounded from '@mui/icons-material/InboxRounded';
import { colors } from '../theme/tokens';
import { AppButton } from './common';

const EmptyState = ({
  icon: Icon = InboxRounded,
  title = 'Nothing here yet',
  description,
  actionLabel,
  onAction,
  sx = {},
}) => (
  <Stack
    spacing={1.25}
    sx={{ alignItems: 'center', textAlign: 'center', py: 5, px: 2, ...sx }}
  >
    <Box
      sx={{
        width: 44,
        height: 44,
        borderRadius: '12px',
        border: `1px solid ${colors.border}`,
        backgroundColor: colors.background,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: colors.secondaryText,
      }}
    >
      {isValidElement(Icon) ? Icon : <Icon />}
    </Box>

    <Typography
      variant="h6"
      sx={{ fontWeight: 700, fontSize: '1.05rem', color: colors.foreground }}
    >
      {title}
    </Typography>

    {description && (
      <Typography variant="body2" sx={{ color: colors.secondaryText, maxWidth: 420 }}>
        {description}
      </Typography>
    )}

    {actionLabel && onAction && (
      <AppButton variant="primary" size="small" onClick={onAction} sx={{ mt: 0.5 }}>
        {actionLabel}
      </AppButton>
    )}
  </Stack>
);

export default EmptyState;
