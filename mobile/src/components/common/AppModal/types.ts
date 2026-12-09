import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';

export type AppModalSize = 'small' | 'medium' | 'large' | 'full';

export interface AppModalProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  children?: ReactNode;
  footer?: ReactNode;
  size?: AppModalSize;
  showCloseButton?: boolean;
  closeOnBackdropPress?: boolean;
  closeOnBackButton?: boolean;
  scrollable?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  testID?: string;
}
