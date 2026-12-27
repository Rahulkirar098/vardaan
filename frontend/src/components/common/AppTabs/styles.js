import { styled } from '@mui/material/styles';
import { Tab, Tabs } from '@mui/material';
import { colors, radius, shadows, sizing } from '../../../theme';

export const StyledTabs = styled(Tabs)(() => ({
  minHeight: sizing.buttonMd,
  backgroundColor: colors.glass.iosFill,
  borderRadius: `${radius.md}px`,
  padding: '4px',
  border: `1px solid ${colors.glass.hairline}`,
  '& .MuiTabs-flexContainer': {
    gap: '4px',
  },
  '& .MuiTabs-indicator': {
    display: 'none',
  },
  '& .MuiTab-root': {
    textTransform: 'none',
    fontWeight: 600,
    fontSize: '0.875rem',
    minHeight: sizing.buttonMd - 8,
    padding: '6px 14px',
    borderRadius: `${radius.sm}px`,
    color: colors.textSecondary,
    transition: 'all 180ms ease',
    '&.Mui-selected': {
      color: colors.textPrimary,
      fontWeight: 700,
      backgroundColor: colors.glass.iosFillActive,
      boxShadow: shadows.glassSubtle,
    },
  },
}));

export const StyledTab = styled(Tab)(() => ({
  textTransform: 'none',
  fontWeight: 600,
}));

export default StyledTabs;
