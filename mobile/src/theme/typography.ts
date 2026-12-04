
import { clamp, moderateScale } from '../utils/scale';

const scaleFont = (size: number): number => {
  return clamp(
    moderateScale(size, 0.25),
    Math.max(12, Math.round(size * 0.9)),
    Math.round(size * 1.15),
  );
};

export const fontFamily = {
  primary: 'Inter',
} as const;

export const fontWeight = {
  regular: '400',
  medium: '500',
  semiBold: '600',
  bold: '700',
} as const;

export const fontStyle = {
  normal: 'normal',
  italic: 'italic',
} as const;

export const typography = {
  display: {
    fontFamily: fontFamily.primary,
    fontSize: scaleFont(40),
    fontWeight: fontWeight.bold,
    lineHeight: scaleFont(48),
    letterSpacing: 1.5,
    fontStyle: fontStyle.normal,
  },
  h1: {
    fontFamily: fontFamily.primary,
    fontSize: scaleFont(30),
    fontWeight: fontWeight.bold,
    lineHeight: scaleFont(38),
    fontStyle: fontStyle.normal,
  },
  h2: {
    fontFamily: fontFamily.primary,
    fontSize: scaleFont(26),
    fontWeight: fontWeight.bold,
    lineHeight: scaleFont(34),
    fontStyle: fontStyle.normal,
  },
  h3: {
    fontFamily: fontFamily.primary,
    fontSize: scaleFont(20),
    fontWeight: fontWeight.semiBold,
    lineHeight: scaleFont(28),
    fontStyle: fontStyle.normal,
  },
  body: {
    fontFamily: fontFamily.primary,
    fontSize: scaleFont(16),
    fontWeight: fontWeight.regular,
    lineHeight: scaleFont(24),
    fontStyle: fontStyle.normal,
  },
  bodySmall: {
    fontFamily: fontFamily.primary,
    fontSize: scaleFont(14),
    fontWeight: fontWeight.regular,
    lineHeight: scaleFont(20),
    fontStyle: fontStyle.normal,
  },
  caption: {
    fontFamily: fontFamily.primary,
    fontSize: scaleFont(12),
    fontWeight: fontWeight.regular,
    lineHeight: scaleFont(16),
    fontStyle: fontStyle.normal,
  },
} as const;

export type Typography = typeof typography;
export type TypographyToken = keyof Typography;
export type TypographyStyle = Typography[TypographyToken];
