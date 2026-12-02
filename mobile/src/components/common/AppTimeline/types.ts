import type { ReactNode } from 'react';
import type { ColorValue, StyleProp, ViewStyle } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';
import type { ColorToken } from '../../../theme';

export type AppTimelineStatus = 'completed' | 'active' | 'pending' | 'error';

export interface AppTimelineItem {
  id?: string;
  title: string;
  description?: string;
  timestamp?: string;
  icon?: LucideIcon;
  color?: ColorToken | ColorValue;
  status?: AppTimelineStatus;
  renderContent?: () => ReactNode;
}

export interface AppTimelineProps {
  items: AppTimelineItem[];
  renderItem?: (item: AppTimelineItem, index: number) => ReactNode;
  emptyTitle?: string;
  emptyDescription?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}
