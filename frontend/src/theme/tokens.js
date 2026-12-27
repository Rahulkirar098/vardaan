/**
 * Vardaan Centralized Design Tokens
 * Re-exported from mobile-aligned theme modules (Navy #20263D, Inter, mobile spacing/radius/shadows)
 */

import { colors } from './colors';
import { fontFamily, fontWeight, fontStyle, typography as typographyStyles } from './typography';
import { spacing, screenPadding, sizing as sizingTokens } from './spacing';
import { radius } from './radius';
import { shadows } from './shadows';
import { animationDuration, animationEasing, animations } from './animations';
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

export const glass = {
  blur: 'blur(24px) saturate(190%)',
  blurStrong: 'blur(32px) saturate(200%)',
  blurSubtle: 'blur(16px) saturate(170%)',
  surface: {
    background: colors.glass.surfaceGradient,
    backdropFilter: 'blur(24px) saturate(190%)',
    WebkitBackdropFilter: 'blur(24px) saturate(190%)',
    border: `1px solid ${colors.glass.borderOuter}`,
    boxShadow: shadows.glass,
  },
  elevated: {
    background: colors.glass.elevatedGradient,
    backdropFilter: 'blur(32px) saturate(200%)',
    WebkitBackdropFilter: 'blur(32px) saturate(200%)',
    border: `1px solid ${colors.glass.border}`,
    boxShadow: shadows.glassModal,
  },
  subtle: {
    backgroundColor: colors.glass.surfaceSubtle,
    backdropFilter: 'blur(16px) saturate(170%)',
    WebkitBackdropFilter: 'blur(16px) saturate(170%)',
    border: `1px solid ${colors.glass.borderOuter}`,
    boxShadow: shadows.glassSubtle,
  },
};

export const uiStyles = {
  cardSurface: {
    borderRadius: `${radius.lg}px`,
    ...glass.surface,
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
    borderBottom: `1px solid ${colors.glass.borderOuter}`,
    mb: 2,
  },
  tabsSx: {
    '& .MuiTab-root': {
      textTransform: 'none',
      fontWeight: fontWeight.bold,
      fontSize: '0.875rem', // 14px (mobile bodySmall)
      minHeight: sizingTokens.buttonMd - 8,
      color: colors.textSecondary,
      '&.Mui-selected': {
        color: colors.textPrimary,
      },
    },
    '& .MuiTabs-indicator': {
      display: 'none',
    },
  },
  subTabsWrap: {
    display: 'inline-flex',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 0.5,
    p: 0.5,
    borderRadius: `${radius.md}px`,
    backgroundColor: colors.glass.iosFill,
    border: `1px solid ${colors.glass.borderOuter}`,
    mb: 0,
  },
  subTabBtn: (active) => ({
    textTransform: 'none',
    fontWeight: fontWeight.semiBold,
    fontSize: '0.84rem',
    borderRadius: `${radius.sm}px`,
    px: 1.75,
    py: 0.6,
    minWidth: 0,
    minHeight: 34,
    background: active
      ? `linear-gradient(135deg, ${colors.primaryBright} 0%, ${colors.primary} 100%)`
      : 'none',
    backgroundColor: active ? colors.primary : 'transparent',
    border: active ? '1px solid rgba(255, 255, 255, 0.16)' : '1px solid transparent',
    boxShadow: active ? shadows.glassSubtle : 'none',
    color: active ? colors.white : colors.textSecondary,
    '&:hover': {
      background: active
        ? `linear-gradient(135deg, ${colors.primaryBright} 0%, ${colors.primaryDark} 100%)`
        : 'rgba(255, 255, 255, 0.65)',
      backgroundColor: active ? colors.primaryDark : 'rgba(255, 255, 255, 0.65)',
      color: active ? colors.white : colors.textPrimary,
    },
  }),
  modalInfoPanel: {
    p: 2,
    backgroundColor: colors.glass.surfaceSubtle,
    backdropFilter: 'blur(12px)',
    WebkitBackdropFilter: 'blur(12px)',
    borderRadius: `${radius.md}px`,
    border: `1px solid ${colors.glass.borderOuter}`,
  },
  modalSubBox: {
    p: 1.5,
    borderRadius: `${radius.sm}px`,
    bgcolor: colors.glass.surfaceSubtle,
    border: `1px solid ${colors.glass.borderOuter}`,
  },
};

export const designTokens = {
  colors,
  glass,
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
