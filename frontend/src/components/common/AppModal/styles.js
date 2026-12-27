import { styled } from '@mui/material/styles';
import { Dialog, Paper } from '@mui/material';
import { colors, radius, shadows } from '../../../theme';

export const StyledPanel = styled(Paper)(({ theme }) => ({
  borderRadius: `${radius.lg}px`,
  backgroundColor: colors.glass.surface,
  backgroundImage: colors.glass.surfaceGradient,
  backdropFilter: 'blur(18px) saturate(165%)',
  WebkitBackdropFilter: 'blur(18px) saturate(165%)',
  border: `1px solid ${colors.glass.borderOuter}`,
  boxShadow: shadows.glass,
  padding: theme.spacing(3),
  boxSizing: 'border-box',
}));

export const StyledDialog = styled(Dialog)(() => {
  return {
    '& .MuiBackdrop-root': {
      backgroundColor: colors.glass.backdrop,
      backdropFilter: 'blur(6px)',
      WebkitBackdropFilter: 'blur(6px)',
    },
    '& .MuiDialog-paper': {
      borderRadius: `${radius.xl}px`,
      border: `1px solid ${colors.glass.border}`,
      boxShadow: shadows.glassModal,
      backgroundColor: colors.glass.surfaceStrong,
      backgroundImage: colors.glass.elevatedGradient,
      backdropFilter: 'blur(32px) saturate(200%)',
      WebkitBackdropFilter: 'blur(32px) saturate(200%)',
      padding: '8px',
      maxHeight: 'calc(100vh - 48px)',
      display: 'flex',
      flexDirection: 'column',
      margin: '16px',
    },
    '& .MuiDialogContent-root': {
      overflowY: 'auto',
      flex: 1,
    },
  };
});

export const modalStyles = {
  form: {
    display: 'flex',
    flexDirection: 'column',
    maxHeight: 'calc(100vh - 48px)',
    overflow: 'hidden',
  },
  title: { px: 3, pt: 2.5, pb: 1.5, pr: 6.5 },
  iconBox: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: 42,
    height: 42,
    borderRadius: `${radius.md}px`,
    backgroundColor: colors.primary,
    color: colors.primaryForeground,
    flexShrink: 0,
  },
  description: { color: colors.secondaryText, mt: 0.25 },
  closeButton: { position: 'absolute', top: 16, right: 16 },
  content: { px: 3, py: 2, overflowX: 'hidden', overflowY: 'auto', flex: 1, minHeight: 0 },
  errorAlert: { mb: 2, borderRadius: `${radius.md}px` },
  actions: { px: 3, pb: 2.5, pt: 1.5, gap: 1 },
};

export default { StyledPanel, StyledDialog, modalStyles };
