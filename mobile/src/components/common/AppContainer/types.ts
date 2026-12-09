import type React from 'react';
import type {
  ColorValue,
  ScrollViewProps,
  StyleProp,
  ViewStyle,
} from 'react-native';
import type { SafeAreaViewProps } from 'react-native-safe-area-context';
import type { ColorToken, SpacingToken } from '../../../theme';

export type AppContainerProps = Omit<
  ScrollViewProps,
  'style' | 'contentContainerStyle' | 'children'
> & {
  children?: React.ReactNode;
  padding?: SpacingToken | number;
  paddingHorizontal?: SpacingToken | number;
  paddingVertical?: SpacingToken | number;
  backgroundColor?: ColorToken | ColorValue;
  scrollable?: boolean;
  safeArea?: boolean;
  edges?: SafeAreaViewProps['edges'];
  style?: StyleProp<ViewStyle>;
  contentContainerStyle?: StyleProp<ViewStyle>;
};
