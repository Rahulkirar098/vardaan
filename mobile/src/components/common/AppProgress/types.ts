import type {
  AccessibilityProps,
  ColorValue,
  StyleProp,
  ViewStyle,
} from 'react-native';
import type { ColorToken } from '../../../theme';

export type AppProgressProps = AccessibilityProps & {
  value?: number;
  indeterminate?: boolean;
  label?: string;
  showPercentage?: boolean;
  height?: number;
  color?: ColorToken | ColorValue;
  trackColor?: ColorToken | ColorValue;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};
