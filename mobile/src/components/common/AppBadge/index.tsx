import React from 'react';
import { View } from 'react-native';
import { colors } from '../../../theme';
import { AppText } from '../AppText';
import { styles, variantContainerStyles, variantTextColors } from './styles';
import type { AppBadgeProps } from './types';

export function AppBadge({
  label,
  variant = 'neutral',
  showDot = false,
  style,
  textStyle,
  testID,
  accessibilityLabel,
  ...accessibilityProps
}: AppBadgeProps) {
  const textColor = variantTextColors[variant];

  return (
    <View
      accessibilityLabel={accessibilityLabel ?? label}
      style={[styles.badge, variantContainerStyles[variant], style]}
      testID={testID}
      {...accessibilityProps}
    >
      {showDot ? (
        <View
          style={[styles.dot, { backgroundColor: colors[textColor] }]}
          testID={testID ? `${testID}-dot` : undefined}
        />
      ) : null}
      <AppText
        variant="caption"
        weight="medium"
        color={textColor}
        numberOfLines={1}
        style={textStyle}
      >
        {label}
      </AppText>
    </View>
  );
}

export type { AppBadgeProps, AppBadgeVariant } from './types';
export default AppBadge;
