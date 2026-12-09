import React from 'react';
import { View } from 'react-native';
import { Clock } from 'lucide-react-native';
import {
  AppCalendar,
  AppCard,
  AppEmptyState,
  AppIcon,
  AppText,
  type AppCalendarEvent,
  type AppCalendarLegendItem,
} from '../../../../components/common';
import type { AttendanceRecord } from '../../../../services/api';
import { colors } from '../../../../theme';
import {
  formatDisplayDate,
  formatHoursMinutes,
  formatTime12h,
  getLocalDateKey,
} from '../../../../utils';
import styles from '../styles';
import AttendanceStatusBadge from './AttendanceStatusBadge';

const ATTENDANCE_CALENDAR_LEGEND: readonly AppCalendarLegendItem[] = [
  { label: 'Present', color: 'success' },
  { label: 'Half Day', color: 'warning' },
  { label: 'Absent', color: 'error' },
  { label: 'Today / Selected', color: 'info' },
];

export interface MyAttendanceTabProps {
  records: readonly AttendanceRecord[];
  selectedDate: Date | null;
  onSelectDate: (date: Date | null) => void;
}

export function MyAttendanceTab({
  records,
  selectedDate,
  onSelectDate,
}: MyAttendanceTabProps) {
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
      <AppCalendar
        events={calendarEvents}
        legend={ATTENDANCE_CALENDAR_LEGEND}
        onDateSelect={(_dateStr, dateObj) => onSelectDate(dateObj)}
        selectedDate={selectedDateKey}
        testID="attendance-my-calendar"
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
