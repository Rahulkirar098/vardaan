import type { AccessibilityProps, StyleProp, ViewStyle } from 'react-native';

export type AppTimePickerProps = AccessibilityProps & {
  label?: string;
  /** 24-hour time string in `HH:mm` format (e.g. `"09:30"`, `"17:45"`). */
  value?: string | null;
  onChange: (value: string | null) => void;
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  clearable?: boolean;
  error?: string;
  helperText?: string;
  minuteStep?: number;
  testID?: string;
  style?: StyleProp<ViewStyle>;
};
