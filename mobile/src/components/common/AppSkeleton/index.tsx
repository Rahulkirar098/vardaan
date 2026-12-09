import React from 'react';
import { View } from 'react-native';
import {
  radius as radiusTokens,
  spacing as spacingTokens,
  type RadiusToken,
  type SpacingToken,
} from '../../../theme';
import { styles } from './styles';
import type { AppSkeletonProps } from './types';

const resolveRadius = (
  value: RadiusToken | number | undefined,
): number | undefined => {
  if (value === undefined) return undefined;
  return typeof value === 'number' ? value : radiusTokens[value];
};

const resolveSpacing = (value: SpacingToken | number | undefined): number => {
  if (value === undefined) return spacingTokens.sm;
  return typeof value === 'number' ? value : spacingTokens[value];
};

export function AppSkeleton({
  width = '100%',
  height = 16,
  borderRadius,
  variant = 'rectangular',
  count = 1,
  gap,
  style,
  testID,
  accessible = false,
  ...accessibilityProps
}: AppSkeletonProps) {
  const isCircular = variant === 'circular';
  const circularDiameter =
    typeof width === 'number' ? width : typeof height === 'number' ? height : 40;

  const resolvedRadius =
    resolveRadius(borderRadius) ??
    (isCircular ? radiusTokens.full : radiusTokens.sm);

  const itemStyle = isCircular
    ? {
        width: circularDiameter,
        height: circularDiameter,
        borderRadius: resolvedRadius,
      }
    : {
        width,
        height,
        borderRadius: resolvedRadius,
      };

  const safeCount = Math.max(1, Math.floor(count));

  if (safeCount === 1) {
    return (
      <View
        accessible={accessible}
        style={[styles.skeleton, itemStyle, style]}
        testID={testID}
        {...accessibilityProps}
      />
    );
  }

  const resolvedGap = resolveSpacing(gap);

  return (
    <View
      accessible={accessible}
      style={[styles.group, { gap: resolvedGap }]}
      testID={testID}
      {...accessibilityProps}
    >
      {Array.from({ length: safeCount }, (_, index) => (
        <View
          key={index}
          style={[styles.skeleton, itemStyle, style]}
          testID={testID ? `${testID}-row-${index}` : undefined}
        />
      ))}
    </View>
  );
}

export type { AppSkeletonProps, AppSkeletonVariant } from './types';
export default AppSkeleton;
