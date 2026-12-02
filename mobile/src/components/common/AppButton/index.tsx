import React from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';
import { colors } from '../../../theme';
import { AppText } from '../AppText';
import {
  baseStyles,
  sizeContainerStyles,
  sizeTextVariants,
  variantContainerStyles,
  variantTextColors,
} from './styles';
import type { AppButtonProps } from './types';

const SMALL_BUTTON_HIT_SLOP = { top: 6, bottom: 6, left: 4, right: 4 };

export function AppButton({
  title,
  variant = 'primary',
  size = 'medium',
  onPress,
  disabled = false,
  loading = false,
  fullWidth = false,
  leftIcon,
  rightIcon,
  accessibilityLabel,
  accessibilityState,
  testID,
  style,
  textStyle,
  ...accessibilityProps
}: AppButtonProps) {
  const isInteractionDisabled = disabled || loading;

  const getDisabledStyle = () => {
    if (!disabled) return undefined;
    if (variant === 'outline') return baseStyles.disabledOutlineContainer;
    if (variant === 'text') return baseStyles.disabledTextContainer;
    return baseStyles.disabledContainer;
  };

  const textColor = disabled ? 'textDisabled' : variantTextColors[variant];
  const indicatorColor = colors[textColor];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{
        ...accessibilityState,
        disabled: isInteractionDisabled,
        busy: loading,
      }}
      disabled={isInteractionDisabled}
      hitSlop={size === 'small' ? SMALL_BUTTON_HIT_SLOP : undefined}
      onPress={isInteractionDisabled ? undefined : onPress}
      testID={testID}
      style={({ pressed }) => [
        baseStyles.button,
        sizeContainerStyles[size],
        variantContainerStyles[variant],
        fullWidth && baseStyles.fullWidth,
        getDisabledStyle(),
        loading && !disabled && baseStyles.loading,
        pressed && !isInteractionDisabled && baseStyles.pressed,
        style,
      ]}
      {...accessibilityProps}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={indicatorColor}
          testID={testID ? `${testID}-loading` : undefined}
        />
      ) : leftIcon ? (
        <View style={baseStyles.iconSlot}>{leftIcon}</View>
      ) : null}

      <AppText
        variant={sizeTextVariants[size]}
        weight="semibold"
        color={textColor}
        numberOfLines={1}
        style={textStyle}
      >
        {title}
      </AppText>

      {!loading && rightIcon ? (
        <View style={baseStyles.iconSlot}>{rightIcon}</View>
      ) : null}
    </Pressable>
  );
}

export type {
  AppButtonProps,
  AppButtonSize,
  AppButtonVariant,
} from './types';
export default AppButton;
