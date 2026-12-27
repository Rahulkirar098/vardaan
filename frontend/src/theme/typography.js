/**
 * Unified Typography Tokens (aligned with mobile/src/theme/typography.ts)
 */

export const fontFamily = {
  primary: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Inter", "Segoe UI", Roboto, sans-serif',
};

export const fontWeight = {
  regular: 400,
  medium: 500,
  semiBold: 600,
  semibold: 600,
  bold: 700,
};

export const fontStyle = {
  normal: 'normal',
  italic: 'italic',
};

export const typography = {
  display: {
    fontFamily: fontFamily.primary,
    fontSize: 40,
    fontWeight: fontWeight.bold,
    lineHeight: '48px',
    letterSpacing: '1.5px',
    fontStyle: fontStyle.normal,
  },
  h1: {
    fontFamily: fontFamily.primary,
    fontSize: 30,
    fontWeight: fontWeight.bold,
    lineHeight: '38px',
    fontStyle: fontStyle.normal,
  },
  h2: {
    fontFamily: fontFamily.primary,
    fontSize: 26,
    fontWeight: fontWeight.bold,
    lineHeight: '34px',
    fontStyle: fontStyle.normal,
  },
  h3: {
    fontFamily: fontFamily.primary,
    fontSize: 20,
    fontWeight: fontWeight.semiBold,
    lineHeight: '28px',
    fontStyle: fontStyle.normal,
  },
  body: {
    fontFamily: fontFamily.primary,
    fontSize: 16,
    fontWeight: fontWeight.regular,
    lineHeight: '24px',
    fontStyle: fontStyle.normal,
  },
  bodySmall: {
    fontFamily: fontFamily.primary,
    fontSize: 14,
    fontWeight: fontWeight.regular,
    lineHeight: '20px',
    fontStyle: fontStyle.normal,
  },
  caption: {
    fontFamily: fontFamily.primary,
    fontSize: 12,
    fontWeight: fontWeight.regular,
    lineHeight: '16px',
    fontStyle: fontStyle.normal,
  },
};

export default typography;
