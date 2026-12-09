import type React from 'react';
import type {
  AccessibilityProps,
  ColorValue,
  GestureResponderEvent,
  StyleProp,
  ViewStyle,
} from 'react-native';
import type { ColorToken, RadiusToken, SpacingToken } from '../../../theme';

export type AppCardVariant = 'default' | 'outlined' | 'elevated' | 'filled';

export type AppCardProps = AccessibilityProps & {
  children?: React.ReactNode;
  variant?: AppCardVariant;
  padding?: SpacingToken | number;
  radius?: RadiusToken | number;
  backgroundColor?: ColorToken | ColorValue;
  onPress?: (event: GestureResponderEvent) => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  testID?: string;
};
