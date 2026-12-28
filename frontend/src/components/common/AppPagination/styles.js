import { Box, Button, Select } from '@mui/material';
import { styled } from '@mui/material/styles';
import { colors as themeColors } from '../../../theme';

export const StyledPagination = styled(Box)(() => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  flexWrap: 'wrap',
  gap: 12,
  minHeight: 56,
  padding: '12px 18px',
  borderTop: '1px solid #F1F5F9',
  backgroundColor: themeColors.white,
  color: themeColors.textSecondary,
}));

export const PaginationSummaryWrap = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: 12,
  fontSize: '0.8125rem',
  color: themeColors.textSecondary,
});

export const PaginationControlsWrap = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: 6,
});

export const PageNavButton = styled(Button)(() => ({
  textTransform: 'none',
  minWidth: 0,
  height: 32,
  padding: '0 12px',
  borderRadius: '8px',
  fontSize: '0.8125rem',
  fontWeight: 600,
  color: themeColors.textPrimary,
  border: '1px solid #E2E8F0',
  backgroundColor: themeColors.white,
  boxShadow: 'none',
  '&:hover': {
    backgroundColor: '#F8FAFC',
    borderColor: '#CBD5E1',
  },
  '&.Mui-disabled': {
    color: themeColors.textDisabled,
    borderColor: '#F1F5F9',
    backgroundColor: '#FAFBFC',
  },
}));

export const PageNumberButton = styled(Button, {
  shouldForwardProp: (prop) => prop !== 'active',
})(({ active }) => ({
  textTransform: 'none',
  minWidth: 32,
  height: 32,
  padding: '0 8px',
  borderRadius: '8px',
  fontSize: '0.8125rem',
  fontWeight: active ? 700 : 600,
  fontVariantNumeric: 'tabular-nums',
  color: active ? themeColors.white : themeColors.textPrimary,
  backgroundColor: active ? themeColors.primaryDark : themeColors.white,
  border: `1px solid ${active ? themeColors.primaryDark : '#E2E8F0'}`,
  boxShadow: 'none',
  '&:hover': {
    backgroundColor: active ? themeColors.primary : '#F8FAFC',
    borderColor: active ? themeColors.primary : '#CBD5E1',
  },
}));

export const RowsPerPageSelect = styled(Select)(() => ({
  height: 30,
  borderRadius: '8px',
  fontSize: '0.75rem',
  fontWeight: 600,
  color: themeColors.textPrimary,
  backgroundColor: '#F8FAFC',
  '& .MuiOutlinedInput-notchedOutline': {
    borderColor: '#E2E8F0',
  },
  '&:hover .MuiOutlinedInput-notchedOutline': {
    borderColor: '#CBD5E1',
  },
  '& .MuiSelect-select': {
    paddingTop: '4px',
    paddingBottom: '4px',
    paddingLeft: '10px',
    paddingRight: '26px',
  },
}));
