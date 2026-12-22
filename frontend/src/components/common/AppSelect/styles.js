import { FormControl } from '@mui/material';
import { styled } from '@mui/material/styles';
import { colors as themeColors, radius, shadows, sizing } from '../../../theme';

export const StyledFormControl = styled(FormControl)(({ theme }) => {
  const custom = theme.custom || {};
  const tokens = custom.tokens || {};
  const colors = tokens.colors || themeColors;
  const primaryColor = colors.primary || themeColors.primary;

  return {
    '& .MuiOutlinedInput-root': {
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

    '& .MuiSelect-select': {
      height: `${sizing.inputHeight}px`,
      boxSizing: 'border-box',
      display: 'flex',
      alignItems: 'center',
      paddingTop: 0,
      paddingBottom: 0,
      paddingLeft: '14px',
      paddingRight: '32px !important',
      fontSize: '1rem',
    },

    '& .MuiInputBase-sizeSmall .MuiSelect-select': {
      height: '40px',
      fontSize: '0.875rem',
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

export const menuPropsStyle = {
  PaperProps: {
    style: {
      maxHeight: 280,
      borderRadius: radius.md,
      border: `1px solid ${themeColors.border}`,
      boxShadow: shadows.md,
    },
  },
};

export const menuItemStyle = {
  fontSize: '0.875rem',
  fontWeight: 500,
  borderRadius: '6px',
  mx: 0.5,
  my: 0.25,
  '&.Mui-selected': {
    backgroundColor: themeColors.primaryLight,
    color: themeColors.textPrimary,
    fontWeight: 700,
    '&:hover': {
      backgroundColor: themeColors.borderSoft,
    },
  },
  '&:hover': {
    backgroundColor: themeColors.surfaceGreen,
  },
};
