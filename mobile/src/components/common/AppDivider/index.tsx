import React from 'react';
import { View, type ColorValue } from 'react-native';
import {
  colors,
  spacing as spacingTokens,
  type ColorToken,
  type SpacingToken,
} from '../../../theme';
import { styles } from './styles';
import type { AppDividerProps } from './types';

const resolveColor = (
  value: ColorToken | ColorValue | undefined,
): ColorValue => {
  if (value === undefined) return colors.border;
  if (typeof value === 'string' && value in colors) {
    return colors[value as ColorToken];
  }
  return value;
};

const resolveSpacing = (
  value: SpacingToken | number | undefined,
): number => {
  if (value === undefined) return 0;
  return typeof value === 'number' ? value : spacingTokens[value];
};

export function AppDivider({
  orientation = 'horizontal',
  color,
  thickness = 1,
  spacing,
  accessible = false,
  style,
  testID,
  ...accessibilityProps
}: AppDividerProps) {
  const resolvedColor = resolveColor(color);
  const resolvedSpacing = resolveSpacing(spacing);
  const isHorizontal = orientation === 'horizontal';

  return (
    <View
      accessible={accessible}
      testID={testID}
      style={[
        isHorizontal ? styles.horizontal : styles.vertical,
        isHorizontal
          ? {
              height: thickness,
              marginVertical: resolvedSpacing,
              backgroundColor: resolvedColor,
            }
          : {
              width: thickness,
              marginHorizontal: resolvedSpacing,
              backgroundColor: resolvedColor,
            },
        style,
      ]}
      {...accessibilityProps}
    />
  );
}

export type { AppDividerOrientation, AppDividerProps } from './types';
export default AppDivider;
