import { isValidElement } from 'react';
import { Box, Stack, Typography } from '@mui/material';
import InboxRounded from '@mui/icons-material/InboxRounded';
import { AppButton } from '../AppButton';
import emptyStateStyles from './styles';

export const AppEmptyState = ({
  icon: Icon = InboxRounded,
  title = 'Nothing here yet',
  description,
  actionLabel,
  onAction,
  sx = {},
}) => (
  <Stack spacing={1.25} sx={{ ...emptyStateStyles.container, ...sx }}>
    <Box sx={emptyStateStyles.iconBox}>
      {isValidElement(Icon) ? Icon : <Icon />}
    </Box>

    <Typography variant="h6" sx={emptyStateStyles.title}>
      {title}
    </Typography>

    {description && (
      <Typography variant="body2" sx={emptyStateStyles.description}>
        {description}
      </Typography>
    )}

    {actionLabel && onAction && (
      <AppButton variant="primary" size="small" onClick={onAction} sx={emptyStateStyles.actionBtn}>
        {actionLabel}
      </AppButton>
    )}
  </Stack>
);

export const EmptyState = AppEmptyState;
export default AppEmptyState;
