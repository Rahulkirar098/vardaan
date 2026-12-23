import { colors as themeColors } from '../../../theme/colors';
import { radius } from '../../../theme/radius';
import { shadows } from '../../../theme/shadows';

export const getSeverityColors = (severity) => {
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

export const toastStyles = {
  snackbar: {
    top: { xs: 16, sm: 24 } + ' !important',
    right: { xs: 16, sm: 24 } + ' !important',
    zIndex: (theme) => theme.zIndex.modal + 2000,
    maxWidth: { xs: 'calc(100vw - 32px)', sm: 420 },
  },
  closeButton: {
    p: 0.5,
    color: themeColors.textSecondary,
    '&:hover': {
      color: themeColors.textPrimary,
      backgroundColor: themeColors.primaryLight,
    },
  },
  alert: (severityColors) => ({
    width: '100%',
    backgroundColor: themeColors.surface,
    color: themeColors.textPrimary,
    borderRadius: `${radius.md}px`,
    border: `1px solid ${severityColors.border}`,
    boxShadow: shadows.lg,
    alignItems: 'center',
    py: 1,
    px: 2,
    '& .MuiAlert-icon': {
      color: severityColors.icon,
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
  }),
};

export default { getSeverityColors, toastStyles };
