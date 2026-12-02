import type {
  AccessibilityProps,
  DimensionValue,
  StyleProp,
  ViewStyle,
} from 'react-native';
import type { RadiusToken, SpacingToken } from '../../../theme';

export type AppSkeletonVariant = 'rectangular' | 'circular';

export type AppSkeletonProps = AccessibilityProps & {
  width?: DimensionValue;
  height?: DimensionValue;
  borderRadius?: RadiusToken | number;
  variant?: AppSkeletonVariant;
  count?: number;
  gap?: SpacingToken | number;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};
