import { styled } from '@mui/material/styles';
import { Tab, Tabs } from '@mui/material';
import { colors, sizing } from '../../../theme';

export const StyledTabs = styled(Tabs)(() => ({
  '& .MuiTab-root': {
    textTransform: 'none',
    fontWeight: 700,
    fontSize: '0.875rem',
    minHeight: sizing.buttonMd,
    color: colors.textSecondary,
    '&.Mui-selected': {
      color: colors.textPrimary,
    },
  },
  '& .MuiTabs-indicator': {
    backgroundColor: colors.primary,
    height: 3,
  },
}));

export const StyledTab = styled(Tab)(() => ({
  textTransform: 'none',
  fontWeight: 700,
}));

export default StyledTabs;
