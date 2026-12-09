import type { ColorValue, StyleProp, ViewStyle } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';
import type { ColorToken } from '../../../theme';

export type AppStatTrendDirection = 'up' | 'down' | 'neutral';

export type AppStatCardVariant = 'regular' | 'compact';

export interface AppStatCardProps {
  label: string;
  value: string | number;
  subtitle?: string;
  icon?: LucideIcon;
  trend?: string | number;
  trendDirection?: AppStatTrendDirection;
  accentColor?: ColorToken | ColorValue;
  variant?: AppStatCardVariant;
  onPress?: () => void;
  disabled?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}
