import type React from 'react';
import type { AccessibilityProps, StyleProp, ViewStyle } from 'react-native';

export type AppAlertVariant = 'error' | 'success' | 'warning' | 'info';

export type AppAlertProps = AccessibilityProps & {
  message?: string | null;
  title?: string;
  variant?: AppAlertVariant;
  visible?: boolean;
  showIcon?: boolean;
  icon?: React.ReactNode;
  onDismiss?: () => void;
  testID?: string;
  style?: StyleProp<ViewStyle>;
};
