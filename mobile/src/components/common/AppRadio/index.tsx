import React from 'react';
import { Pressable, View } from 'react-native';
import { AppText } from '../AppText';
import { styles } from './styles';
import type { AppRadioGroupProps, AppRadioProps } from './types';

const RADIO_HIT_SLOP = { top: 8, bottom: 8, left: 8, right: 8 };

type RadioGroupContextValue = {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
};

const RadioGroupContext = React.createContext<RadioGroupContextValue | null>(
  null,
);

export function AppRadioGroup({
  value,
  onChange,
  disabled = false,
  children,
  style,
  testID,
  ...accessibilityProps
}: AppRadioGroupProps) {
  const contextValue = React.useMemo(
    () => ({ value, onChange, disabled }),
    [value, onChange, disabled],
  );

  return (
    <RadioGroupContext.Provider value={contextValue}>
      <View
        accessibilityRole="radiogroup"
        style={[styles.group, style]}
        testID={testID}
        {...accessibilityProps}
      >
        {children}
      </View>
    </RadioGroupContext.Provider>
  );
}

export function AppRadio({
  value,
  selected,
  onChange,
  label,
  description,
  disabled = false,
  testID,
  style,
  accessibilityLabel,
  accessibilityHint,
  accessibilityState,
  ...accessibilityProps
}: AppRadioProps) {
  const group = React.useContext(RadioGroupContext);
  const isSelected = group ? group.value === value : Boolean(selected);
  const isDisabled = Boolean(group?.disabled || disabled);

  const handlePress = () => {
    if (isDisabled) return;
    if (group) {
      group.onChange(value);
    } else {
      onChange?.(value);
    }
  };

  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={accessibilityLabel ?? label ?? value}
      accessibilityHint={accessibilityHint ?? description}
      accessibilityState={{
        ...accessibilityState,
        selected: isSelected,
        disabled: isDisabled,
      }}
      disabled={isDisabled}
      hitSlop={RADIO_HIT_SLOP}
      onPress={isDisabled ? undefined : handlePress}
      style={[styles.row, style]}
      testID={testID}
      {...accessibilityProps}
    >
      <View
        style={[
          styles.outerCircle,
          isSelected && styles.outerCircleSelected,
          isDisabled && styles.outerCircleDisabled,
        ]}
      >
        {isSelected ? (
          <View
            style={[
              styles.innerDot,
              isDisabled && styles.innerDotDisabled,
            ]}
          />
        ) : null}
      </View>

      {label || description ? (
        <View style={styles.textContainer}>
          {label ? (
            <AppText
              variant="bodySmall"
              weight="medium"
              color={isDisabled ? 'textDisabled' : 'textPrimary'}
            >
              {label}
            </AppText>
          ) : null}
          {description ? (
            <AppText
              variant="caption"
              color={isDisabled ? 'textDisabled' : 'textSecondary'}
            >
              {description}
            </AppText>
          ) : null}
        </View>
      ) : null}
    </Pressable>
  );
}

export type { AppRadioGroupProps, AppRadioProps } from './types';
export default AppRadio;
