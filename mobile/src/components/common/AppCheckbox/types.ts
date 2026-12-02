import type { AccessibilityProps, StyleProp, ViewStyle } from 'react-native';

export type AppCheckboxSize = 'small' | 'medium' | 'large';

export type AppCheckboxProps = AccessibilityProps & {
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (checked: boolean) => void;
  label?: string;
  description?: string;
  disabled?: boolean;
  error?: string;
  size?: AppCheckboxSize;
  testID?: string;
  style?: StyleProp<ViewStyle>;
};
