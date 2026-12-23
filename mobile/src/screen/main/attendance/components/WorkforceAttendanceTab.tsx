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
  AppSearchInput,
  AppSelect,
  AppText,
  type AppSelectOption,
} from '../../../../components/common';
import type {
  HospitalAttendanceQueryParams,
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
];

export interface WorkforceAttendanceTabProps {
  records: readonly WorkforceAttendanceRecord[];
  loading?: boolean;
  onQueryChange?: (params: HospitalAttendanceQueryParams) => void;
}

export function WorkforceAttendanceTab({
  records,
  loading = false,
  onQueryChange,
}: WorkforceAttendanceTabProps) {
  const [searchQuery, setSearchQuery] = React.useState('');
  const [debouncedSearch, setDebouncedSearch] = React.useState('');
  const [selectedMonth, setSelectedMonth] = React.useState('');
  const [selectedYear, setSelectedYear] = React.useState(() =>
    String(new Date().getFullYear()),
  );
  const [statusFilter, setStatusFilter] = React.useState('');
  const [dateFilter, setDateFilter] = React.useState<Date | null>(null);
  const hasInteractedRef = React.useRef(false);

  React.useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const dateFilterKey = React.useMemo(
    () => (dateFilter ? getLocalDateKey(dateFilter) : ''),
    [dateFilter],
  );

  React.useEffect(() => {
    if (!hasInteractedRef.current || !onQueryChange) {
      return;
    }
    onQueryChange({
      limit: 200,
      ...(dateFilterKey ? { dateStr: dateFilterKey } : {}),
      ...(!dateFilterKey && selectedMonth
        ? { month: Number(selectedMonth), year: Number(selectedYear) }
        : {}),
      ...(statusFilter ? { status: statusFilter } : {}),
      ...(debouncedSearch ? { search: debouncedSearch } : {}),
    });
  }, [
    debouncedSearch,
    selectedMonth,
    selectedYear,
    statusFilter,
    dateFilterKey,
    onQueryChange,
  ]);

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

  const filteredRecords = React.useMemo(() => {
    const searchLower = searchQuery.trim().toLowerCase();
    const monthPrefix =
      selectedMonth && !dateFilterKey
        ? `${selectedYear}-${selectedMonth.padStart(2, '0')}`
        : '';

    return records.filter(item => {
      const empName = getPopulatedEmployeeName(item.employeeId).toLowerCase();
      const empMeta = getPopulatedEmployeeMeta(item.employeeId).toLowerCase();
      const itemDate =
        item.dateStr || (item.date ? getLocalDateKey(item.date) : '');

      const matchesSearch =
        !searchLower ||
        empName.includes(searchLower) ||
        empMeta.includes(searchLower);
      const matchesDate = !dateFilterKey || itemDate === dateFilterKey;
      const matchesMonth = !monthPrefix || itemDate.startsWith(monthPrefix);
      const matchesStatus =
        !statusFilter ||
        String(item.status || '').toUpperCase() === statusFilter;

      return matchesSearch && matchesDate && matchesMonth && matchesStatus;
    });
  }, [
    records,
    searchQuery,
    dateFilterKey,
    selectedMonth,
    selectedYear,
    statusFilter,
  ]);

  const summaryStats = React.useMemo(() => {
    let present = 0;
    let halfDay = 0;
    let absent = 0;
    let totalMinutes = 0;
    filteredRecords.forEach(item => {
      const status = String(item.status || '').toUpperCase();
      if (status === 'HALF_DAY') halfDay += 1;
      else if (status === 'ABSENT') absent += 1;
      else present += 1;
      totalMinutes += Number(item.workingMinutes) || 0;
    });
    return {
      total: filteredRecords.length,
      present,
      halfDay,
      absent,
      totalMinutes,
    };
  }, [filteredRecords]);

  const groupedRecords = React.useMemo(() => {
    const groups = new Map<string, WorkforceAttendanceRecord[]>();
    filteredRecords.forEach(item => {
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
  }, [filteredRecords]);

  const hasActiveFilter = Boolean(
    searchQuery.trim() || selectedMonth || dateFilterKey || statusFilter,
  );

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
            onChangeText={text => {
              hasInteractedRef.current = true;
              setSearchQuery(text);
            }}
            onClear={() => {
              hasInteractedRef.current = true;
              setSearchQuery('');
            }}
            placeholder="Search employee name, ID, or position..."
            testID="attendance-workforce-search"
            value={searchQuery}
          />

          <View style={styles.filterRow}>
            <View style={styles.monthFilterWrap}>
              <AppSelect
                label="Month"
                onChange={val => {
                  const next = val ?? '';
                  hasInteractedRef.current = true;
                  setSelectedMonth(next);
                  if (next) setDateFilter(null);
                }}
                options={WORKFORCE_MONTH_OPTIONS}
                testID="attendance-workforce-month-filter"
                value={selectedMonth}
              />
            </View>
            <View style={styles.yearFilterWrap}>
              <AppSelect
                label="Year"
                onChange={val => {
                  const next = val ?? String(new Date().getFullYear());
                  hasInteractedRef.current = true;
                  setSelectedYear(next);
                  if (dateFilter) setDateFilter(null);
                }}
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
                onChange={val => {
                  hasInteractedRef.current = true;
                  setStatusFilter(val ?? '');
                }}
                options={WORKFORCE_STATUS_OPTIONS}
                testID="attendance-workforce-status-filter"
                value={statusFilter}
              />
            </View>
            <View style={styles.filterPickerWrap}>
              <AppDatePicker
                label="Filter by Exact Date"
                onChange={next => {
                  hasInteractedRef.current = true;
                  setDateFilter(next);
                  if (next) setSelectedMonth('');
                }}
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
                onPress={() => {
                  hasInteractedRef.current = true;
                  setSearchQuery('');
                  setDebouncedSearch('');
                  setSelectedMonth('');
                  setStatusFilter('');
                  setDateFilter(null);
                }}
                size="small"
                testID="attendance-workforce-date-clear"
                title="Clear"
                variant="outline"
              />
            ) : null}
          </View>
        </View>
      </AppCard>

      {hasActiveFilter && summaryStats.total > 0 ? (
        <AppCard
          padding="md"
          radius="xl"
          style={styles.cardSurface}
          testID="attendance-workforce-summary"
          variant="elevated"
        >
          <View style={styles.sectionBody}>
            <AppText color="primaryDark" variant="bodySmall" weight="bold">
              {`Filtered Summary (${summaryStats.total} record${summaryStats.total === 1 ? '' : 's'})`}
            </AppText>
            <View style={styles.summaryBadgesRow}>
              <AppBadge
                label={`Present: ${summaryStats.present}`}
                variant="success"
              />
              <AppBadge
                label={`Half Day: ${summaryStats.halfDay}`}
                variant="warning"
              />
              <AppBadge
                label={`Absent: ${summaryStats.absent}`}
                variant="error"
              />
              <AppBadge
                label={`Total: ${formatHoursMinutes(summaryStats.totalMinutes)}`}
                variant="info"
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
