import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';

export type AppTooltipPlacement = 'top' | 'bottom' | 'left' | 'right';

export interface AppTooltipProps {
  text: string;
  content?: ReactNode;
  children?: ReactNode;
  trigger?: ReactNode;
  placement?: AppTooltipPlacement;
  visible?: boolean;
  defaultVisible?: boolean;
  onVisibleChange?: (visible: boolean) => void;
  toggleOnPress?: boolean;
  maxWidth?: number;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  tooltipStyle?: StyleProp<ViewStyle>;
  testID?: string;
}
