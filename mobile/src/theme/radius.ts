import { clamp, moderateScale } from '../utils/scale';

export const radius = {
  none: 0,
  xs: clamp(moderateScale(6, 0.3), 4, 8),
  sm: clamp(moderateScale(10, 0.3), 8, 12),
  md: clamp(moderateScale(14, 0.3), 12, 18),
  lg: clamp(moderateScale(20, 0.3), 16, 24),
  xl: clamp(moderateScale(26, 0.3), 22, 32),
  full: 9999,
} as const;

export type RadiusToken = keyof typeof radius;
