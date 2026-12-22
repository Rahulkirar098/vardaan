import { isValidElement } from 'react';
import { Box, Stack, Typography } from '@mui/material';
import InboxRounded from '@mui/icons-material/InboxRounded';
import { colors, radius } from '../../../theme';
import { AppButton } from '../AppButton';

export const AppEmptyState = ({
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
        borderRadius: `${radius.md}px`,
        border: `1px solid ${colors.border}`,
        backgroundColor: colors.background,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: colors.textSecondary,
      }}
    >
      {isValidElement(Icon) ? Icon : <Icon />}
    </Box>

    <Typography
      variant="h6"
      sx={{ fontWeight: 700, fontSize: '1.05rem', color: colors.textPrimary }}
    >
      {title}
    </Typography>

    {description && (
      <Typography variant="body2" sx={{ color: colors.textSecondary, maxWidth: 420 }}>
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

export const EmptyState = AppEmptyState;
export default AppEmptyState;
