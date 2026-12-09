import type { StyleProp, ViewStyle } from 'react-native';
import type { AppInputProps } from '../AppInput';

export type AppSearchInputProps = Omit<
  AppInputProps,
  'type' | 'leftIcon' | 'rightIcon' | 'containerStyle'
> & {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  loading?: boolean;
  disabled?: boolean;
  onClear?: () => void;
  debounceMs?: number;
  testID?: string;
  style?: StyleProp<ViewStyle>;
};
