import type { AccessibilityProps, StyleProp, ViewStyle } from 'react-native';

export type AppSwitchProps = AccessibilityProps & {
  value?: boolean;
  defaultValue?: boolean;
  onValueChange?: (value: boolean) => void;
  label?: string;
  description?: string;
  disabled?: boolean;
  testID?: string;
  style?: StyleProp<ViewStyle>;
};
