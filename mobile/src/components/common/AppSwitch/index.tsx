import React from 'react';
import { Switch, View } from 'react-native';
import { colors } from '../../../theme';
import { AppText } from '../AppText';
import { styles } from './styles';
import type { AppSwitchProps } from './types';

export function AppSwitch({
  value,
  defaultValue = false,
  onValueChange,
  label,
  description,
  disabled = false,
  testID,
  style,
  accessibilityLabel,
  accessibilityHint,
  accessibilityState,
  ...accessibilityProps
}: AppSwitchProps) {
  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = React.useState(defaultValue);
  const resolvedValue = isControlled ? value : internalValue;

  const handleValueChange = (nextValue: boolean) => {
    if (disabled) return;
    if (!isControlled) {
      setInternalValue(nextValue);
    }
    onValueChange?.(nextValue);
  };

  return (
    <View style={[styles.row, style]}>
      {label || description ? (
        <View style={styles.textContainer}>
          {label ? (
            <AppText
              variant="bodySmall"
              weight="medium"
              color={disabled ? 'textDisabled' : 'textPrimary'}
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

      <Switch
        value={resolvedValue}
        onValueChange={handleValueChange}
        disabled={disabled}
        trackColor={{
          false: colors.border,
          true: colors.primaryLight,
        }}
        thumbColor={
          disabled
            ? colors.textDisabled
            : resolvedValue
              ? colors.primary
              : colors.surface
        }
        ios_backgroundColor={colors.border}
        accessibilityRole="switch"
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityHint={accessibilityHint ?? description}
        accessibilityState={{
          ...accessibilityState,
          checked: resolvedValue,
          disabled,
        }}
        testID={testID}
        {...accessibilityProps}
      />
    </View>
  );
}

export type { AppSwitchProps } from './types';
export default AppSwitch;
