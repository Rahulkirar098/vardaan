import React from 'react';
import { View } from 'react-native';
import { CalendarDays, Clock, RotateCcw } from 'lucide-react-native';
import {
  AppButton,
  AppCard,
  AppDatePicker,
  AppEmptyState,
  AppIcon,
  AppText,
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
    () => (selectedDate ? getLocalDateKey(selectedDate) : ''),
    [selectedDate],
  );

  const selectedDayRecord = React.useMemo(() => {
    if (!selectedDateKey) {
      return null;
    }
    return (
      records.find(
        rec =>
          (rec.dateStr || getLocalDateKey(rec.date || '')) === selectedDateKey,
      ) ?? null
    );
  }, [records, selectedDateKey]);

  const filteredRecords = React.useMemo(() => {
    if (!selectedDateKey) {
      return records;
    }
    return records.filter(
      rec =>
        (rec.dateStr || getLocalDateKey(rec.date || '')) === selectedDateKey,
    );
  }, [records, selectedDateKey]);

  return (
    <View style={styles.sectionBody} testID="attendance-tab-panel-my">
      <AppCard
        padding="lg"
        radius="xl"
        style={styles.cardSurface}
        variant="elevated"
      >
        <View style={styles.sectionBody}>
          <View style={styles.filterRow}>
            <View style={styles.filterPickerWrap}>
              <AppDatePicker
                label="Filter / Inspect Date"
                onChange={onSelectDate}
                placeholder="All attendance dates"
                testID="attendance-my-date-filter"
                value={selectedDate}
              />
            </View>
            {selectedDate ? (
              <AppButton
                accessibilityLabel="Show all dates"
                leftIcon={
                  <AppIcon color={colors.primary} icon={RotateCcw} size="sm" />
                }
                onPress={() => onSelectDate(null)}
                size="small"
                testID="attendance-my-date-clear"
                title="All Dates"
                variant="outline"
              />
            ) : null}
          </View>

          {selectedDateKey ? (
            <View
              style={styles.detailPanel}
              testID="attendance-my-selected-day-card"
            >
              <View style={styles.rowBetweenWrap}>
                <View style={styles.rowStartCenter}>
                  <AppIcon
                    color={colors.primary}
                    icon={CalendarDays}
                    size="sm"
                  />
                  <AppText color="primaryDark" variant="body" weight="bold">
                    {`Daily Log • ${formatDisplayDate(selectedDate)}`}
                  </AppText>
                </View>
                {selectedDayRecord ? (
                  <AttendanceStatusBadge status={selectedDayRecord.status} />
                ) : null}
              </View>

              {selectedDayRecord ? (
                <View style={styles.pairGrid}>
                  <View style={styles.pairTile}>
                    <AppText color="textSecondary" variant="caption">
                      Check In
                    </AppText>
                    <AppText color="primaryDark" variant="bodySmall" weight="bold">
                      {formatTime12h(
                        selectedDayRecord.checkIn ??
                          selectedDayRecord.checkInTime,
                      )}
                    </AppText>
                  </View>
                  <View style={styles.pairTile}>
                    <AppText color="textSecondary" variant="caption">
                      Check Out
                    </AppText>
                    <AppText color="primaryDark" variant="bodySmall" weight="bold">
                      {formatTime12h(
                        selectedDayRecord.checkOut ??
                          selectedDayRecord.checkOutTime,
                      )}
                    </AppText>
                  </View>
                  <View style={styles.pairTile}>
                    <AppText color="textSecondary" variant="caption">
                      Working Hours
                    </AppText>
                    <AppText color="primaryDark" variant="bodySmall" weight="bold">
                      {selectedDayRecord.workingMinutes
                        ? formatHoursMinutes(selectedDayRecord.workingMinutes)
                        : '—'}
                    </AppText>
                  </View>
                </View>
              ) : (
                <AppText color="textSecondary" variant="bodySmall">
                  No check-in or working hours logged for this date.
                </AppText>
              )}
            </View>
          ) : null}
        </View>
      </AppCard>

      <AppText color="primaryDark" variant="h3" weight="bold">
        Attendance History
      </AppText>

      {filteredRecords.length === 0 ? (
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
            title="No attendance records found"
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
