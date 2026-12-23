import React from 'react';
import { View } from 'react-native';
import { Clock } from 'lucide-react-native';
import {
  AppButton,
  AppCalendar,
  AppCard,
  AppEmptyState,
  AppIcon,
  AppSelect,
  AppText,
  type AppCalendarEvent,
  type AppCalendarLegendItem,
  type AppSelectOption,
} from '../../../../components/common';
import type { AttendanceRecord } from '../../../../services/api';
import { colors } from '../../../../theme';
import {
  formatDisplayDate,
  formatHoursMinutes,
  formatTime12h,
  getLocalDateKey,
  MONTHS_LONG,
} from '../../../../utils';
import styles from '../styles';
import AttendanceStatusBadge from './AttendanceStatusBadge';

const ATTENDANCE_CALENDAR_LEGEND: readonly AppCalendarLegendItem[] = [
  { label: 'Present', color: 'success' },
  { label: 'Half Day', color: 'warning' },
  { label: 'Absent', color: 'error' },
  { label: 'Today / Selected', color: 'info' },
];

const MONTH_OPTIONS: AppSelectOption[] = MONTHS_LONG.map((label, idx) => ({
  label,
  value: String(idx + 1),
}));

export interface MyAttendanceTabProps {
  records: readonly AttendanceRecord[];
  selectedDate: Date | null;
  onSelectDate: (date: Date | null) => void;
  selectedMonth?: number;
  selectedYear?: number;
  onChangeMonthYear?: (month: number, year: number) => void;
}

export function MyAttendanceTab({
  records,
  selectedDate,
  onSelectDate,
  selectedMonth,
  selectedYear,
  onChangeMonthYear,
}: MyAttendanceTabProps) {
  const now = new Date();
  const activeMonth = selectedMonth ?? now.getMonth() + 1;
  const activeYear = selectedYear ?? now.getFullYear();

  const yearOptions = React.useMemo<AppSelectOption[]>(() => {
    const curYear = new Date().getFullYear();
    const years = [curYear - 2, curYear - 1, curYear, curYear + 1];
    if (!years.includes(activeYear)) {
      years.push(activeYear);
    }
    return years
      .sort((a, b) => b - a)
      .map(y => ({ label: String(y), value: String(y) }));
  }, [activeYear]);

  const selectedDateKey = React.useMemo(
    () => getLocalDateKey(selectedDate ?? new Date()),
    [selectedDate],
  );

  const calendarEvents = React.useMemo<AppCalendarEvent[]>(
    () =>
      records.map((att, idx) => {
        const upper = String(att.status ?? '').toUpperCase();
        let status: AppCalendarEvent['status'] = 'approved';
        if (upper === 'HALF_DAY') {
          status = 'pending';
        } else if (upper === 'ABSENT') {
          status = 'rejected';
        }
        const dateKey = att.dateStr || getLocalDateKey(att.date || '');
        return {
          id: att._id ?? att.id ?? `att-${idx}`,
          date: dateKey,
          startDate: dateKey,
          endDate: dateKey,
          status,
        };
      }),
    [records],
  );

  return (
    <View style={styles.sectionBody} testID="attendance-tab-panel-my">
      {onChangeMonthYear ? (
        <AppCard
          padding="md"
          radius="xl"
          style={styles.cardSurface}
          variant="elevated"
        >
          <View style={styles.sectionBody}>
            <View style={styles.filterRow}>
              <View style={styles.monthFilterWrap}>
                <AppSelect
                  label="Month"
                  onChange={val => {
                    if (val) onChangeMonthYear(Number(val), activeYear);
                  }}
                  options={MONTH_OPTIONS}
                  testID="attendance-my-month-filter"
                  value={String(activeMonth)}
                />
              </View>
              <View style={styles.yearFilterWrap}>
                <AppSelect
                  label="Year"
                  onChange={val => {
                    if (val) onChangeMonthYear(activeMonth, Number(val));
                  }}
                  options={yearOptions}
                  testID="attendance-my-year-filter"
                  value={String(activeYear)}
                />
              </View>
              <AppButton
                onPress={() => {
                  const cur = new Date();
                  onChangeMonthYear(cur.getMonth() + 1, cur.getFullYear());
                }}
                size="small"
                testID="attendance-my-this-month-btn"
                title="This Month"
                variant="outline"
              />
            </View>
          </View>
        </AppCard>
      ) : null}

      <AppCalendar
        events={calendarEvents}
        legend={ATTENDANCE_CALENDAR_LEGEND}
        month={activeMonth}
        onDateSelect={(_dateStr, dateObj) => onSelectDate(dateObj)}
        onMonthChange={(year, month) => {
          if (
            onChangeMonthYear &&
            (year !== activeYear || month !== activeMonth)
          ) {
            onChangeMonthYear(month, year);
          }
        }}
        selectedDate={selectedDateKey}
        testID="attendance-my-calendar"
        year={activeYear}
      />

      <AppText color="primaryDark" variant="h3" weight="bold">
        Attendance History
      </AppText>

      {records.length === 0 ? (
        <AppCard
          padding="lg"
          radius="xl"
          style={styles.cardSurface}
          variant="elevated"
        >
          <AppEmptyState
            description="Your check-in and working duration history will appear here."
            icon={<AppIcon color={colors.textDisabled} icon={Clock} size="xl" />}
            testID="attendance-my-empty"
            title="No attendance records yet"
          />
        </AppCard>
      ) : (
        <View style={styles.groupList} testID="attendance-my-history-list">
          {records.map((row, idx) => (
            <AppCard
              key={row._id ?? row.id ?? `${row.dateStr ?? row.date}-${idx}`}
              padding="md"
              radius="lg"
              style={styles.cardSurface}
              variant="elevated"
            >
              <View style={styles.sectionBody}>
                <View style={styles.rowBetweenWrap}>
                  <AppText color="primaryDark" variant="body" weight="bold">
                    {formatDisplayDate(row.dateStr || row.date)}
                  </AppText>
                  <AttendanceStatusBadge status={row.status} />
                </View>

                <View style={styles.pairGrid}>
                  <View style={styles.pairTile}>
                    <AppText color="textSecondary" variant="caption">
                      Check In
                    </AppText>
                    <AppText color="primaryDark" variant="bodySmall" weight="bold">
                      {formatTime12h(row.checkIn ?? row.checkInTime)}
                    </AppText>
                  </View>
                  <View style={styles.pairTile}>
                    <AppText color="textSecondary" variant="caption">
                      Check Out
                    </AppText>
                    <AppText color="primaryDark" variant="bodySmall" weight="bold">
                      {formatTime12h(row.checkOut ?? row.checkOutTime)}
                    </AppText>
                  </View>
                  <View style={styles.pairTile}>
                    <AppText color="textSecondary" variant="caption">
                      Duration
                    </AppText>
                    <AppText color="primaryDark" variant="bodySmall" weight="bold">
                      {row.workingMinutes
                        ? formatHoursMinutes(row.workingMinutes)
                        : '—'}
                    </AppText>
                  </View>
                </View>

                {row.notes ? (
                  <AppText color="textSecondary" variant="caption">
                    {`Notes: ${row.notes}`}
                  </AppText>
                ) : null}
              </View>
            </AppCard>
          ))}
        </View>
      )}
    </View>
  );
}

export default MyAttendanceTab;
