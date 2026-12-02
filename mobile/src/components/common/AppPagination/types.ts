import type { StyleProp, ViewStyle } from 'react-native';

export type AppPaginationSize = 'small' | 'medium';

export interface AppPaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  maxVisiblePages?: number;
  showFirstLast?: boolean;
  showSummary?: boolean;
  size?: AppPaginationSize;
  disabled?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}
