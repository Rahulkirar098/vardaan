import { clamp, moderateScale, verticalScale } from '../utils/scale';

export const spacing = {
  // Base 4px unit and tight 8px step stay fixed for crisp micro-alignment
  xs: 4,
  sm: 8,
  md: clamp(moderateScale(12, 0.3), 10, 16),
  lg: clamp(moderateScale(16, 0.3), 14, 22),
  xl: clamp(moderateScale(20, 0.3), 16, 28),
  '2xl': clamp(moderateScale(24, 0.3), 20, 32),
  '3xl': clamp(moderateScale(32, 0.35), 26, 42),
} as const;

export const screenPadding = {
  horizontal: clamp(moderateScale(20, 0.3), 16, 28),
} as const;

export const sizing = {
  // Bounded vertical scaling preserves accessible touch targets across devices
  buttonSm: clamp(verticalScale(36), 34, 42),
  buttonMd: clamp(verticalScale(44), 42, 50),
  buttonLg: clamp(verticalScale(48), 46, 54),
  inputHeight: clamp(verticalScale(48), 46, 54),

  avatarSm: clamp(moderateScale(32, 0.3), 28, 40),
  avatarMd: clamp(moderateScale(40, 0.3), 36, 48),
  avatarLg: clamp(moderateScale(48, 0.3), 42, 56),
} as const;

export type SpacingToken = keyof typeof spacing;
export type SizingToken = keyof typeof sizing;
