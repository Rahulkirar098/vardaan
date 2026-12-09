import type { StyleProp, ViewStyle } from 'react-native';
import type { ColorToken } from '../../../theme';

export type AppCalendarEventStatus =
  | 'approved'
  | 'pending'
  | 'rejected'
  | 'info'
  | 'neutral';

export interface AppCalendarEvent {
  id?: string;
  date?: string;
  startDate?: string;
  endDate?: string;
  status?: AppCalendarEventStatus;
}

export interface AppCalendarLegendItem {
  label: string;
  color: ColorToken;
}

export interface AppCalendarProps {
  events?: readonly AppCalendarEvent[];
  selectedDate?: string;
  onDateSelect?: (dateStr: string, dateObj: Date) => void;
  month?: number;
  year?: number;
  onMonthChange?: (year: number, month: number) => void;
  initialDate?: Date;
  showTodayButton?: boolean;
  legend?: readonly AppCalendarLegendItem[];
  style?: StyleProp<ViewStyle>;
  testID?: string;
}
