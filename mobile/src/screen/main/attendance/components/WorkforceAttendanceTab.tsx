import React from 'react';
import { Pressable, View } from 'react-native';
import {
  CalendarDays,
  CheckCircle2,
  Clock,
  FileText,
  RotateCcw,
  UserX,
  Users,
} from 'lucide-react-native';
import {
  AppAvatar,
  AppBadge,
  AppButton,
  AppCard,
  AppDatePicker,
  AppDivider,
  AppEmptyState,
  AppIcon,
  AppLoader,
  AppPagination,
  AppSearchInput,
  AppSelect,
  AppStatCard,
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

const AVATAR_TONES = [
  { bg: '#E0E7FF', text: 'primary' },
  { bg: '#FCE7F3', text: 'error' },
  { bg: '#D1FAE5', text: 'success' },
] as const;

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
      .map(dateKey => {
        const dayRecords = groups.get(dateKey) ?? [];
        const slashDate = /^\d{4}-\d{2}-\d{2}$/.test(dateKey)
          ? dateKey.split('-').reverse().join('/')
          : formatDisplayDate(dateKey);
        let presentCount = 0;
        let halfDayCount = 0;
        let absentCount = 0;
        let onLeaveCount = 0;
        dayRecords.forEach(item => {
          const st = String(item.status || '').toUpperCase();
          if (st === 'PRESENT') presentCount += 1;
          else if (st === 'HALF_DAY') halfDayCount += 1;
          else if (st === 'ABSENT') absentCount += 1;
          else if (st === 'ON_LEAVE') onLeaveCount += 1;
        });
        const summaryParts = [
          slashDate,
          `${presentCount} Present`,
          ...(halfDayCount > 0 ? [`${halfDayCount} Half Day`] : []),
          `${absentCount} Absent`,
          ...(onLeaveCount > 0 ? [`${onLeaveCount} On Leave`] : []),
        ];
        return {
          dateStr: dateKey,
          formattedDate: slashDate,
          summaryLabel: summaryParts.join(' • '),
          records: dayRecords,
        };
      });
  }, [records]);

  const hasActiveFilter = Boolean(
    searchQuery.trim() || selectedMonth || dateFilterKey || statusFilter,
  );

  const statsPeriodLabel = dateFilterKey
    ? dateFilterKey === getLocalDateKey(new Date())
      ? `Today (${formatDisplayDate(dateFilterKey)})`
      : formatDisplayDate(dateFilterKey)
    : selectedMonth
      ? `${MONTHS_LONG[Number(selectedMonth) - 1]} ${selectedYear}`
      : `Year ${selectedYear}`;

  const totalAccounted =
    (hospitalStats?.present ?? 0) +
    (hospitalStats?.halfDay ?? 0) +
    (hospitalStats?.absent ?? 0) +
    (hospitalStats?.onLeave ?? 0);

  const attendanceRate =
    hospitalStats?.attendanceRate ??
    (totalAccounted > 0
      ? Math.round(
          (((hospitalStats?.present ?? 0) + (hospitalStats?.halfDay ?? 0)) /
            totalAccounted) *
            100,
        )
      : 0);

  const workforceKpis = [
    {
      status: 'PRESENT',
      label: 'Present',
      value: hospitalStats?.present ?? 0,
      icon: CheckCircle2,
      accentColor: 'success' as const,
      testID: 'attendance-workforce-present-chip',
    },
    {
      status: 'HALF_DAY',
      label: 'Half Day',
      value: hospitalStats?.halfDay ?? 0,
      icon: Clock,
      accentColor: 'warning' as const,
      testID: 'attendance-workforce-halfday-chip',
    },
    {
      status: 'ABSENT',
      label: 'Absent',
      value: hospitalStats?.absent ?? 0,
      icon: UserX,
      accentColor: 'error' as const,
      testID: 'attendance-workforce-absent-chip',
    },
    {
      status: 'ON_LEAVE',
      label: 'On Leave',
      value: hospitalStats?.onLeave ?? 0,
      icon: CalendarDays,
      accentColor: 'info' as const,
      testID: 'attendance-workforce-onleave-chip',
    },
  ];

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
            <AppButton
              accessibilityLabel="Filter by today's date"
              onPress={() => onChangeDateFilter(new Date())}
              size="small"
              testID="attendance-workforce-today-btn"
              title="Today"
              variant={
                dateFilterKey && dateFilterKey === getLocalDateKey(new Date())
                  ? 'primary'
                  : 'outline'
              }
            />
            <AppButton
              accessibilityLabel="Show all dates in selected month"
              onPress={() =>
                onChangeMonth(
                  selectedMonth || String(new Date().getMonth() + 1),
                )
              }
              size="small"
              testID="attendance-workforce-full-month-btn"
              title="Full Month"
              variant={!dateFilterKey && selectedMonth ? 'primary' : 'outline'}
            />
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
        <View
          style={styles.overviewWrap}
          testID="attendance-workforce-summary"
        >
          <AppCard
            padding="md"
            radius="xl"
            style={styles.cardSurface}
            variant="elevated"
          >
            <View style={styles.compactCardBody}>
              <View style={styles.loggedSummaryRow}>
                <View style={styles.flexText}>
                  <AppText
                    color="textSecondary"
                    style={styles.loggedSummaryLabel}
                    variant="caption"
                    weight="semibold"
                  >
                    {`HOSPITAL OVERVIEW • ${statsPeriodLabel.toUpperCase()}`}
                  </AppText>
                  <AppText color="primaryDark" variant="h2" weight="bold">
                    {formatHoursMinutes(hospitalStats.totalWorkingMinutes ?? 0)}
                  </AppText>
                </View>
                <AppBadge
                  label={`${attendanceRate}% Present`}
                  variant={
                    attendanceRate >= 75
                      ? 'success'
                      : attendanceRate >= 40
                        ? 'warning'
                        : 'info'
                  }
                />
              </View>

              <AppDivider spacing={2} />

              <View style={styles.statsMetaRow}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => onChangeStatus('')}
                  testID="attendance-workforce-all-statuses-chip"
                >
                  <AppBadge
                    label={`All (${totalAccounted})`}
                    variant={!statusFilter ? 'info' : 'neutral'}
                  />
                </Pressable>
                {(hospitalStats.activeStaff ?? 0) > 0 ? (
                  <AppText color="textSecondary" variant="caption" weight="semibold">
                    {`Active Staff: ${hospitalStats.activeStaff}`}
                  </AppText>
                ) : null}
                <AppText color="textSecondary" variant="caption">
                  {`Avg / Day: ${hospitalStats.averageWorkingHoursPerDay ?? '0.0'}h`}
                </AppText>
              </View>
            </View>
          </AppCard>

          <View style={styles.kpiGrid}>
            {workforceKpis.map(item => {
              const isSelected = statusFilter === item.status;
              return (
                <View key={item.status} style={styles.kpiItem}>
                  <AppStatCard
                    accentColor={item.accentColor}
                    accessibilityLabel={`Filter attendance by ${item.label}: ${item.value}`}
                    icon={item.icon}
                    label={item.label}
                    onPress={() =>
                      onChangeStatus(isSelected ? '' : item.status)
                    }
                    style={isSelected ? styles.kpiActiveCard : undefined}
                    subtitle={isSelected ? 'Filtered • Tap to clear' : undefined}
                    testID={item.testID}
                    value={item.value}
                    variant="compact"
                  />
                </View>
              );
            })}
          </View>
        </View>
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
          {groupedRecords.map((group, groupIdx) => (
            <View
              key={group.dateStr || 'unknown'}
              style={styles.groupList}
            >
              <View
                style={[
                  styles.datePillHeader,
                  groupIdx % 2 === 1 ? styles.datePillHeaderAlt : undefined,
                ]}
              >
                <AppIcon
                  color={groupIdx % 2 === 1 ? colors.primary : colors.error}
                  icon={CalendarDays}
                  size="sm"
                />
                <AppText
                  color={groupIdx % 2 === 1 ? 'primaryDark' : 'error'}
                  variant="caption"
                  weight="bold"
                >
                  {group.summaryLabel}
                </AppText>
              </View>

              {group.records.map((row, idx) => {
                const empName = getPopulatedEmployeeName(row.employeeId);
                const empMeta = getPopulatedEmployeeMeta(row.employeeId);
                const avatarTone = AVATAR_TONES[(groupIdx + idx) % AVATAR_TONES.length];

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
                    <View style={styles.compactCardBody}>
                      <View style={styles.cardHeaderRow}>
                        <View style={styles.cardIdentityGroup}>
                          <AppAvatar
                            backgroundColor={avatarTone.bg}
                            name={empName}
                            size="medium"
                            textColor={avatarTone.text}
                          />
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
