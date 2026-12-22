import { styled } from '@mui/material/styles';
import {
  Dialog,
  Paper,
} from '@mui/material';
import { colors, radius, shadows } from '../../theme';

/**
 * Reusable StyledPanel component
 */
export const StyledPanel = styled(Paper)(({ theme }) => ({
  borderRadius: `${radius.lg}px`,
  backgroundColor: theme.palette.background.paper || colors.surface,
  border: `1px solid ${theme.palette.divider || colors.border}`,
  boxShadow: shadows.sm,
  padding: theme.spacing(3),
  boxSizing: 'border-box',
}));

/**
 * Reusable StyledDialog component wrapper
 */
export const StyledDialog = styled(Dialog)(({ theme }) => {
  const sizing = theme.custom?.tokens?.sizing || {};
  return {
    '& .MuiDialog-paper': {
      borderRadius: `${radius.lg}px`,
      border: `1px solid ${theme.palette.divider || colors.border}`,
      boxShadow: sizing.shadows?.modal || shadows.lg,
      backgroundColor: theme.palette.background.paper || colors.surface,
      backgroundImage: 'none',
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

export default {
  StyledPanel,
  StyledDialog,
};
