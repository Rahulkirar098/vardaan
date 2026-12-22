import {
  Box,
  TableCell,
  TableContainer,
  TablePagination,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import { colors as themeColors, radius, shadows } from '../../../theme';

export const TableWrapper = styled(Box)(({ theme }) => {
  const colors = theme.custom?.colors || themeColors;
  return {
    width: '100%',
    maxWidth: '100%',
    border: `1px solid ${colors.border || themeColors.border}`,
    borderRadius: `${radius.md}px`,
    backgroundColor: colors.surface || themeColors.surface,
    boxShadow: shadows.none,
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
    backgroundColor: colors.background || themeColors.background,
    color: colors.textSecondary || themeColors.textSecondary,
    fontSize: '0.75rem', // 12px (mobile caption)
    fontWeight: 600,
    borderBottom: `1px solid ${colors.border || themeColors.border}`,
    padding: '10px 12px',
    whiteSpace: 'nowrap',
  };
});

export const StyledBodyCell = styled(TableCell)(({ theme }) => {
  const colors = theme.custom?.colors || themeColors;
  return {
    borderBottom: `1px solid ${colors.border || themeColors.border}`,
    padding: '12px',
    fontSize: '0.875rem', // 14px (mobile bodySmall)
    color: colors.textPrimary || themeColors.textPrimary,
  };
});

export const StyledPagination = styled(TablePagination)(({ theme }) => {
  const colors = theme.custom?.colors || themeColors;
  return {
    borderTop: `1px solid ${colors.border || themeColors.border}`,
    backgroundColor: colors.surface || themeColors.surface,
    color: colors.textSecondary || themeColors.textSecondary,
    overflow: 'visible',
    '& .MuiTablePagination-toolbar': {
      minHeight: 52,
      paddingLeft: 18,
      paddingRight: 18,
    },
    '& .MuiTablePagination-selectLabel': {
      fontSize: '0.8125rem',
      fontWeight: 500,
      color: colors.textSecondary || themeColors.textSecondary,
    },
    '& .MuiTablePagination-displayedRows': {
      fontSize: '0.8125rem',
      fontWeight: 500,
      color: colors.textSecondary || themeColors.textSecondary,
    },
    '& .MuiTablePagination-select': {
      fontSize: '0.8125rem',
      fontWeight: 600,
      color: colors.textPrimary || themeColors.textPrimary,
    },
    '& .MuiTablePagination-actions': {
      color: colors.textPrimary || themeColors.textPrimary,
    },
  };
});
