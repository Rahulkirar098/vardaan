import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';

export interface AppDataTableColumn<TRow = Record<string, unknown>> {
  key: string;
  label: string;
  width?: number;
  align?: 'left' | 'center' | 'right';
  render?: (row: TRow, index: number) => ReactNode;
  empty?: string;
}

export interface AppDataTableProps<TRow = Record<string, unknown>> {
  columns: readonly AppDataTableColumn<TRow>[];
  rows: readonly TRow[];
  getRowKey?: (row: TRow, index: number) => string;
  showSerialNumber?: boolean;
  serialNumberLabel?: string;
  renderActions?: (row: TRow, index: number) => ReactNode;
  loading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  pagination?: boolean;
  page?: number;
  rowsPerPage?: number;
  totalRows?: number;
  onPageChange?: (nextPage: number) => void;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}
