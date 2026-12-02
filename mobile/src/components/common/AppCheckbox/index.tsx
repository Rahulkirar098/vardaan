import React from 'react';
import { Pressable, View } from 'react-native';
import { Check } from 'lucide-react-native';
import { colors, type IconSizeToken } from '../../../theme';
import { AppIcon } from '../AppIcon';
import { AppText } from '../AppText';
import { sizeStyles, styles } from './styles';
import type { AppCheckboxProps, AppCheckboxSize } from './types';

const CHECKBOX_HIT_SLOP = { top: 8, bottom: 8, left: 8, right: 8 };

const ICON_SIZE_BY_CHECKBOX: Record<AppCheckboxSize, IconSizeToken> = {
  small: 'xs',
  medium: 'sm',
  large: 'md',
};

export function AppCheckbox({
  checked,
  defaultChecked = false,
  onChange,
  label,
  description,
  disabled = false,
  error,
  size = 'medium',
  testID,
  style,
  accessibilityLabel,
  accessibilityHint,
  accessibilityState,
  ...accessibilityProps
}: AppCheckboxProps) {
  const isControlled = checked !== undefined;
  const [internalChecked, setInternalChecked] = React.useState(defaultChecked);
  const resolvedChecked = isControlled ? checked : internalChecked;
  const hasError = Boolean(error);

  const handlePress = () => {
    if (disabled) return;
    const nextChecked = !resolvedChecked;
    if (!isControlled) {
      setInternalChecked(nextChecked);
    }
    onChange?.(nextChecked);
  };

  return (
    <View style={[styles.wrapper, style]}>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityHint={accessibilityHint ?? description}
        accessibilityState={{
          ...accessibilityState,
          checked: resolvedChecked,
          disabled,
        }}
        disabled={disabled}
        hitSlop={CHECKBOX_HIT_SLOP}
        onPress={disabled ? undefined : handlePress}
        style={styles.row}
        testID={testID}
        {...accessibilityProps}
      >
        <View
          style={[
            styles.box,
            sizeStyles[size],
            resolvedChecked && styles.boxChecked,
            hasError && !resolvedChecked && styles.boxError,
            disabled && !resolvedChecked && styles.boxDisabled,
            disabled && resolvedChecked && styles.boxCheckedDisabled,
          ]}
        >
          {resolvedChecked ? (
            <AppIcon
              icon={Check}
              size={ICON_SIZE_BY_CHECKBOX[size]}
              color={colors.white}
              strokeWidth={2.5}
            />
          ) : null}
        </View>

        {label || description ? (
          <View style={styles.textContainer}>
            {label ? (
              <AppText
                variant="bodySmall"
                weight="medium"
                color={
                  disabled ? 'textDisabled' : hasError ? 'error' : 'textPrimary'
                }
              >
                {label}
              </AppText>
            ) : null}
            {description ? (
              <AppText
                variant="caption"
                color={disabled ? 'textDisabled' : 'textSecondary'}
              >
                {description}
              </AppText>
            ) : null}
          </View>
        ) : null}
      </Pressable>

      {error ? (
        <AppText
          variant="caption"
          color="error"
          accessibilityRole="alert"
          style={styles.errorText}
        >
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

export type { AppCheckboxProps, AppCheckboxSize } from './types';
export default AppCheckbox;
