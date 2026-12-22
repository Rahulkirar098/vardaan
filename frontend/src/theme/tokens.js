/**
 * Vardaan Centralized Design Tokens
 * Re-exported from mobile-aligned theme modules (Navy #20263D, Inter, mobile spacing/radius/shadows)
 */

import { colors } from './colors';
import { fontFamily, fontWeight, fontStyle, typography as typographyStyles } from './typography';
import { spacing, screenPadding, sizing as sizingTokens } from './spacing';
import { radius } from './radius';
import { shadows } from './shadows';
import { animationDuration, animationDelay, animationEasing, animations } from './animations';
import { iconSize, iconDefaults } from './icons';

export { colors };

export const typography = {
  fontFamily: fontFamily.primary,
  fontStyle,
  styles: typographyStyles,
  fontSize: {
    sectionLabel: '0.625rem', // 10px
    tableHeader: '0.6875rem', // 11px
    caption: '0.75rem',       // 12px (mobile caption)
    bodySmall: '0.875rem',    // 14px (mobile bodySmall)
    body: '0.875rem',         // 14px (table/input dense web default)
    bodyLarge: '1rem',        // 16px (mobile body)
    subheading: '1rem',       // 16px (mobile body)
    title: '1.25rem',         // 20px (mobile h3)
    heading: '1.625rem',      // 26px (mobile h2)
    kpi: '1.625rem',          // 26px (mobile h2)
    largeTitle: '1.875rem',   // 30px (mobile h1)
    display: '2.5rem',        // 40px (mobile display)
  },
  fontWeight,
};

export const sizing = {
  ...sizingTokens,
  spacing,
  screenPadding,
  borderRadius: {
    none: `${radius.none}px`,
    xs: `${radius.xs}px`,
    sm: `${radius.sm}px`,
    base: `${radius.md}px`, // 12px (mobile radius.md)
    md: `${radius.md}px`,
    lg: `${radius.lg}px`,
    xl: `${radius.xl}px`,
    full: `${radius.full}px`,
  },
  components: {
    button: {
      heightSmall: `${sizingTokens.buttonSm}px`,
      heightMedium: `${sizingTokens.buttonMd}px`,
      heightLarge: `${sizingTokens.buttonLg}px`,
      paddingSmall: '6px 14px',
      paddingMedium: '9px 18px',
      paddingLarge: '12px 24px',
    },
    input: {
      heightSmall: '40px',
      heightMedium: `${sizingTokens.inputHeight}px`,
      heightLarge: '52px',
    },
    tableCell: {
      paddingDense: '8px 12px',
      paddingNormal: '12px 18px',
    },
    sidebar: {
      width: '260px',
      collapsedWidth: '72px',
    },
    pageMaxWidth: '1440px',
  },
  shadows: {
    ...shadows,
    card: shadows.sm,
    dropdown: shadows.md,
    modal: shadows.lg,
  },
};

export const transitions = {
  fast: `all ${animationDuration.fast}ms ${animationEasing.standard}`,
  normal: `all ${animationDuration.normal}ms ${animationEasing.standard}`,
  smooth: `all ${animationDuration.slow}ms ${animationEasing.standard}`,
};

export const uiStyles = {
  cardSurface: {
    borderRadius: `${radius.lg}px`,
    backgroundColor: colors.surface,
    border: `1px solid ${colors.border}`,
    boxShadow: shadows.sm,
  },
  cardPadding: {
    p: { xs: 2.25, sm: 3 },
  },
  cardTitle: {
    fontWeight: fontWeight.bold,
    fontSize: '1.25rem', // 20px (mobile h3)
    lineHeight: '28px',
    color: colors.textPrimary,
  },
  cardSubtitle: {
    color: colors.textSecondary,
    fontWeight: fontWeight.medium,
    fontSize: '0.875rem', // 14px (mobile bodySmall)
    lineHeight: '20px',
  },
  sectionHeading: {
    fontWeight: fontWeight.bold,
    fontSize: '1.25rem', // 20px (mobile h3)
    lineHeight: '28px',
    color: colors.textPrimary,
  },
  sectionSubheading: {
    color: colors.textSecondary,
    fontSize: '0.875rem', // 14px (mobile bodySmall)
    lineHeight: '20px',
    mt: 0.25,
  },
  tabsBarWrap: {
    borderBottom: `1px solid ${colors.border}`,
    mb: 2,
  },
  tabsSx: {
    '& .MuiTab-root': {
      textTransform: 'none',
      fontWeight: fontWeight.bold,
      fontSize: '0.875rem', // 14px (mobile bodySmall)
      minHeight: sizingTokens.buttonMd,
      color: colors.textSecondary,
      '&.Mui-selected': {
        color: colors.textPrimary,
      },
    },
    '& .MuiTabs-indicator': {
      backgroundColor: colors.primary,
      height: 3,
    },
  },
  subTabsWrap: {
    display: 'flex',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 1,
    mb: 0,
  },
  subTabBtn: (active) => ({
    textTransform: 'none',
    fontWeight: fontWeight.semiBold,
    fontSize: '0.875rem',
    borderRadius: `${radius.sm}px`,
    px: 2,
    py: 0.75,
    minWidth: 0,
    backgroundColor: active ? colors.primary : colors.primaryLight,
    color: active ? colors.white : colors.textSecondary,
    '&:hover': {
      backgroundColor: active ? colors.primaryBright : colors.border,
    },
  }),
  modalInfoPanel: {
    p: 2,
    backgroundColor: colors.background,
    borderRadius: `${radius.md}px`,
    border: `1px solid ${colors.border}`,
  },
  modalSubBox: {
    p: 1.5,
    borderRadius: `${radius.sm}px`,
    bgcolor: colors.background,
  },
};

export const designTokens = {
  colors,
  typography,
  sizing,
  spacing,
  radius,
  shadows,
  animations,
  iconSize,
  iconDefaults,
  transitions,
  uiStyles,
};

export default designTokens;
