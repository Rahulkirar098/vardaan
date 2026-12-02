import type { StyleProp, ViewStyle } from 'react-native';

export interface AppPickedFile {
  id?: string;
  name: string;
  uri?: string;
  mimeType?: string;
  sizeBytes?: number;
}

export interface AppFilePickerProps {
  label?: string;
  files: AppPickedFile[];
  onSelectPress: () => void | Promise<void>;
  onRemoveFile: (file: AppPickedFile, index: number) => void;
  allowedTypes?: string[];
  maxFileSizeBytes?: number;
  multiple?: boolean;
  maxFiles?: number;
  loading?: boolean;
  disabled?: boolean;
  required?: boolean;
  error?: string;
  helperText?: string;
  buttonLabel?: string;
  emptyText?: string;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}
