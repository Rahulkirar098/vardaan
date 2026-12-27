import { Button } from '@mui/material';
import { styled } from '@mui/material/styles';
import { colors as themeColors, radius, shadows, sizing } from '../../../theme';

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
          background: `linear-gradient(135deg, ${colors.error || themeColors.error} 0%, ${colors.errorDark || themeColors.errorDark} 100%)`,
          color: themeColors.white,
          border: '1px solid rgba(255, 255, 255, 0.18)',
          boxShadow: '0 4px 12px -2px rgba(214, 69, 69, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.24)',
          '&:hover': {
            background: colors.errorDark || themeColors.errorDark,
            boxShadow: '0 6px 16px -2px rgba(214, 69, 69, 0.36)',
          },
        };
      case 'secondary':
        return {
          backgroundColor: themeColors.glass.iosFill,
          backdropFilter: 'blur(14px) saturate(180%)',
          WebkitBackdropFilter: 'blur(14px) saturate(180%)',
          color: colors.primaryDark || themeColors.primaryDark,
          border: `1px solid ${themeColors.glass.hairline}`,
          boxShadow: shadows.glassSubtle,
          '&:hover': {
            backgroundColor: themeColors.glass.surfaceHover,
            color: colors.primaryDark || themeColors.primaryDark,
            boxShadow: shadows.glass,
          },
        };
      case 'outlined':
        return {
          backgroundColor: themeColors.glass.surface,
          backdropFilter: 'blur(14px) saturate(180%)',
          WebkitBackdropFilter: 'blur(14px) saturate(180%)',
          color: colors.primary || themeColors.primary,
          border: `1px solid ${themeColors.glass.borderOuter}`,
          boxShadow: shadows.glassSubtle,
          '&:hover': {
            backgroundColor: themeColors.glass.surfaceHover,
            borderColor: colors.primary || themeColors.primary,
            color: colors.primaryDark || themeColors.primaryDark,
            boxShadow: shadows.glass,
          },
        };
      case 'text':
        return {
          backgroundColor: 'transparent',
          color: colors.primary || themeColors.primary,
          border: 'none',
          '&:hover': {
            backgroundColor: themeColors.glass.surfaceTinted,
            color: colors.primaryDark || themeColors.primaryDark,
          },
        };
      case 'primary':
      default:
        return {
          background: `linear-gradient(135deg, ${colors.primaryBright || themeColors.primaryBright} 0%, ${theme.palette.primary.main || themeColors.primary} 100%)`,
          color: theme.palette.primary.contrastText || themeColors.white,
          border: '1px solid rgba(255, 255, 255, 0.16)',
          boxShadow: '0 6px 16px -4px rgba(32, 38, 61, 0.34), inset 0 1px 0 rgba(255, 255, 255, 0.22)',
          '&:hover': {
            background: `linear-gradient(135deg, ${colors.primaryBright || themeColors.primaryBright} 0%, ${colors.primaryDark || themeColors.primaryDark} 100%)`,
            boxShadow: '0 10px 20px -4px rgba(32, 38, 61, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.28)',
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
