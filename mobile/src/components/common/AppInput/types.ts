import type React from 'react';
import type {
  StyleProp,
  TextInput,
  TextInputProps,
  TextStyle,
  ViewStyle,
} from 'react-native';

export type AppInputRef = React.ComponentRef<typeof TextInput>;

export type AppInputType = 'text' | 'email' | 'password' | 'number' | 'phone';

export type AppInputProps = Omit<
  TextInputProps,
  'value' | 'onChangeText' | 'placeholder' | 'editable' | 'maxLength' | 'style'
> & {
  label?: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  type?: AppInputType;
  error?: string;
  helperText?: string;
  disabled?: boolean;
  required?: boolean;
  showPasswordToggle?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  maxLength?: number;
  containerStyle?: StyleProp<ViewStyle>;
  inputContainerStyle?: StyleProp<ViewStyle>;
  inputStyle?: StyleProp<TextStyle>;
};
