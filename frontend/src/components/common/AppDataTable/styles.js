import {
  Box,
  TableCell,
  TableContainer,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import { colors as themeColors } from '../../../theme';

export const TableWrapper = styled(Box)(() => ({
  width: '100%',
  maxWidth: '100%',
  border: '1px solid #E2E8F0',
  borderRadius: '16px',
  backgroundColor: themeColors.white,
  boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04), 0 8px 24px rgba(15, 23, 42, 0.03)',
  display: 'flex',
  flexDirection: 'column',
  overflow: 'hidden',
}));

export const StyledTableContainer = styled(TableContainer)({
  width: '100%',
  maxWidth: '100%',
  overflowX: 'auto',
  overflowY: 'hidden',
  WebkitOverflowScrolling: 'touch',
});

export const StyledHeadCell = styled(TableCell)(() => ({
  backgroundColor: '#F8FAFC',
  color: '#64748B',
  fontSize: '0.6875rem',
  fontWeight: 600,
  letterSpacing: '0.05em',
  textTransform: 'uppercase',
  borderBottom: '1px solid #E2E8F0',
  padding: '12px 16px',
  whiteSpace: 'nowrap',
}));

export const StyledBodyCell = styled(TableCell)(() => ({
  borderBottom: '1px solid #F1F5F9',
  padding: '14px 16px',
  fontSize: '0.875rem',
  color: themeColors.textPrimary,
}));
