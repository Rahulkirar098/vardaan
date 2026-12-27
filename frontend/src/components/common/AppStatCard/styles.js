import { Box, Typography } from '@mui/material';
import { styled } from '@mui/material/styles';
import { colors as themeColors, radius, shadows } from '../../../theme';

export const StyledKpiContainer = styled(Box)(({ theme }) => {
  const colors = theme.custom?.colors || themeColors;
  return {
    padding: '16px 20px',
    width: '100%',
    height: '100%',
    minHeight: 90,
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    borderRadius: `${radius.lg}px`,
    border: `1px solid ${themeColors.glass.borderOuter}`,
    borderLeft: `3px solid ${colors.primary || themeColors.primary}`,
    backgroundColor: themeColors.glass.surface,
    backgroundImage: themeColors.glass.surfaceGradient,
    backdropFilter: 'blur(18px) saturate(165%)',
    WebkitBackdropFilter: 'blur(18px) saturate(165%)',
    boxShadow: shadows.glass,
    boxSizing: 'border-box',
    transition: 'all 180ms cubic-bezier(0.4, 0, 0.2, 1)',
    '&:hover': {
      borderColor: colors.primary || themeColors.primary,
      backgroundColor: themeColors.glass.surfaceHover,
      boxShadow: shadows.glassHover,
      transform: 'translateY(-1px)',
    },
  };
});

export const StyledKpiTitle = styled(Typography)(({ theme }) => ({
  fontSize: '0.875rem', // 14px (mobile bodySmall)
  fontWeight: 600,
  color: theme.palette.text.secondary || themeColors.textSecondary,
  lineHeight: 1.25,
}));

export const StyledKpiValue = styled(Typography)(({ theme }) => ({
  fontSize: '1.625rem', // 26px (mobile h2)
  fontWeight: 700,
  color: theme.palette.text.primary || themeColors.textPrimary,
  letterSpacing: '-0.02em',
  lineHeight: 1.2,
  margin: '4px 0',
}));

export const StyledKpiIconContainer = styled(Box)(() => {
  return {
    width: 34,
    height: 34,
    borderRadius: `${radius.md}px`,
    background: themeColors.glass.pillGradient,
    border: `1px solid ${themeColors.glass.border}`,
    boxShadow: shadows.glassSubtle,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  };
});

export const actionCardStyles = {
  card: {
    p: 1.5,
    px: 2,
    width: '100%',
    height: '100%',
    minHeight: 88,
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    borderRadius: `${radius.lg}px`,
    border: `1px solid ${themeColors.glass.borderOuter}`,
    borderLeft: `3px solid ${themeColors.primary}`,
    backgroundColor: themeColors.glass.surface,
    backgroundImage: themeColors.glass.surfaceGradient,
    backdropFilter: 'blur(18px) saturate(165%)',
    WebkitBackdropFilter: 'blur(18px) saturate(165%)',
    boxShadow: shadows.glass,
    boxSizing: 'border-box',
    transition: 'all 180ms ease',
    '&:hover': {
      borderColor: themeColors.primary,
      backgroundColor: themeColors.glass.surfaceHover,
      boxShadow: shadows.glassHover,
      transform: 'translateY(-1px)',
    },
  },
  title: {
    fontSize: '0.875rem',
    fontWeight: 600,
    color: themeColors.textSecondary,
    textTransform: 'none',
    lineHeight: 1.25,
    pr: 1,
  },
  iconContainer: {
    width: 34,
    height: 34,
    borderRadius: `${radius.md}px`,
    background: themeColors.glass.pillGradient,
    border: `1px solid ${themeColors.glass.border}`,
    boxShadow: shadows.glassSubtle,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  value: {
    fontSize: '1.625rem',
    fontWeight: 700,
    color: themeColors.textPrimary,
    letterSpacing: '-0.02em',
    lineHeight: 1.15,
    my: 0.25,
  },
  footer: {
    fontSize: '0.75rem',
    color: themeColors.textDisabled,
    fontWeight: 500,
  },
  actionBtn: {
    borderRadius: `${radius.sm}px`,
    textTransform: 'none',
    fontWeight: 600,
    fontSize: '0.75rem',
    borderColor: themeColors.border,
    color: themeColors.primary,
    py: 0.5,
    '&:hover': {
      borderColor: themeColors.primary,
      backgroundColor: themeColors.primaryLight,
    },
  },
};
