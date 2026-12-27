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
      backgroundColor: themeColors.glass.surfaceStrong,
      backdropFilter: 'blur(12px)',
      WebkitBackdropFilter: 'blur(12px)',
      fontSize: '1rem', // 16px (mobile body)
      transition: 'all 160ms ease',

      '&.MuiInputBase-sizeSmall': {
        height: '40px',
        fontSize: '0.875rem',
      },

      '& fieldset': {
        borderColor: themeColors.glass.borderOuter,
      },

      '&:hover fieldset': {
        borderColor: primaryColor,
      },

      '&.Mui-focused': {
        backgroundColor: themeColors.white,
        boxShadow: shadows.focusRing,
      },

      '&.Mui-focused fieldset': {
        borderColor: primaryColor,
        borderWidth: '1.5px',
      },

      '&.Mui-error fieldset': {
        borderColor: theme.palette.error?.main || themeColors.error,
      },

      '&.Mui-disabled fieldset': {
        borderColor: themeColors.glass.borderOuter,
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
      backgroundColor: themeColors.glass.surfaceStrong,
      backgroundImage: themeColors.glass.elevatedGradient,
      backdropFilter: 'blur(20px) saturate(180%)',
      WebkitBackdropFilter: 'blur(20px) saturate(180%)',
      border: `1px solid ${themeColors.glass.borderOuter}`,
      boxShadow: shadows.glassModal,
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
