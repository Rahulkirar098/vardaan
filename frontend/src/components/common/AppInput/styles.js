import { TextField } from '@mui/material';
import { styled } from '@mui/material/styles';
import { colors as themeColors, radius, sizing } from '../../../theme';

export const StyledAppInput = styled(TextField)(({ theme }) => {
  const custom = theme.custom || {};
  const tokens = custom.tokens || {};
  const colors = tokens.colors || themeColors;
  const primaryColor = colors.primary || themeColors.primary;

  return {
    '& .MuiOutlinedInput-root:not(.MuiInputBase-multiline)': {
      height: `${sizing.inputHeight}px`,
      borderRadius: theme.shape.borderRadius || radius.md,
      backgroundColor: theme.palette.background.paper || themeColors.surface,
      fontSize: '1rem', // 16px (mobile body)
      transition: 'all 150ms ease',

      '&.MuiInputBase-sizeSmall': {
        height: '40px',
        fontSize: '0.875rem',
      },

      '& fieldset': {
        borderColor: theme.palette.divider || themeColors.border,
      },

      '&:hover fieldset': {
        borderColor: primaryColor,
      },

      '&.Mui-focused fieldset': {
        borderColor: primaryColor,
        borderWidth: '1.5px',
      },

      '&.Mui-error fieldset': {
        borderColor: theme.palette.error?.main || themeColors.error,
      },

      '&.Mui-disabled fieldset': {
        borderColor: theme.palette.divider || themeColors.border,
      },
    },

    '& .MuiOutlinedInput-root.MuiInputBase-multiline': {
      minHeight: '96px',
      height: 'auto',
      borderRadius: theme.shape.borderRadius || radius.md,
      backgroundColor: theme.palette.background.paper || themeColors.surface,
      fontSize: '1rem', // 16px (mobile body)
      padding: '12px 14px',
      alignItems: 'flex-start',
      boxSizing: 'border-box',
      transition: 'all 150ms ease',

      '& fieldset': {
        borderColor: theme.palette.divider || themeColors.border,
      },

      '&:hover fieldset': {
        borderColor: primaryColor,
      },

      '&.Mui-focused fieldset': {
        borderColor: primaryColor,
        borderWidth: '1.5px',
      },

      '&.Mui-error fieldset': {
        borderColor: theme.palette.error?.main || themeColors.error,
      },

      '&.Mui-disabled fieldset': {
        borderColor: theme.palette.divider || themeColors.border,
      },

      '& .MuiInputBase-inputMultiline': {
        padding: 0,
        margin: 0,
        boxSizing: 'border-box',
        fontSize: '1rem',
        lineHeight: '1.5',
      },
    },

    '& .MuiInputLabel-root': {
      fontSize: '0.875rem',
      fontWeight: 500,
      color: theme.palette.text.secondary || themeColors.textSecondary,

      '&.Mui-focused': {
        color: primaryColor,
      },

      '&.Mui-error': {
        color: theme.palette.error?.main || themeColors.error,
      },

      '&:not(.MuiInputLabel-shrink)': {
        transform: 'translate(14px, 13px) scale(1)',
      },

      '&.MuiInputLabel-sizeSmall:not(.MuiInputLabel-shrink)': {
        transform: 'translate(14px, 10px) scale(1)',
      },

      '&.MuiInputLabel-shrink': {
        transform: 'translate(14px, -9px) scale(0.75)',
      },
    },

    '& .MuiFormHelperText-root': {
      fontSize: '0.75rem',
      marginTop: '4px',
    },
  };
});
