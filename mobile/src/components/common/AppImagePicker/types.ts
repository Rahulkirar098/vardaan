import type { StyleProp, ViewStyle } from 'react-native';

export interface AppPickedImage {
  uri: string;
  fileName?: string;
  mimeType?: string;
  fileSizeBytes?: number;
  width?: number;
  height?: number;
}

export interface AppImagePickerProps {
  label?: string;
  value: AppPickedImage | null;
  onSelectPress: () => void | Promise<void>;
  onRemove: () => void;
  maxFileSizeBytes?: number;
  maxWidth?: number;
  maxHeight?: number;
  quality?: number;
  loading?: boolean;
  disabled?: boolean;
  required?: boolean;
  error?: string;
  helperText?: string;
  placeholder?: string;
  buttonLabel?: string;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}
