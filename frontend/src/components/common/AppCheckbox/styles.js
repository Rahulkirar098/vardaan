import { Checkbox } from '@mui/material';
import { styled } from '@mui/material/styles';
import { colors as themeColors } from '../../../theme';

export const StyledCheckbox = styled(Checkbox)(({ theme }) => {
  const custom = theme.custom || {};
  const tokens = custom.tokens || {};
  const colors = tokens.colors || themeColors;

  return {
    color: theme.palette.text.secondary || colors.textSecondary,
    padding: '6px',
    borderRadius: '8px',
    transition: 'all 150ms ease',

    '&:hover': {
      backgroundColor: colors.primaryLight,
    },

    '&.Mui-checked': {
      color: theme.palette.primary.main || colors.primary,
    },

    '&.Mui-disabled': {
      color: theme.palette.divider || colors.border,
    },

    '&.Mui-focusVisible': {
      outline: `2px solid ${colors.primary}`,
      outlineOffset: '2px',
    },
  };
});

export default StyledCheckbox;
