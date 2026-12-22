import React from 'react';
import { Snackbar, Alert, IconButton } from '@mui/material';
import {
  CloseRounded as CloseIcon,
  CheckCircleOutlineRounded as CheckCircleOutlineIcon,
  ErrorOutlineRounded as ErrorOutlineIcon,
  WarningAmberRounded as WarningAmberIcon,
  InfoOutlined as InfoOutlinedIcon,
} from '@mui/icons-material';
import { colors as themeColors, radius, shadows } from '../../../theme';

const getSeverityIcon = (severity) => {
  switch (severity) {
    case 'success':
      return <CheckCircleOutlineIcon fontSize="small" />;
    case 'error':
      return <ErrorOutlineIcon fontSize="small" />;
    case 'warning':
      return <WarningAmberIcon fontSize="small" />;
    case 'info':
    default:
      return <InfoOutlinedIcon fontSize="small" />;
  }
};

const getSeverityColors = (severity) => {
  switch (severity) {
    case 'success':
      return {
        border: themeColors.status.success.border,
        icon: themeColors.success,
        accent: themeColors.success,
      };
    case 'error':
      return {
        border: themeColors.status.danger.border,
        icon: themeColors.error,
        accent: themeColors.error,
      };
    case 'warning':
      return {
        border: themeColors.status.warning.border,
        icon: themeColors.warning,
        accent: themeColors.warning,
      };
    case 'info':
    default:
      return {
        border: themeColors.status.info.border,
        icon: themeColors.info,
        accent: themeColors.info,
      };
  }
};

/**
 * AppSnackbar Component
 * Vardaan design system top-right clean toast notification.
 */
export const AppSnackbar = ({ open, message, severity = 'info', duration = 4000, onClose }) => {
  const colors = getSeverityColors(severity);

  return (
    <Snackbar
      open={open}
      autoHideDuration={duration}
      onClose={onClose}
      anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      sx={{
        top: { xs: 16, sm: 24 } + ' !important',
        right: { xs: 16, sm: 24 } + ' !important',
        zIndex: (theme) => theme.zIndex.modal + 2000,
        maxWidth: { xs: 'calc(100vw - 32px)', sm: 420 },
      }}
    >
      <Alert
        severity={severity}
        icon={getSeverityIcon(severity)}
        action={
          <IconButton
            size="small"
            aria-label="close notification"
            color="inherit"
            onClick={onClose}
            sx={{ p: 0.5, color: themeColors.textSecondary, '&:hover': { color: themeColors.textPrimary, backgroundColor: themeColors.primaryLight } }}
          >
            <CloseIcon fontSize="small" />
          </IconButton>
        }
        sx={{
          width: '100%',
          backgroundColor: themeColors.surface,
          color: themeColors.textPrimary,
          borderRadius: `${radius.md}px`,
          border: `1px solid ${colors.border}`,
          boxShadow: shadows.lg,
          alignItems: 'center',
          py: 1,
          px: 2,
          '& .MuiAlert-icon': {
            color: colors.icon,
            fontSize: 22,
            mr: 1.5,
            py: 0,
          },
          '& .MuiAlert-message': {
            fontSize: '0.875rem',
            fontWeight: 500,
            color: themeColors.textPrimary,
            lineHeight: 1.4,
            py: 0.25,
          },
          '& .MuiAlert-action': {
            pt: 0,
            mr: -0.5,
            alignSelf: 'center',
          },
        }}
      >
        {message}
      </Alert>
    </Snackbar>
  );
};

export const AppToast = AppSnackbar;
export default AppSnackbar;

