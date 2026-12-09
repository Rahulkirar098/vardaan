import React from 'react';
import type { AccessibilityProps, ColorValue } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';
import { colors, iconDefaults, iconSize } from '../../../theme';

export type AppIconProps = AccessibilityProps & {
  icon: LucideIcon;
  size?: keyof typeof iconSize;
  color?: ColorValue;
  strokeWidth?: number;
};

export function AppIcon({
  icon: Icon,
  size,
  color = colors.textPrimary,
  strokeWidth = iconDefaults.strokeWidth,
  accessible,
  accessibilityLabel,
  ...accessibilityProps
}: AppIconProps) {
  const resolvedSize = size === undefined ? iconDefaults.size : iconSize[size];

  return (
    <Icon
      size={resolvedSize}
      color={color}
      strokeWidth={strokeWidth}
      accessible={accessible ?? Boolean(accessibilityLabel)}
      accessibilityLabel={accessibilityLabel}
      {...accessibilityProps}
    />
  );
}

export default AppIcon;
