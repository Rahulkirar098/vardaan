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
  AppLoader,
  AppPagination,
  AppSearchInput,
  AppSelect,
  AppText,
  type AppSelectOption,
} from '../../../../components/common';
import type {
  AttendanceStatsData,
  WorkforceAttendanceRecord,
} from '../../../../services/api';
import { colors } from '../../../../theme';
import {
  formatDisplayDate,
  formatHoursMinutes,
  formatTime12h,
  getLocalDateKey,
  MONTHS_LONG,
} from '../../../../utils';
import styles from '../styles';
import AttendanceStatusBadge, {
  getPopulatedEmployeeMeta,
  getPopulatedEmployeeName,
} from './AttendanceStatusBadge';

const WORKFORCE_MONTH_OPTIONS: AppSelectOption[] = [
  { label: 'All Months', value: '' },
  ...MONTHS_LONG.map((label, idx) => ({
    label,
    value: String(idx + 1),
  })),
];

const WORKFORCE_STATUS_OPTIONS: AppSelectOption[] = [
  { label: 'All Statuses', value: '' },
  { label: 'Present', value: 'PRESENT' },
  { label: 'Half Day', value: 'HALF_DAY' },
  { label: 'Absent', value: 'ABSENT' },
  { label: 'On Leave', value: 'ON_LEAVE' },
];

export interface WorkforcePaginationState {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface WorkforceAttendanceTabProps {
  records: readonly WorkforceAttendanceRecord[];
  hospitalStats?: AttendanceStatsData | null;
  searchQuery: string;
  onChangeSearch: (value: string) => void;
  selectedMonth: string;
  onChangeMonth: (value: string) => void;
  selectedYear: string;
  onChangeYear: (value: string) => void;
  statusFilter: string;
  onChangeStatus: (value: string) => void;
  dateFilter: Date | null;
  onChangeDateFilter: (value: Date | null) => void;
  onClearFilters: () => void;
  pagination?: WorkforcePaginationState;
  onPageChange?: (page: number) => void;
  loading?: boolean;
}

export function WorkforceAttendanceTab({
  records,
  hospitalStats,
  searchQuery,
  onChangeSearch,
  selectedMonth,
  onChangeMonth,
  selectedYear,
  onChangeYear,
  statusFilter,
  onChangeStatus,
  dateFilter,
  onChangeDateFilter,
  onClearFilters,
  pagination,
  onPageChange,
  loading = false,
}: WorkforceAttendanceTabProps) {
  const dateFilterKey = React.useMemo(
    () => (dateFilter ? getLocalDateKey(dateFilter) : ''),
    [dateFilter],
  );

  const yearOptions = React.useMemo<AppSelectOption[]>(() => {
    const curYear = new Date().getFullYear();
    const years = [curYear - 2, curYear - 1, curYear, curYear + 1];
    const selYearNum = Number(selectedYear);
    if (!Number.isNaN(selYearNum) && !years.includes(selYearNum)) {
      years.push(selYearNum);
    }
    return years
      .sort((a, b) => b - a)
      .map(y => ({ label: String(y), value: String(y) }));
  }, [selectedYear]);

  const groupedRecords = React.useMemo(() => {
    const groups = new Map<string, WorkforceAttendanceRecord[]>();
    records.forEach(item => {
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
  }, [records]);

  const hasActiveFilter = Boolean(
    searchQuery.trim() || selectedMonth || dateFilterKey || statusFilter,
  );

  const statsPeriodLabel = selectedMonth
    ? `${MONTHS_LONG[Number(selectedMonth) - 1]} ${selectedYear}`
    : `Year ${selectedYear}`;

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
              Search any employee or filter by month, year, or exact date.
            </AppText>
          </View>

          <AppSearchInput
            onChangeText={onChangeSearch}
            onClear={() => onChangeSearch('')}
            placeholder="Search employee name, ID, or position..."
            testID="attendance-workforce-search"
            value={searchQuery}
          />

          <View style={styles.filterRow}>
            <View style={styles.monthFilterWrap}>
              <AppSelect
                label="Month"
                onChange={val => onChangeMonth(val ?? '')}
                options={WORKFORCE_MONTH_OPTIONS}
                testID="attendance-workforce-month-filter"
                value={selectedMonth}
              />
            </View>
            <View style={styles.yearFilterWrap}>
              <AppSelect
                label="Year"
                onChange={val =>
                  onChangeYear(val ?? String(new Date().getFullYear()))
                }
                options={yearOptions}
                testID="attendance-workforce-year-filter"
                value={selectedYear}
              />
            </View>
          </View>

          <View style={styles.filterRow}>
            <View style={styles.filterPickerWrap}>
              <AppSelect
                label="Status"
                onChange={val => onChangeStatus(val ?? '')}
                options={WORKFORCE_STATUS_OPTIONS}
                testID="attendance-workforce-status-filter"
                value={statusFilter}
              />
            </View>
            <View style={styles.filterPickerWrap}>
              <AppDatePicker
                label="Filter by Exact Date"
                onChange={onChangeDateFilter}
                placeholder="All dates"
                testID="attendance-workforce-date-filter"
                value={dateFilter}
              />
            </View>
            {hasActiveFilter ? (
              <AppButton
                accessibilityLabel="Clear attendance filters"
                leftIcon={
                  <AppIcon color={colors.primary} icon={RotateCcw} size="sm" />
                }
                onPress={onClearFilters}
                size="small"
                testID="attendance-workforce-date-clear"
                title="Clear"
                variant="outline"
              />
            ) : null}
          </View>
        </View>
      </AppCard>

      {hospitalStats ? (
        <AppCard
          padding="md"
          radius="xl"
          style={styles.cardSurface}
          testID="attendance-workforce-summary"
          variant="elevated"
        >
          <View style={styles.sectionBody}>
            <AppText color="primaryDark" variant="bodySmall" weight="bold">
              {`Hospital Overview (${statsPeriodLabel})`}
            </AppText>
            <View style={styles.summaryBadgesRow}>
              <AppBadge
                label={`Present: ${hospitalStats.present ?? 0}`}
                variant="success"
              />
              <AppBadge
                label={`Half Day: ${hospitalStats.halfDay ?? 0}`}
                variant="warning"
              />
              <AppBadge
                label={`Absent: ${hospitalStats.absent ?? 0}`}
                variant="error"
              />
              <AppBadge
                label={`On Leave: ${hospitalStats.onLeave ?? 0}`}
                variant="info"
              />
              <AppBadge
                label={`Total: ${formatHoursMinutes(hospitalStats.totalWorkingMinutes ?? 0)}`}
                variant="neutral"
              />
            </View>
          </View>
        </AppCard>
      ) : null}

      {loading ? (
        <AppCard
          padding="lg"
          radius="xl"
          style={styles.cardSurface}
          variant="elevated"
        >
          <AppLoader label="Loading attendance records..." />
        </AppCard>
      ) : groupedRecords.length === 0 ? (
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
                            {formatTime12h(row.checkIn)}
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
                            {formatTime12h(row.checkOut)}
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

                      {row.notes ? (
                        <AppText color="textSecondary" variant="caption">
                          {`Notes: ${row.notes}`}
                        </AppText>
                      ) : null}
                    </View>
                  </AppCard>
                );
              })}
            </View>
          ))}

          {pagination && pagination.totalPages > 1 && onPageChange ? (
            <AppPagination
              currentPage={pagination.page}
              onPageChange={onPageChange}
              testID="attendance-workforce-pagination"
              totalPages={pagination.totalPages}
            />
          ) : null}
        </View>
      )}
    </View>
  );
}

export default WorkforceAttendanceTab;
