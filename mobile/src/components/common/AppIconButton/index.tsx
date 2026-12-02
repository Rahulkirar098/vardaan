import React from 'react';
import { ActivityIndicator, Pressable, type ColorValue } from 'react-native';
import { colors, type ColorToken } from '../../../theme';
import { AppIcon } from '../AppIcon';
import {
  ICON_BUTTON_DIMENSIONS,
  ICON_BUTTON_ICON_SIZE,
  styles,
  VARIANT_ICON_COLOR,
  variantContainerStyles,
} from './styles';
import type { AppIconButtonProps } from './types';

function resolveColorValue(
  color: ColorToken | ColorValue | undefined,
  fallback: ColorValue,
): ColorValue {
  if (color === undefined) {
    return fallback;
  }
  if (typeof color === 'string' && color in colors) {
    return colors[color as ColorToken];
  }
  return color;
}

export function AppIconButton({
  icon,
  accessibilityLabel,
  variant = 'primary',
  size = 'medium',
  shape = 'circle',
  dimensions,
  iconSize,
  iconColor,
  onPress,
  disabled = false,
  loading = false,
  accessibilityState,
  style,
  testID,
  ...accessibilityProps
}: AppIconButtonProps) {
  const isInteractionDisabled = disabled || loading;
  const buttonDimension = dimensions ?? ICON_BUTTON_DIMENSIONS[size];
  const resolvedIconSize = iconSize ?? ICON_BUTTON_ICON_SIZE[size];
  const resolvedIconColor = disabled
    ? colors.textDisabled
    : resolveColorValue(iconColor, colors[VARIANT_ICON_COLOR[variant]]);

  const disabledStyle = !disabled
    ? undefined
    : variant === 'outline'
      ? styles.disabledOutline
      : variant === 'ghost'
        ? styles.disabledGhost
        : styles.disabledSolid;

  const sizeStyle = {
    width: buttonDimension,
    height: buttonDimension,
  };

  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      accessibilityState={{
        ...accessibilityState,
        disabled: isInteractionDisabled,
        busy: loading,
      }}
      disabled={isInteractionDisabled}
      hitSlop={size === 'small' ? 6 : undefined}
      onPress={isInteractionDisabled ? undefined : onPress}
      style={({ pressed }) => [
        styles.base,
        sizeStyle,
        shape === 'circle' ? styles.circle : styles.rounded,
        variantContainerStyles[variant],
        disabledStyle,
        loading && !disabled ? styles.loading : undefined,
        pressed && !isInteractionDisabled ? styles.pressed : undefined,
        style,
      ]}
      testID={testID}
      {...accessibilityProps}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={resolvedIconColor}
          testID={testID ? `${testID}-loading` : undefined}
        />
      ) : (
        <AppIcon
          icon={icon}
          size={resolvedIconSize}
          color={resolvedIconColor}
        />
      )}
    </Pressable>
  );
}

export type {
  AppIconButtonProps,
  AppIconButtonShape,
  AppIconButtonSize,
  AppIconButtonVariant,
} from './types';
export default AppIconButton;
