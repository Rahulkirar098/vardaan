import React from 'react';
import { Pressable, View, type ColorValue } from 'react-native';
import {
  colors,
  radius as radiusTokens,
  spacing,
  type ColorToken,
  type RadiusToken,
  type SpacingToken,
} from '../../../theme';
import { baseStyles, variantStyles } from './styles';
import type { AppCardProps } from './types';

const resolveSpacing = (
  value: SpacingToken | number | undefined,
): number | undefined => {
  if (value === undefined) return undefined;
  return typeof value === 'number' ? value : spacing[value];
};

const resolveRadius = (
  value: RadiusToken | number | undefined,
): number | undefined => {
  if (value === undefined) return undefined;
  return typeof value === 'number' ? value : radiusTokens[value];
};

const resolveColor = (
  value: ColorToken | ColorValue | undefined,
): ColorValue | undefined => {
  if (value === undefined) return undefined;
  if (typeof value === 'string' && value in colors) {
    return colors[value as ColorToken];
  }
  return value;
};

export function AppCard({
  children,
  variant = 'default',
  padding,
  radius,
  backgroundColor,
  onPress,
  disabled = false,
  style,
  contentStyle,
  accessibilityRole,
  accessibilityState,
  testID,
  ...accessibilityProps
}: AppCardProps) {
  const resolvedPadding = resolveSpacing(padding);
  const resolvedRadius = resolveRadius(radius);
  const resolvedBackground = resolveColor(backgroundColor);

  const dynamicStyle = {
    ...(resolvedPadding !== undefined ? { padding: resolvedPadding } : undefined),
    ...(resolvedRadius !== undefined
      ? { borderRadius: resolvedRadius }
      : undefined),
    ...(resolvedBackground !== undefined
      ? { backgroundColor: resolvedBackground }
      : undefined),
  };

  const renderedChildren = contentStyle ? (
    <View style={contentStyle}>{children}</View>
  ) : (
    children
  );

  if (onPress) {
    return (
      <Pressable
        accessibilityRole={accessibilityRole ?? 'button'}
        accessibilityState={{
          ...accessibilityState,
          disabled,
        }}
        disabled={disabled}
        onPress={disabled ? undefined : onPress}
        testID={testID}
        style={({ pressed }) => [
          baseStyles.card,
          variantStyles[variant],
          dynamicStyle,
          disabled && baseStyles.disabled,
          pressed && !disabled && baseStyles.pressed,
          style,
        ]}
        {...accessibilityProps}
      >
        {renderedChildren}
      </Pressable>
    );
  }

  return (
    <View
      accessibilityRole={accessibilityRole}
      accessibilityState={accessibilityState}
      testID={testID}
      style={[
        baseStyles.card,
        variantStyles[variant],
        dynamicStyle,
        disabled && baseStyles.disabled,
        style,
      ]}
      {...accessibilityProps}
    >
      {renderedChildren}
    </View>
  );
}

export type { AppCardProps, AppCardVariant } from './types';
export default AppCard;
