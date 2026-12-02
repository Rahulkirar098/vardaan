import type { AccessibilityProps, StyleProp, ViewStyle } from 'react-native';

export type AppDatePickerProps = AccessibilityProps & {
  label?: string;
  value?: Date | null;
  onChange: (date: Date | null) => void;
  minimumDate?: Date;
  maximumDate?: Date;
  disabled?: boolean;
  error?: string;
  helperText?: string;
  placeholder?: string;
  required?: boolean;
  testID?: string;
  style?: StyleProp<ViewStyle>;
};
