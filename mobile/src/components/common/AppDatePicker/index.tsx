import React from 'react';
import { Modal, Pressable, View } from 'react-native';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react-native';
import { colors } from '../../../theme';
import { AppButton } from '../AppButton';
import { AppIcon } from '../AppIcon';
import { AppText } from '../AppText';
import { styles } from './styles';
import type { AppDatePickerProps } from './types';

const MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

const FULL_MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'] as const;

const toLocalDayNumber = (date: Date): number =>
  date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();

const toLocalMidnight = (date: Date): Date =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate());

const formatDisplayDate = (date: Date): string => {
  const day = String(date.getDate()).padStart(2, '0');
  const month = MONTH_NAMES[date.getMonth()];
  const year = date.getFullYear();
  return `${day} ${month} ${year}`;
};

const isDateInRange = (
  date: Date,
  minimumDate?: Date,
  maximumDate?: Date,
): boolean => {
  const dayNum = toLocalDayNumber(date);
  if (minimumDate && dayNum < toLocalDayNumber(minimumDate)) return false;
  if (maximumDate && dayNum > toLocalDayNumber(maximumDate)) return false;
  return true;
};

const clampDateToRange = (
  date: Date,
  minimumDate?: Date,
  maximumDate?: Date,
): Date => {
  const normalized = toLocalMidnight(date);
  const dayNum = toLocalDayNumber(normalized);
  if (minimumDate && dayNum < toLocalDayNumber(minimumDate)) {
    return toLocalMidnight(minimumDate);
  }
  if (maximumDate && dayNum > toLocalDayNumber(maximumDate)) {
    return toLocalMidnight(maximumDate);
  }
  return normalized;
};

export function AppDatePicker({
  label,
  value,
  onChange,
  minimumDate,
  maximumDate,
  disabled = false,
  error,
  helperText,
  placeholder = 'Select date',
  required = false,
  testID,
  style,
  accessibilityLabel,
  accessibilityHint,
  accessibilityState,
  ...accessibilityProps
}: AppDatePickerProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const [draftDate, setDraftDate] = React.useState<Date>(() =>
    clampDateToRange(value ?? new Date(), minimumDate, maximumDate),
  );
  const [visibleMonth, setVisibleMonth] = React.useState<{
    year: number;
    month: number;
  }>(() => {
    const initial = clampDateToRange(
      value ?? new Date(),
      minimumDate,
      maximumDate,
    );
    return { year: initial.getFullYear(), month: initial.getMonth() };
  });

  const hasError = Boolean(error);
  const todayDayNum = toLocalDayNumber(new Date());

  const openModal = () => {
    if (disabled) return;
    const initial = clampDateToRange(
      value ?? new Date(),
      minimumDate,
      maximumDate,
    );
    setDraftDate(initial);
    setVisibleMonth({ year: initial.getFullYear(), month: initial.getMonth() });
    setIsOpen(true);
  };

  const handleCancel = () => {
    setIsOpen(false);
  };

  const handleConfirm = () => {
    if (!isDateInRange(draftDate, minimumDate, maximumDate)) return;
    onChange(toLocalMidnight(draftDate));
    setIsOpen(false);
  };

  const canGoPrevMonth = React.useMemo(() => {
    if (!minimumDate) return true;
    const prevMonthEnd = new Date(visibleMonth.year, visibleMonth.month, 0);
    return toLocalDayNumber(prevMonthEnd) >= toLocalDayNumber(minimumDate);
  }, [minimumDate, visibleMonth]);

  const canGoNextMonth = React.useMemo(() => {
    if (!maximumDate) return true;
    const nextMonthStart = new Date(
      visibleMonth.year,
      visibleMonth.month + 1,
      1,
    );
    return toLocalDayNumber(nextMonthStart) <= toLocalDayNumber(maximumDate);
  }, [maximumDate, visibleMonth]);

  const changeMonth = (delta: -1 | 1) => {
    if (delta === -1 && !canGoPrevMonth) return;
    if (delta === 1 && !canGoNextMonth) return;

    const next = new Date(visibleMonth.year, visibleMonth.month + delta, 1);
    setVisibleMonth({ year: next.getFullYear(), month: next.getMonth() });
  };

  const calendarCells = React.useMemo(() => {
    const firstWeekday = new Date(
      visibleMonth.year,
      visibleMonth.month,
      1,
    ).getDay();
    const daysInMonth = new Date(
      visibleMonth.year,
      visibleMonth.month + 1,
      0,
    ).getDate();

    const cells: Array<Date | null> = [];
    for (let i = 0; i < firstWeekday; i += 1) {
      cells.push(null);
    }
    for (let day = 1; day <= daysInMonth; day += 1) {
      cells.push(new Date(visibleMonth.year, visibleMonth.month, day));
    }
    return cells;
  }, [visibleMonth]);

  const draftDayNum = toLocalDayNumber(draftDate);
  const resolvedHint = accessibilityHint ?? (error || helperText);

  return (
    <View style={[styles.wrapper, style]}>
      {label ? (
        <AppText
          variant="label"
          color={hasError ? 'error' : disabled ? 'textDisabled' : 'textPrimary'}
          style={styles.label}
        >
          {label}
          {required ? (
            <AppText variant="label" color="error">
              {' *'}
            </AppText>
          ) : null}
        </AppText>
      ) : null}

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel ?? label ?? placeholder}
        accessibilityHint={resolvedHint}
        accessibilityState={{
          ...accessibilityState,
          disabled,
          expanded: isOpen,
        }}
        disabled={disabled}
        onPress={disabled ? undefined : openModal}
        testID={testID}
        style={({ pressed }) => [
          styles.trigger,
          hasError && styles.triggerError,
          disabled && styles.triggerDisabled,
          pressed && !disabled && styles.triggerPressed,
        ]}
        {...accessibilityProps}
      >
        <AppText
          variant="body"
          color={
            disabled ? 'textDisabled' : value ? 'textPrimary' : 'textDisabled'
          }
          numberOfLines={1}
          style={styles.triggerText}
        >
          {value ? formatDisplayDate(value) : placeholder}
        </AppText>
        <AppIcon
          icon={Calendar}
          size="md"
          color={disabled ? colors.textDisabled : colors.textSecondary}
        />
      </Pressable>

      {error ? (
        <AppText
          variant="caption"
          color="error"
          accessibilityRole="alert"
          style={styles.feedbackText}
        >
          {error}
        </AppText>
      ) : helperText ? (
        <AppText
          variant="caption"
          color="textSecondary"
          style={styles.feedbackText}
        >
          {helperText}
        </AppText>
      ) : null}

      <Modal
        visible={isOpen}
        transparent
        animationType="fade"
        onRequestClose={handleCancel}
        testID={testID ? `${testID}-modal` : 'date-picker-modal'}
      >
        <View style={styles.modalOverlay}>
          <Pressable
            accessibilityLabel="Close date picker"
            onPress={handleCancel}
            style={styles.modalBackdrop}
          />
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Previous month"
                disabled={!canGoPrevMonth}
                onPress={canGoPrevMonth ? () => changeMonth(-1) : undefined}
                style={[
                  styles.monthButton,
                  !canGoPrevMonth && styles.monthButtonDisabled,
                ]}
                testID={testID ? `${testID}-prev-month` : 'date-prev-month'}
              >
                <AppIcon
                  icon={ChevronLeft}
                  size="md"
                  color={colors.textPrimary}
                />
              </Pressable>

              <AppText variant="h3" weight="semibold">
                {`${FULL_MONTH_NAMES[visibleMonth.month]} ${visibleMonth.year}`}
              </AppText>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Next month"
                disabled={!canGoNextMonth}
                onPress={canGoNextMonth ? () => changeMonth(1) : undefined}
                style={[
                  styles.monthButton,
                  !canGoNextMonth && styles.monthButtonDisabled,
                ]}
                testID={testID ? `${testID}-next-month` : 'date-next-month'}
              >
                <AppIcon
                  icon={ChevronRight}
                  size="md"
                  color={colors.textPrimary}
                />
              </Pressable>
            </View>

            <View style={styles.weekRow}>
              {WEEKDAYS.map(day => (
                <View key={day} style={styles.weekDayCell}>
                  <AppText variant="caption" color="textSecondary" weight="medium">
                    {day}
                  </AppText>
                </View>
              ))}
            </View>

            <View style={styles.grid}>
              {calendarCells.map((cellDate, index) => {
                if (!cellDate) {
                  return (
                    <View
                      key={`empty-${index}`}
                      style={styles.dayCellWrapper}
                    />
                  );
                }

                const cellDayNum = toLocalDayNumber(cellDate);
                const isSelected = cellDayNum === draftDayNum;
                const isToday = cellDayNum === todayDayNum;
                const isDayDisabled = !isDateInRange(
                  cellDate,
                  minimumDate,
                  maximumDate,
                );

                return (
                  <View key={cellDayNum} style={styles.dayCellWrapper}>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={formatDisplayDate(cellDate)}
                      accessibilityState={{
                        selected: isSelected,
                        disabled: isDayDisabled,
                      }}
                      disabled={isDayDisabled}
                      onPress={
                        isDayDisabled ? undefined : () => setDraftDate(cellDate)
                      }
                      style={[
                        styles.dayCell,
                        isToday && !isSelected && styles.dayCellToday,
                        isSelected && styles.dayCellSelected,
                      ]}
                      testID={
                        testID
                          ? `${testID}-day-${cellDayNum}`
                          : `date-day-${cellDayNum}`
                      }
                    >
                      <AppText
                        variant="bodySmall"
                        weight={isSelected ? 'semibold' : 'regular'}
                        color={
                          isDayDisabled
                            ? 'textDisabled'
                            : isSelected
                              ? 'white'
                              : 'textPrimary'
                        }
                      >
                        {cellDate.getDate()}
                      </AppText>
                    </Pressable>
                  </View>
                );
              })}
            </View>

            <View style={styles.footer}>
              <AppButton
                title="Cancel"
                variant="outline"
                size="small"
                onPress={handleCancel}
                testID={testID ? `${testID}-cancel` : 'date-cancel-button'}
              />
              <AppButton
                title="Confirm"
                variant="primary"
                size="small"
                disabled={!isDateInRange(draftDate, minimumDate, maximumDate)}
                onPress={handleConfirm}
                testID={testID ? `${testID}-confirm` : 'date-confirm-button'}
              />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

export type { AppDatePickerProps } from './types';
export default AppDatePicker;
