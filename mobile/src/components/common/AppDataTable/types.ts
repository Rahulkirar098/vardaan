import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';

export type AppDataTableAlign = 'left' | 'center' | 'right';

export interface AppDataTableColumn<T> {
  key: string;
  title: string;
  width?: number;
  flex?: number;
  align?: AppDataTableAlign;
  renderCell?: (row: T, rowIndex: number) => ReactNode;
}

export interface AppDataTableProps<T> {
  columns: AppDataTableColumn<T>[];
  data: T[];
  keyExtractor?: (row: T, index: number) => string;
  onRowPress?: (row: T, index: number) => void;
  loading?: boolean;
  loadingMessage?: string;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyActionLabel?: string;
  onEmptyAction?: () => void;
  striped?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}
