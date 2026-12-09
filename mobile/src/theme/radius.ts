import { clamp, moderateScale } from '../utils/scale';

export const radius = {
  none: 0,
  xs: clamp(moderateScale(4, 0.3), 3, 6),
  sm: clamp(moderateScale(8, 0.3), 6, 10),
  md: clamp(moderateScale(12, 0.3), 10, 16),
  lg: clamp(moderateScale(16, 0.3), 14, 22),
  xl: clamp(moderateScale(20, 0.3), 16, 28),
  full: 9999,
} as const;

export type RadiusToken = keyof typeof radius;
