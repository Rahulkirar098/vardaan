import type React from 'react';
import type {
  AccessibilityProps,
  ColorValue,
  StyleProp,
  ViewStyle,
} from 'react-native';
import type { ColorToken } from '../../../theme';

export type AppHeaderTitleAlignment = 'left' | 'center';

export type AppHeaderProps = AccessibilityProps & {
  title: string;
  subtitle?: string;
  showBackButton?: boolean;
  onBackPress?: () => void;
  leftElement?: React.ReactNode;
  rightElement?: React.ReactNode;
  backgroundColor?: ColorToken | ColorValue;
  titleAlignment?: AppHeaderTitleAlignment;
  safeArea?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};
