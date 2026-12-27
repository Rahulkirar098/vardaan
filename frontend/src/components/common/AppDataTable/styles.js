import {
  Box,
  TableCell,
  TableContainer,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import { colors as themeColors, radius, shadows } from '../../../theme';

export const TableWrapper = styled(Box)(() => {
  return {
    width: '100%',
    maxWidth: '100%',
    border: `1px solid ${themeColors.glass.borderOuter}`,
    borderRadius: `${radius.lg}px`,
    backgroundColor: themeColors.glass.surface,
    backgroundImage: themeColors.glass.surfaceGradient,
    backdropFilter: 'blur(18px) saturate(165%)',
    WebkitBackdropFilter: 'blur(18px) saturate(165%)',
    boxShadow: shadows.glass,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  };
});

export const StyledTableContainer = styled(TableContainer)({
  width: '100%',
  maxWidth: '100%',
  overflowX: 'auto',
  overflowY: 'hidden',
  WebkitOverflowScrolling: 'touch',
});

export const StyledHeadCell = styled(TableCell)(({ theme }) => {
  const colors = theme.custom?.colors || themeColors;
  return {
    backgroundColor: themeColors.glass.surfaceSubtle,
    color: colors.textSecondary || themeColors.textSecondary,
    fontSize: '0.75rem', // 12px (mobile caption)
    fontWeight: 600,
    borderBottom: `1px solid ${themeColors.glass.borderOuter}`,
    padding: '10px 12px',
    whiteSpace: 'nowrap',
  };
});

export const StyledBodyCell = styled(TableCell)(({ theme }) => {
  const colors = theme.custom?.colors || themeColors;
  return {
    borderBottom: `1px solid ${themeColors.glass.borderOuter}`,
    padding: '12px',
    fontSize: '0.875rem', // 14px (mobile bodySmall)
    color: colors.textPrimary || themeColors.textPrimary,
  };
});
