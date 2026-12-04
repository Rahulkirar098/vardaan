import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import type { AppTextAlign } from '../../components/common';

export interface AuthLayoutProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
  headerAlign?: AppTextAlign;
  showBrandHeader?: boolean;
  showBackButton?: boolean;
  onBackPress?: () => void;
  backAccessibilityLabel?: string;
  brandTitle?: string;
  brandSubtitle?: string;
  testID?: string;
  style?: StyleProp<ViewStyle>;
  cardStyle?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
}
