import type React from 'react';
import type { AccessibilityProps, StyleProp, ViewStyle } from 'react-native';

export type AppToastType = 'success' | 'error' | 'warning' | 'info';

export type AppToastOptions = {
  type?: AppToastType;
  title?: string;
  message: string;
  duration?: number;
};

export type AppToastProps = AccessibilityProps &
  AppToastOptions & {
    visible: boolean;
    onDismiss?: () => void;
    testID?: string;
    style?: StyleProp<ViewStyle>;
  };

export type AppToastContextValue = {
  showToast: (options: AppToastOptions) => void;
  hideToast: () => void;
};

export type AppToastProviderProps = {
  children: React.ReactNode;
};
