import type {
  AccessibilityProps,
  ColorValue,
  StyleProp,
  ViewStyle,
} from 'react-native';
import type { ColorToken } from '../../../theme';

export type AppLoaderSize = 'small' | 'medium' | 'large';

export type AppLoaderProps = AccessibilityProps & {
  size?: AppLoaderSize;
  message?: string;
  fullScreen?: boolean;
  color?: ColorToken | ColorValue;
  testID?: string;
  style?: StyleProp<ViewStyle>;
};
