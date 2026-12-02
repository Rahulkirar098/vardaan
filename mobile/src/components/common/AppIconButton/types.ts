import type {
  AccessibilityProps,
  ColorValue,
  GestureResponderEvent,
  StyleProp,
  ViewStyle,
} from 'react-native';
import type { LucideIcon } from 'lucide-react-native';
import type { ColorToken, IconSizeToken } from '../../../theme';

export type AppIconButtonVariant =
  | 'primary'
  | 'secondary'
  | 'outline'
  | 'ghost'
  | 'danger';

export type AppIconButtonSize = 'small' | 'medium' | 'large';

export type AppIconButtonShape = 'circle' | 'rounded';

export interface AppIconButtonProps extends AccessibilityProps {
  icon: LucideIcon;
  accessibilityLabel: string;
  variant?: AppIconButtonVariant;
  size?: AppIconButtonSize;
  shape?: AppIconButtonShape;
  dimensions?: number;
  iconSize?: IconSizeToken;
  iconColor?: ColorToken | ColorValue;
  onPress?: (event: GestureResponderEvent) => void;
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}
