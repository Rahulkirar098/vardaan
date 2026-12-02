
import { clamp, moderateScale } from '../utils/scale';

const scaleIcon = (size: number): number => {
  return clamp(
    moderateScale(size, 0.25),
    Math.round(size * 0.875),
    Math.round(size * 1.2),
  );
};

export const iconSize = {
  xs: scaleIcon(12),
  sm: scaleIcon(16),
  md: scaleIcon(20),
  lg: scaleIcon(24),
  xl: scaleIcon(32),
  '2xl': scaleIcon(40),
} as const;

export const iconDefaults = {
  size: iconSize.lg,
  strokeWidth: 2,
} as const;

export type IconSizeToken = keyof typeof iconSize;
