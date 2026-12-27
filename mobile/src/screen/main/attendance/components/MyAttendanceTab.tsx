import React from 'react';
import { View } from 'react-native';
import { Clock, FileText } from 'lucide-react-native';
import {
  AppButton,
  AppCalendar,
  AppCard,
  AppEmptyState,
  AppIcon,
  AppLoader,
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
  { label: 'On Leave', color: 'info' },
  { label: 'Today / Selected', color: 'info' },
];

const MY_STATUS_OPTIONS: AppSelectOption[] = [
  { label: 'All Statuses', value: 'ALL' },
  { label: 'Present', value: 'PRESENT' },
  { label: 'Half Day', value: 'HALF_DAY' },
  { label: 'Absent', value: 'ABSENT' },
  { label: 'On Leave', value: 'ON_LEAVE' },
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
  onRequestRegularizationForDate?: (date: Date) => void;
  loading?: boolean;
}

export function MyAttendanceTab({
  records,
  selectedDate,
  onSelectDate,
  selectedMonth,
  selectedYear,
  onChangeMonthYear,
  onRequestRegularizationForDate,
  loading = false,
}: MyAttendanceTabProps) {
  const [statusFilter, setStatusFilter] = React.useState('ALL');
  const now = new Date();
  const todayKey = getLocalDateKey(now);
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

  const selectedDayRecord = React.useMemo(
    () =>
      records.find(att => {
        const key = att.dateStr || getLocalDateKey(att.date || '');
        return key === selectedDateKey;
      }) ?? null,
    [records, selectedDateKey],
  );

  const calendarEvents = React.useMemo<AppCalendarEvent[]>(
    () =>
      records.map((att, idx) => {
        const upper = String(att.status ?? '').toUpperCase();
        let status: AppCalendarEvent['status'] = 'approved';
        if (upper === 'HALF_DAY' || upper === 'ON_LEAVE') {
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

  const filteredRecords = React.useMemo(() => {
    if (statusFilter === 'ALL') {
      return records;
    }
    return records.filter(
      att => String(att.status ?? '').toUpperCase() === statusFilter,
    );
  }, [records, statusFilter]);

  const canRegularizeSelectedDate =
    Boolean(selectedDate) &&
    selectedDateKey <= todayKey &&
    typeof onRequestRegularizationForDate === 'function';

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

      {selectedDate ? (
        <AppCard
          padding="md"
          radius="xl"
          style={styles.cardSurface}
          testID="attendance-my-selected-day-card"
          variant="elevated"
        >
          <View style={styles.sectionBody}>
            <View style={styles.rowBetweenWrap}>
              <AppText color="primaryDark" variant="body" weight="bold">
                {formatDisplayDate(selectedDateKey)}
              </AppText>
              {selectedDayRecord ? (
                <AttendanceStatusBadge status={selectedDayRecord.status} />
              ) : null}
            </View>
            {selectedDayRecord ? (
              <AppText color="textSecondary" variant="bodySmall">
                {`In: ${formatTime12h(selectedDayRecord.checkIn)} • Out: ${formatTime12h(selectedDayRecord.checkOut)} • ${selectedDayRecord.workingMinutes ? formatHoursMinutes(selectedDayRecord.workingMinutes) : '0m'}`}
              </AppText>
            ) : (
              <AppText color="textSecondary" variant="bodySmall">
                No attendance log found for this date.
              </AppText>
            )}
            {canRegularizeSelectedDate && selectedDate ? (
              <AppButton
                onPress={() => onRequestRegularizationForDate(selectedDate)}
                size="small"
                testID="attendance-my-selected-day-reg-btn"
                title="Request Regularization"
                variant="outline"
              />
            ) : null}
          </View>
        </AppCard>
      ) : null}

      <View style={styles.rowBetweenWrap}>
        <AppText color="primaryDark" variant="h3" weight="bold">
          Attendance History
        </AppText>
        <View style={styles.yearFilterWrap}>
          <AppSelect
            label="Status"
            onChange={val => setStatusFilter(val ?? 'ALL')}
            options={MY_STATUS_OPTIONS}
            testID="attendance-my-status-filter"
            value={statusFilter}
          />
        </View>
      </View>

      {loading ? (
        <AppCard
          padding="lg"
          radius="xl"
          style={styles.cardSurface}
          variant="elevated"
        >
          <AppLoader label="Loading attendance history..." />
        </AppCard>
      ) : filteredRecords.length === 0 ? (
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
          {filteredRecords.map((row, idx) => (
            <AppCard
              key={row._id ?? row.id ?? `${row.dateStr ?? row.date}-${idx}`}
              padding="md"
              radius="lg"
              style={styles.cardSurface}
              variant="elevated"
            >
              <View style={styles.compactCardBody}>
                <View style={styles.rowBetweenWrap}>
                  <AppText color="primaryDark" variant="body" weight="bold">
                    {formatDisplayDate(row.dateStr || row.date)}
                  </AppText>
                  <AttendanceStatusBadge status={row.status} />
                </View>

                <View style={styles.metricsBox}>
                  <View style={styles.metricCol}>
                    <AppText
                      color="textSecondary"
                      numberOfLines={1}
                      style={styles.metricLabel}
                      variant="caption"
                      weight="semibold"
                    >
                      CHECK IN
                    </AppText>
                    <AppText
                      color="primaryDark"
                      numberOfLines={1}
                      variant="caption"
                      weight="bold"
                    >
                      {formatTime12h(row.checkIn)}
                    </AppText>
                  </View>
                  <View style={styles.metricDivider} />
                  <View style={styles.metricCol}>
                    <AppText
                      color="textSecondary"
                      numberOfLines={1}
                      style={styles.metricLabel}
                      variant="caption"
                      weight="semibold"
                    >
                      CHECK OUT
                    </AppText>
                    <AppText
                      color="primaryDark"
                      numberOfLines={1}
                      variant="caption"
                      weight="bold"
                    >
                      {formatTime12h(row.checkOut)}
                    </AppText>
                  </View>
                  <View style={styles.metricDivider} />
                  <View style={styles.metricCol}>
                    <AppText
                      color="textSecondary"
                      numberOfLines={1}
                      style={styles.metricLabel}
                      variant="caption"
                      weight="semibold"
                    >
                      DURATION
                    </AppText>
                    <AppText
                      color={row.workingMinutes ? 'info' : 'textDisabled'}
                      numberOfLines={1}
                      variant="caption"
                      weight="bold"
                    >
                      {row.workingMinutes
                        ? formatHoursMinutes(row.workingMinutes)
                        : '—'}
                    </AppText>
                  </View>
                </View>

                {row.notes ? (
                  <View style={styles.notesPill}>
                    <AppIcon
                      color={colors.textSecondary}
                      icon={FileText}
                      size="xs"
                    />
                    <AppText color="textSecondary" variant="caption">
                      {row.notes}
                    </AppText>
                  </View>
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
