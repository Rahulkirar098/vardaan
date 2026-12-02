import type React from 'react';
import type { AccessibilityProps, StyleProp, ViewStyle } from 'react-native';

export type AppRadioProps = AccessibilityProps & {
  value: string;
  selected?: boolean;
  onChange?: (value: string) => void;
  label?: string;
  description?: string;
  disabled?: boolean;
  testID?: string;
  style?: StyleProp<ViewStyle>;
};

export type AppRadioGroupProps = AccessibilityProps & {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};
