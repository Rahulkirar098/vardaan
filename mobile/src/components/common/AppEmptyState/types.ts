import type React from 'react';
import type { AccessibilityProps, StyleProp, ViewStyle } from 'react-native';

export type AppEmptyStateProps = AccessibilityProps & {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  centered?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};
