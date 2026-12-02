import type { StyleProp, ViewStyle } from 'react-native';

export interface AppDateRange {
  startDate: Date | null;
  endDate: Date | null;
}

export interface AppDateRangePickerProps {
  label?: string;
  value?: AppDateRange | null;
  onChange: (range: AppDateRange | null) => void;
  minimumDate?: Date;
  maximumDate?: Date;
  formatDate?: (date: Date) => string;
  placeholder?: string;
  startLabel?: string;
  endLabel?: string;
  disabled?: boolean;
  required?: boolean;
  clearable?: boolean;
  error?: string;
  helperText?: string;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}
