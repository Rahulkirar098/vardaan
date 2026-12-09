import type { StyleProp, ViewStyle } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';

export type AppTabsVariant = 'underline' | 'pill';

export interface AppTabItem {
  label: string;
  value: string;
  disabled?: boolean;
  badge?: string | number;
  icon?: LucideIcon;
}

export interface AppTabsProps {
  tabs: AppTabItem[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  variant?: AppTabsVariant;
  fullWidth?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}
