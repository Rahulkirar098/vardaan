import type { AccessibilityProps, StyleProp, ViewStyle } from 'react-native';

export type AppSelectOption = {
  label: string;
  value: string;
  disabled?: boolean;
};

export type AppSelectProps = AccessibilityProps & {
  label?: string;
  value?: string | null;
  onChange: (value: string | null) => void;
  options: AppSelectOption[];
  placeholder?: string;
  disabled?: boolean;
  error?: string;
  helperText?: string;
  searchable?: boolean;
  clearable?: boolean;
  required?: boolean;
  loading?: boolean;
  emptyText?: string;
  testID?: string;
  style?: StyleProp<ViewStyle>;
};
