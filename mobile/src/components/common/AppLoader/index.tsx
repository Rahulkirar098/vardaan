import React from 'react';
import { ActivityIndicator, View, type ColorValue } from 'react-native';
import { colors, type ColorToken } from '../../../theme';
import { AppText } from '../AppText';
import { styles } from './styles';
import type { AppLoaderProps, AppLoaderSize } from './types';

const resolveColor = (
  value: ColorToken | ColorValue | undefined,
): ColorValue => {
  if (value === undefined) return colors.primary;
  if (typeof value === 'string' && value in colors) {
    return colors[value as ColorToken];
  }
  return value;
};

const INDICATOR_SIZE_MAP: Record<AppLoaderSize, 'small' | 'large' | number> = {
  small: 'small',
  medium: 28,
  large: 'large',
};

export function AppLoader({
  size = 'medium',
  message,
  fullScreen = false,
  color,
  testID,
  style,
  accessibilityLabel,
  accessibilityState,
  ...accessibilityProps
}: AppLoaderProps) {
  const resolvedColor = resolveColor(color);

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel ?? message ?? 'Loading'}
      accessibilityState={{
        ...accessibilityState,
        busy: true,
      }}
      style={[fullScreen ? styles.fullScreen : styles.container, style]}
      testID={testID}
      {...accessibilityProps}
    >
      <ActivityIndicator
        size={INDICATOR_SIZE_MAP[size]}
        color={resolvedColor}
        testID={testID ? `${testID}-indicator` : undefined}
      />
      {message ? (
        <AppText variant="bodySmall" color="textSecondary" align="center">
          {message}
        </AppText>
      ) : null}
    </View>
  );
}

export type { AppLoaderProps, AppLoaderSize } from './types';
export default AppLoader;
