import type { StyleProp, ViewStyle } from 'react-native';

export type AppLoaderSize = 'small' | 'large';

export interface AppLoaderProps {
  label?: string;
  size?: AppLoaderSize;
  color?: string;
  inline?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}
