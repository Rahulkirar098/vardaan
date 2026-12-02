import type React from 'react';
import type { AccessibilityProps, StyleProp, ViewStyle } from 'react-native';

export type AppErrorStateProps = AccessibilityProps & {
  title: string;
  message?: string;
  retryLabel?: string;
  onRetry?: () => void;
  retrying?: boolean;
  retryDisabled?: boolean;
  icon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};
