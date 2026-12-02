import type {
  AccessibilityProps,
  StyleProp,
  TextStyle,
  ViewStyle,
} from 'react-native';

export type AppBadgeVariant =
  | 'success'
  | 'error'
  | 'warning'
  | 'info'
  | 'neutral';

export type AppBadgeProps = AccessibilityProps & {
  label: string;
  variant?: AppBadgeVariant;
  showDot?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  testID?: string;
};
