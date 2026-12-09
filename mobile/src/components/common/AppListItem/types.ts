import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';
import type { AppAvatarProps } from '../AppAvatar';
import type { AppBadgeProps } from '../AppBadge';

export interface AppListItemProps {
  title: string;
  subtitle?: string;
  leading?: ReactNode;
  leftIcon?: LucideIcon;
  trailing?: ReactNode;
  rightIcon?: LucideIcon;
  avatar?: AppAvatarProps;
  badge?: AppBadgeProps;
  showChevron?: boolean;
  onPress?: () => void;
  disabled?: boolean;
  showDivider?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  testID?: string;
}
