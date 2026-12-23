import React from 'react';
import { Pressable, View } from 'react-native';
import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { colors, type ColorToken } from '../../../theme';
import { getCalendarDateKey, getLocalDateKey, MONTHS_LONG, pad2 } from '../../../utils';
import { AppButton } from '../AppButton';
import { AppCard } from '../AppCard';
import { AppDivider } from '../AppDivider';
import { AppIconButton } from '../AppIconButton';
import { AppText } from '../AppText';
import { styles } from './styles';
import type { AppCalendarEvent, AppCalendarProps } from './types';

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'] as const;

interface CalendarDayCell {
  date: Date;
  dateStr: string;
  dayNumber: number;
  isCurrentMonth: boolean;
}

function buildMonthGrid(year: number, month: number): CalendarDayCell[] {
  const firstDayOfMonth = new Date(year, month, 1);
  const startWeekday = firstDayOfMonth.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const gridStart = new Date(year, month, 1 - startWeekday);
  const totalCells = startWeekday + daysInMonth > 35 ? 42 : 35;

  const cells: CalendarDayCell[] = [];
  for (let i = 0; i < totalCells; i += 1) {
    const cellDate = new Date(
      gridStart.getFullYear(),
      gridStart.getMonth(),
      gridStart.getDate() + i,
    );
    const dateStr = `${cellDate.getFullYear()}-${pad2(cellDate.getMonth() + 1)}-${pad2(cellDate.getDate())}`;
    cells.push({
      date: cellDate,
      dateStr,
      dayNumber: cellDate.getDate(),
      isCurrentMonth: cellDate.getMonth() === month,
    });
  }

  return cells;
}

function resolveStatusDotColor(dayEvents: readonly AppCalendarEvent[]): ColorToken | null {
  if (dayEvents.some(ev => ev.status === 'approved')) return 'success';
  if (dayEvents.some(ev => ev.status === 'pending')) return 'warning';
  if (dayEvents.some(ev => ev.status === 'rejected')) return 'error';
  if (dayEvents.some(ev => ev.status === 'info')) return 'info';
  if (dayEvents.some(ev => ev.status === 'neutral')) return 'textSecondary';
  return null;
}

export function AppCalendar({
  events = [],
  selectedDate: controlledSelectedDate,
  onDateSelect,
  month,
  year,
  onMonthChange,
  initialDate,
  showTodayButton = true,
  legend,
  style,
  testID,
}: AppCalendarProps) {
  const todayStr = getLocalDateKey(new Date());

  const [visibleMonth, setVisibleMonth] = React.useState<{
    year: number;
    month: number;
  }>(() => {
    const base = initialDate ?? new Date();
    return {
      year: year ?? base.getFullYear(),
      month: month !== undefined ? month - 1 : base.getMonth(),
    };
  });

  React.useEffect(() => {
    if (year !== undefined && month !== undefined) {
      const targetMonth = month - 1;
      setVisibleMonth(prev =>
        prev.year === year && prev.month === targetMonth
          ? prev
          : { year, month: targetMonth },
      );
    }
  }, [year, month]);

  const [internalSelectedDate, setInternalSelectedDate] =
    React.useState<string>(todayStr);
  const selectedDateStr = controlledSelectedDate ?? internalSelectedDate;

  const eventsByDate = React.useMemo(() => {
    const map = new Map<string, AppCalendarEvent[]>();

    events.forEach(item => {
      const resolveBoundKey = (raw?: string | null) => {
        if (!raw) return '';
        const trimmed = raw.trim();
        const isUtcBoundary =
          /^\d{4}-\d{2}-\d{2}$/.test(trimmed) ||
          /T(00:00:00(?:\.000)?|23:59:59(?:\.999)?)Z$/i.test(trimmed);
        return isUtcBoundary ? getCalendarDateKey(trimmed) : getLocalDateKey(trimmed);
      };

      const startKey = item.startDate
        ? resolveBoundKey(item.startDate)
        : item.date
          ? resolveBoundKey(item.date)
          : '';
      const endKey = item.endDate ? resolveBoundKey(item.endDate) : startKey;
      if (!startKey) return;

      const [sy, sm, sd] = startKey.split('-').map(Number);
      const [ey, em, ed] = (endKey || startKey).split('-').map(Number);
      const cursor = new Date(sy, sm - 1, sd);
      const end = new Date(ey, em - 1, ed);
      if (Number.isNaN(cursor.getTime()) || Number.isNaN(end.getTime())) return;

      while (cursor <= end) {
        const key = `${cursor.getFullYear()}-${pad2(cursor.getMonth() + 1)}-${pad2(cursor.getDate())}`;
        const existing = map.get(key);
        if (existing) {
          existing.push(item);
        } else {
          map.set(key, [item]);
        }
        cursor.setDate(cursor.getDate() + 1);
      }
    });

    return map;
  }, [events]);

  const days = React.useMemo(
    () => buildMonthGrid(visibleMonth.year, visibleMonth.month),
    [visibleMonth.year, visibleMonth.month],
  );

  const updateVisibleMonth = (nextYear: number, nextMonth0: number) => {
    if (nextYear === visibleMonth.year && nextMonth0 === visibleMonth.month) {
      return;
    }
    setVisibleMonth({ year: nextYear, month: nextMonth0 });
    onMonthChange?.(nextYear, nextMonth0 + 1);
  };

  const handleMonthStep = (delta: -1 | 1) => {
    const next = new Date(visibleMonth.year, visibleMonth.month + delta, 1);
    updateVisibleMonth(next.getFullYear(), next.getMonth());
  };

  const handleTodayPress = () => {
    const now = new Date();
    updateVisibleMonth(now.getFullYear(), now.getMonth());
    const nowKey = getLocalDateKey(now);
    setInternalSelectedDate(nowKey);
    onDateSelect?.(nowKey, now);
  };

  const handleDayPress = (cell: CalendarDayCell) => {
    setInternalSelectedDate(cell.dateStr);
    if (!cell.isCurrentMonth) {
      updateVisibleMonth(cell.date.getFullYear(), cell.date.getMonth());
    }
    onDateSelect?.(cell.dateStr, cell.date);
  };

  return (
    <AppCard
      padding="lg"
      radius="xl"
      style={[styles.card, style]}
      testID={testID}
      variant="elevated"
    >
      <View style={styles.body}>
        <View style={styles.headerRow}>
          <View style={styles.navGroup}>
            <AppIconButton
              accessibilityLabel="Previous month"
              icon={ChevronLeft}
              onPress={() => handleMonthStep(-1)}
              size="small"
              style={styles.navButton}
              testID={testID ? `${testID}-prev-month` : undefined}
              variant="ghost"
            />
            <AppText
              numberOfLines={1}
              style={styles.monthLabel}
              testID={testID ? `${testID}-month-label` : undefined}
              variant="h3"
              weight="bold"
            >
              {`${MONTHS_LONG[visibleMonth.month]} ${visibleMonth.year}`}
            </AppText>
            <AppIconButton
              accessibilityLabel="Next month"
              icon={ChevronRight}
              onPress={() => handleMonthStep(1)}
              size="small"
              style={styles.navButton}
              testID={testID ? `${testID}-next-month` : undefined}
              variant="ghost"
            />
          </View>

          {showTodayButton ? (
            <AppButton
              accessibilityLabel="Jump to today"
              onPress={handleTodayPress}
              size="small"
              testID={testID ? `${testID}-today-button` : undefined}
              title="Today"
              variant="outline"
            />
          ) : null}
        </View>

        <View style={styles.weekRow}>
          {WEEKDAYS.map(day => (
            <View key={day} style={styles.weekDayCell}>
              <AppText color="textSecondary" variant="caption" weight="semibold">
                {day}
              </AppText>
            </View>
          ))}
        </View>

        <View style={styles.grid}>
          {days.map(cell => {
            const isSelected = cell.dateStr === selectedDateStr;
            const isToday = cell.dateStr === todayStr;
            const dayEvents = eventsByDate.get(cell.dateStr) ?? [];
            const dotColorToken = resolveStatusDotColor(dayEvents);

            return (
              <View key={cell.dateStr} style={styles.dayCellWrapper}>
                <Pressable
                  accessibilityLabel={cell.dateStr}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                  onPress={() => handleDayPress(cell)}
                  style={({ pressed }) => [
                    styles.dayCell,
                    !cell.isCurrentMonth && styles.dayCellOutside,
                    isToday && !isSelected && styles.dayCellToday,
                    isSelected && styles.dayCellSelected,
                    pressed && styles.dayCellPressed,
                  ]}
                  testID={testID ? `${testID}-day-${cell.dateStr}` : undefined}
                >
                  <AppText
                    color={
                      isSelected || isToday ? 'primaryDark' : 'textPrimary'
                    }
                    variant="bodySmall"
                    weight={isSelected || isToday ? 'bold' : 'medium'}
                  >
                    {String(cell.dayNumber)}
                  </AppText>

                  {dotColorToken ? (
                    <View
                      style={[
                        styles.statusDot,
                        { backgroundColor: colors[dotColorToken] },
                      ]}
                    />
                  ) : (
                    <View style={styles.dotPlaceholder} />
                  )}
                </Pressable>
              </View>
            );
          })}
        </View>

        {legend && legend.length > 0 ? (
          <>
            <AppDivider spacing={2} />
            <View style={styles.legendRow}>
              {legend.map(item => (
                <View key={item.label} style={styles.legendItem}>
                  <View
                    style={[
                      styles.legendDot,
                      { backgroundColor: colors[item.color] },
                    ]}
                  />
                  <AppText color="textSecondary" variant="caption" weight="medium">
                    {item.label}
                  </AppText>
                </View>
              ))}
            </View>
          </>
        ) : null}
      </View>
    </AppCard>
  );
}

export type {
  AppCalendarEvent,
  AppCalendarEventStatus,
  AppCalendarLegendItem,
  AppCalendarProps,
} from './types';
export default AppCalendar;
