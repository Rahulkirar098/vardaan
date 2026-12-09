import React from 'react';
import { View } from 'react-native';
import { CalendarDays, RotateCcw, Users } from 'lucide-react-native';
import {
  AppAvatar,
  AppBadge,
  AppButton,
  AppCard,
  AppDatePicker,
  AppEmptyState,
  AppIcon,
  AppSearchInput,
  AppText,
} from '../../../../components/common';
import type { WorkforceAttendanceRecord } from '../../../../services/api';
import { colors } from '../../../../theme';
import {
  formatDisplayDate,
  formatHoursMinutes,
  formatTime12h,
  getLocalDateKey,
} from '../../../../utils';
import styles from '../styles';
import AttendanceStatusBadge, {
  getPopulatedEmployeeMeta,
  getPopulatedEmployeeName,
} from './AttendanceStatusBadge';

export interface WorkforceAttendanceTabProps {
  records: readonly WorkforceAttendanceRecord[];
}

export function WorkforceAttendanceTab({
  records,
}: WorkforceAttendanceTabProps) {
  const [searchQuery, setSearchQuery] = React.useState('');
  const [dateFilter, setDateFilter] = React.useState<Date | null>(null);

  const dateFilterKey = React.useMemo(
    () => (dateFilter ? getLocalDateKey(dateFilter) : ''),
    [dateFilter],
  );

  const groupedRecords = React.useMemo(() => {
    const searchLower = searchQuery.trim().toLowerCase();

    const filtered = records.filter(item => {
      const empName = getPopulatedEmployeeName(item.employeeId).toLowerCase();
      const empMeta = getPopulatedEmployeeMeta(item.employeeId).toLowerCase();
      const itemDate =
        item.dateStr || (item.date ? getLocalDateKey(item.date) : '');

      const matchesSearch =
        !searchLower ||
        empName.includes(searchLower) ||
        empMeta.includes(searchLower);
      const matchesDate = !dateFilterKey || itemDate === dateFilterKey;

      return matchesSearch && matchesDate;
    });

    const groups = new Map<string, WorkforceAttendanceRecord[]>();
    filtered.forEach(item => {
      const dateKey =
        item.dateStr || (item.date ? getLocalDateKey(item.date) : '');
      const bucket = groups.get(dateKey);
      if (bucket) {
        bucket.push(item);
      } else {
        groups.set(dateKey, [item]);
      }
    });

    return Array.from(groups.keys())
      .sort((a, b) => b.localeCompare(a))
      .map(dateKey => ({
        dateStr: dateKey,
        formattedDate: formatDisplayDate(dateKey),
        records: groups.get(dateKey) ?? [],
      }));
  }, [records, searchQuery, dateFilterKey]);

  return (
    <View
      style={styles.sectionBody}
      testID="attendance-tab-panel-workforce"
    >
      <AppCard
        padding="lg"
        radius="xl"
        style={styles.cardSurface}
        variant="elevated"
      >
        <View style={styles.sectionBody}>
          <View style={styles.flexText}>
            <AppText color="primaryDark" variant="h3" weight="bold">
              Hospital Workforce Attendance
            </AppText>
            <AppText color="textSecondary" variant="bodySmall">
              Date-wise breakdown of check-ins and working duration across
              hospital employees.
            </AppText>
          </View>

          <AppSearchInput
            onChangeText={setSearchQuery}
            onClear={() => setSearchQuery('')}
            placeholder="Search employee name, ID, or position..."
            testID="attendance-workforce-search"
            value={searchQuery}
          />

          <View style={styles.filterRow}>
            <View style={styles.filterPickerWrap}>
              <AppDatePicker
                label="Filter by Date"
                onChange={setDateFilter}
                placeholder="All dates"
                testID="attendance-workforce-date-filter"
                value={dateFilter}
              />
            </View>
            {dateFilter ? (
              <AppButton
                accessibilityLabel="Clear date filter"
                leftIcon={
                  <AppIcon color={colors.primary} icon={RotateCcw} size="sm" />
                }
                onPress={() => setDateFilter(null)}
                size="small"
                testID="attendance-workforce-date-clear"
                title="All Dates"
                variant="outline"
              />
            ) : null}
          </View>
        </View>
      </AppCard>

      {groupedRecords.length === 0 ? (
        <AppCard
          padding="lg"
          radius="xl"
          style={styles.cardSurface}
          variant="elevated"
        >
          <AppEmptyState
            description="Attendance records for your hospital workforce will appear here."
            icon={
              <AppIcon color={colors.textDisabled} icon={Users} size="xl" />
            }
            testID="attendance-workforce-empty"
            title="No workforce records found"
          />
        </AppCard>
      ) : (
        <View
          style={styles.sectionBody}
          testID="attendance-workforce-grouped-list"
        >
          {groupedRecords.map(group => (
            <View
              key={group.dateStr || 'unknown'}
              style={styles.groupList}
            >
              <View style={styles.dateGroupHeader}>
                <View style={styles.rowStartCenter}>
                  <AppIcon
                    color={colors.primaryDark}
                    icon={CalendarDays}
                    size="sm"
                  />
                  <AppText color="primaryDark" variant="body" weight="bold">
                    {group.formattedDate}
                  </AppText>
                </View>
                <AppBadge
                  label={`${group.records.length} Employee${group.records.length === 1 ? '' : 's'}`}
                  variant="info"
                />
              </View>

              {group.records.map((row, idx) => {
                const empName = getPopulatedEmployeeName(row.employeeId);
                const empMeta = getPopulatedEmployeeMeta(row.employeeId);

                return (
                  <AppCard
                    key={
                      row._id ??
                      row.id ??
                      `${group.dateStr}-${empName}-${idx}`
                    }
                    padding="md"
                    radius="lg"
                    style={styles.cardSurface}
                    variant="elevated"
                  >
                    <View style={styles.sectionBody}>
                      <View style={styles.rowBetweenWrap}>
                        <View style={styles.rowStartCenter}>
                          <AppAvatar name={empName} size="small" />
                          <View style={styles.flexText}>
                            <AppText
                              color="primaryDark"
                              numberOfLines={1}
                              variant="body"
                              weight="bold"
                            >
                              {empName}
                            </AppText>
                            <AppText
                              color="textSecondary"
                              numberOfLines={1}
                              variant="caption"
                            >
                              {empMeta}
                            </AppText>
                          </View>
                        </View>
                        <AttendanceStatusBadge status={row.status} />
                      </View>

                      <View style={styles.pairGrid}>
                        <View style={styles.pairTile}>
                          <AppText color="textSecondary" variant="caption">
                            Check In
                          </AppText>
                          <AppText
                            color="primaryDark"
                            variant="bodySmall"
                            weight="bold"
                          >
                            {formatTime12h(row.checkIn ?? row.checkInTime)}
                          </AppText>
                        </View>
                        <View style={styles.pairTile}>
                          <AppText color="textSecondary" variant="caption">
                            Check Out
                          </AppText>
                          <AppText
                            color="primaryDark"
                            variant="bodySmall"
                            weight="bold"
                          >
                            {formatTime12h(row.checkOut ?? row.checkOutTime)}
                          </AppText>
                        </View>
                        <View style={styles.pairTile}>
                          <AppText color="textSecondary" variant="caption">
                            Duration
                          </AppText>
                          <AppText
                            color="primaryDark"
                            variant="bodySmall"
                            weight="bold"
                          >
                            {row.workingMinutes
                              ? formatHoursMinutes(row.workingMinutes)
                              : '—'}
                          </AppText>
                        </View>
                      </View>
                    </View>
                  </AppCard>
                );
              })}
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

export default WorkforceAttendanceTab;
