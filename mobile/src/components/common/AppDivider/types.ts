import type {
  AccessibilityProps,
  ColorValue,
  StyleProp,
  ViewStyle,
} from 'react-native';
import type { ColorToken, SpacingToken } from '../../../theme';

export type AppDividerOrientation = 'horizontal' | 'vertical';

export type AppDividerProps = AccessibilityProps & {
  orientation?: AppDividerOrientation;
  color?: ColorToken | ColorValue;
  thickness?: number;
  spacing?: SpacingToken | number;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};
