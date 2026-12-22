import { Button } from '@mui/material';
import { styled } from '@mui/material/styles';
import { colors as themeColors, radius, sizing } from '../../../theme';

export const StyledMuiButton = styled(Button, {
  shouldForwardProp: (prop) => prop !== 'variantType' && prop !== 'loading',
})(({ theme, variantType = 'primary' }) => {
  const custom = theme.custom || {};
  const tokens = custom.tokens || {};
  const colors = tokens.colors || themeColors;

  const getVariantStyles = () => {
    switch (variantType) {
      case 'danger':
        return {
          backgroundColor: colors.error || themeColors.error,
          color: themeColors.white,
          border: 'none',
          '&:hover': {
            backgroundColor: colors.errorDark || themeColors.errorDark,
            boxShadow: 'none',
          },
        };
      case 'secondary':
        return {
          backgroundColor: colors.primaryLight || themeColors.primaryLight,
          color: colors.primaryDark || themeColors.primaryDark,
          border: 'none',
          '&:hover': {
            backgroundColor: colors.border || themeColors.border,
            color: colors.primaryDark || themeColors.primaryDark,
            boxShadow: 'none',
          },
        };
      case 'outlined':
        return {
          backgroundColor: colors.surface || themeColors.surface,
          color: colors.primary || themeColors.primary,
          border: `1px solid ${colors.primary || themeColors.primary}`,
          '&:hover': {
            backgroundColor: colors.primaryLight || themeColors.primaryLight,
            borderColor: colors.primary || themeColors.primary,
            color: colors.primaryDark || themeColors.primaryDark,
            boxShadow: 'none',
          },
        };
      case 'text':
        return {
          backgroundColor: 'transparent',
          color: colors.primary || themeColors.primary,
          border: 'none',
          '&:hover': {
            backgroundColor: colors.primaryLight || themeColors.primaryLight,
            color: colors.primaryDark || themeColors.primaryDark,
          },
        };
      case 'primary':
      default:
        return {
          backgroundColor: theme.palette.primary.main || themeColors.primary,
          color: theme.palette.primary.contrastText || themeColors.white,
          border: 'none',
          '&:hover': {
            backgroundColor: colors.primaryBright || themeColors.primaryBright,
            boxShadow: 'none',
          },
        };
    }
  };

  return {
    borderRadius: theme.shape.borderRadius || radius.md,
    minHeight: sizing.buttonMd,
    textTransform: 'none',
    fontWeight: 600,
    fontSize: '1rem', // 16px (mobile body)
    lineHeight: 1.5,
    padding: '8px 16px',
    boxShadow: 'none',
    transition: 'all 150ms cubic-bezier(0.4, 0, 0.2, 1)',
    '&.MuiButton-sizeSmall': {
      minHeight: sizing.buttonSm,
      fontSize: '0.875rem', // 14px (mobile bodySmall)
      lineHeight: 1.43,
      padding: '4px 12px',
    },
    '&.MuiButton-sizeLarge': {
      minHeight: sizing.buttonLg,
      fontSize: '1rem', // 16px (mobile body)
      lineHeight: 1.5,
      padding: '12px 20px',
    },
    ...getVariantStyles(),
    '&:focus-visible': {
      outline: `2px solid ${colors.primary || themeColors.primary}`,
      outlineOffset: '2px',
    },
    '&.Mui-disabled': {
      opacity: 0.55,
      cursor: 'not-allowed',
    },
  };
});
