import { TablePagination } from '@mui/material';
import { styled } from '@mui/material/styles';
import { colors as themeColors } from '../../../theme';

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
