import type { StyleProp, ViewStyle } from 'react-native';

export interface AppOtpInputProps {
  length?: number;
  value?: string;
  defaultValue?: string;
  onChange?: (otp: string) => void;
  onComplete?: (otp: string) => void;
  label?: string;
  error?: string;
  helperText?: string;
  disabled?: boolean;
  secureTextEntry?: boolean;
  autoFocus?: boolean;
  required?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}
