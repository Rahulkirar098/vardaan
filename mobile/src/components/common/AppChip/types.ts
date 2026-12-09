import type { StyleProp, ViewStyle } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';

export type AppChipVariant = 'filled' | 'outlined' | 'soft';

export type AppChipColor =
  | 'primary'
  | 'success'
  | 'error'
  | 'warning'
  | 'info'
  | 'neutral';

export interface AppChipProps {
  label: string;
  variant?: AppChipVariant;
  color?: AppChipColor;
  leadingIcon?: LucideIcon;
  selected?: boolean;
  removable?: boolean;
  disabled?: boolean;
  onPress?: () => void;
  onRemove?: () => void;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}
