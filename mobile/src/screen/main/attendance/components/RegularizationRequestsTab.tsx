import React from 'react';
import { View } from 'react-native';
import { Check, ClipboardList, Eye, RotateCcw, X } from 'lucide-react-native';
import {
  AppAvatar,
  AppButton,
  AppCard,
  AppEmptyState,
  AppIcon,
  AppLoader,
  AppSearchInput,
  AppSelect,
  AppTabs,
  AppText,
  type AppSelectOption,
} from '../../../../components/common';
import type {
  HospitalRegularizationsQueryParams,
  RegularizationRecord,
} from '../../../../services/api';
import { colors } from '../../../../theme';
import {
  formatDateTimeDisplay,
  formatDisplayDate,
  formatTime12h,
  getLocalDateKey,
  MONTHS_LONG,
} from '../../../../utils';
import styles from '../styles';
import AttendanceStatusBadge, {
  getPopulatedEmployeeMeta,
  getPopulatedEmployeeName,
} from './AttendanceStatusBadge';

const REG_MONTH_OPTIONS: AppSelectOption[] = [
  { label: 'All Months', value: '' },
  ...MONTHS_LONG.map((label, idx) => ({
    label,
    value: String(idx + 1),
  })),
];

export interface RegularizationRequestsTabProps {
  requests: readonly RegularizationRecord[];
  loading?: boolean;
  canApprove: boolean;
  canReject: boolean;
  actionLoading: boolean;
  onQueryChange?: (params: HospitalRegularizationsQueryParams) => void;
  onInspectRequest: (request: RegularizationRecord) => void;
  onApproveRequest: (id: string) => void;
  onRejectRequest: (request: RegularizationRecord) => void;
}

export function RegularizationRequestsTab({
  requests,
  loading = false,
  canApprove,
  canReject,
  actionLoading,
  onQueryChange,
  onInspectRequest,
  onApproveRequest,
  onRejectRequest,
}: RegularizationRequestsTabProps) {
  const [statusFilter, setStatusFilter] = React.useState('ALL');
  const [searchQuery, setSearchQuery] = React.useState('');
  const [debouncedSearch, setDebouncedSearch] = React.useState('');
  const [selectedMonth, setSelectedMonth] = React.useState('');
  const [selectedYear, setSelectedYear] = React.useState(() =>
    String(new Date().getFullYear()),
  );
  const hasInteractedRef = React.useRef(false);

  React.useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  React.useEffect(() => {
    if (!hasInteractedRef.current || !onQueryChange) {
      return;
    }
    onQueryChange({
      limit: 200,
      ...(selectedMonth
        ? { month: Number(selectedMonth), year: Number(selectedYear) }
        : {}),
      ...(debouncedSearch ? { search: debouncedSearch } : {}),
    });
  }, [debouncedSearch, selectedMonth, selectedYear, onQueryChange]);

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

  const baseFilteredRequests = React.useMemo(() => {
    const searchLower = searchQuery.trim().toLowerCase();
    const monthPrefix = selectedMonth
      ? `${selectedYear}-${selectedMonth.padStart(2, '0')}`
      : '';

    return requests.filter(item => {
      const empName = getPopulatedEmployeeName(item.employeeId).toLowerCase();
      const empMeta = getPopulatedEmployeeMeta(item.employeeId).toLowerCase();
      const itemDate =
        item.dateStr || (item.date ? getLocalDateKey(item.date) : '');

      const matchesSearch =
        !searchLower ||
        empName.includes(searchLower) ||
        empMeta.includes(searchLower);
      const matchesMonth = !monthPrefix || itemDate.startsWith(monthPrefix);

      return matchesSearch && matchesMonth;
    });
  }, [requests, searchQuery, selectedMonth, selectedYear]);

  const pendingCount = React.useMemo(
    () =>
      baseFilteredRequests.filter(
        item => String(item.status).toUpperCase() === 'PENDING',
      ).length,
    [baseFilteredRequests],
  );

  const statusTabs = React.useMemo(
    () => [
      { label: 'All', value: 'ALL' },
      { label: `Pending (${pendingCount})`, value: 'PENDING' },
      { label: 'Approved', value: 'APPROVED' },
      { label: 'Rejected', value: 'REJECTED' },
    ],
    [pendingCount],
  );

  const filteredRequests = React.useMemo(() => {
    if (statusFilter === 'ALL') {
      return baseFilteredRequests;
    }
    return baseFilteredRequests.filter(
      item => String(item.status).toUpperCase() === statusFilter,
    );
  }, [baseFilteredRequests, statusFilter]);

  const hasActiveFilter = Boolean(searchQuery.trim() || selectedMonth);

  return (
    <View
      style={styles.sectionBody}
      testID="attendance-tab-panel-regularization-requests"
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
              Hospital Regularization Requests
            </AppText>
            <AppText color="textSecondary" variant="bodySmall">
              Review, approve, or reject attendance regularization requests from
              hospital workforce.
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
            testID="attendance-workforce-reg-search"
            value={searchQuery}
          />

          <View style={styles.filterRow}>
            <View style={styles.monthFilterWrap}>
              <AppSelect
                label="Month"
                onChange={val => {
                  hasInteractedRef.current = true;
                  setSelectedMonth(val ?? '');
                }}
                options={REG_MONTH_OPTIONS}
                testID="attendance-workforce-reg-month-filter"
                value={selectedMonth}
              />
            </View>
            <View style={styles.yearFilterWrap}>
              <AppSelect
                label="Year"
                onChange={val => {
                  hasInteractedRef.current = true;
                  setSelectedYear(val ?? String(new Date().getFullYear()));
                }}
                options={yearOptions}
                testID="attendance-workforce-reg-year-filter"
                value={selectedYear}
              />
            </View>
            {hasActiveFilter ? (
              <AppButton
                accessibilityLabel="Clear regularization filters"
                leftIcon={
                  <AppIcon color={colors.primary} icon={RotateCcw} size="sm" />
                }
                onPress={() => {
                  hasInteractedRef.current = true;
                  setSearchQuery('');
                  setDebouncedSearch('');
                  setSelectedMonth('');
                }}
                size="small"
                testID="attendance-workforce-reg-clear"
                title="Clear"
                variant="outline"
              />
            ) : null}
          </View>

          <AppTabs
            onChange={setStatusFilter}
            tabs={statusTabs}
            testID="attendance-workforce-reg-filter"
            value={statusFilter}
            variant="pill"
          />
        </View>
      </AppCard>

      {loading ? (
        <AppCard
          padding="lg"
          radius="xl"
          style={styles.cardSurface}
          variant="elevated"
        >
          <AppLoader label="Loading regularization requests..." />
        </AppCard>
      ) : filteredRequests.length === 0 ? (
        <AppCard
          padding="lg"
          radius="xl"
          style={styles.cardSurface}
          variant="elevated"
        >
          <AppEmptyState
            description="Attendance regularization requests submitted by hospital employees will appear here."
            icon={
              <AppIcon
                color={colors.textDisabled}
                icon={ClipboardList}
                size="xl"
              />
            }
            testID="attendance-workforce-reg-empty"
            title="No regularization requests found"
          />
        </AppCard>
      ) : (
        <View
          style={styles.groupList}
          testID="attendance-workforce-reg-list"
        >
          {filteredRequests.map((row, idx) => {
            const empName = getPopulatedEmployeeName(row.employeeId);
            const empMeta = getPopulatedEmployeeMeta(row.employeeId);
            const isPending = String(row.status).toUpperCase() === 'PENDING';

            return (
              <AppCard
                key={row._id ?? row.id ?? `${row.dateStr ?? row.date}-${idx}`}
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
                        Attendance Date
                      </AppText>
                      <AppText
                        color="primaryDark"
                        variant="bodySmall"
                        weight="bold"
                      >
                        {formatDisplayDate(row.dateStr || row.date)}
                      </AppText>
                    </View>
                    <View style={styles.pairTile}>
                      <AppText color="textSecondary" variant="caption">
                        Requested Status
                      </AppText>
                      <View>
                        <AttendanceStatusBadge status={row.requestedStatus} />
                      </View>
                    </View>
                    <View style={styles.pairTile}>
                      <AppText color="textSecondary" variant="caption">
                        Requested Time
                      </AppText>
                      <AppText
                        color="primaryDark"
                        variant="bodySmall"
                        weight="semibold"
                      >
                        {`${formatTime12h(row.requestedCheckIn)} – ${formatTime12h(row.requestedCheckOut)}`}
                      </AppText>
                    </View>
                    <View style={styles.pairTile}>
                      <AppText color="textSecondary" variant="caption">
                        Submitted
                      </AppText>
                      <AppText color="textSecondary" variant="caption">
                        {formatDateTimeDisplay(
                          row.submittedAt || row.createdAt,
                        )}
                      </AppText>
                    </View>
                  </View>

                  {row.reason ? (
                    <View style={styles.noteBox}>
                      <AppText color="textSecondary" variant="caption">
                        Reason
                      </AppText>
                      <AppText
                        color="textPrimary"
                        numberOfLines={2}
                        variant="bodySmall"
                      >
                        {row.reason}
                      </AppText>
                    </View>
                  ) : null}

                  <View style={styles.actionRow}>
                    <AppButton
                      accessibilityLabel={`View details for ${empName}`}
                      leftIcon={
                        <AppIcon color={colors.primary} icon={Eye} size="xs" />
                      }
                      onPress={() => onInspectRequest(row)}
                      size="small"
                      testID={`attendance-reg-view-${row._id}`}
                      title="Details"
                      variant="outline"
                    />
                    {isPending && canReject ? (
                      <AppButton
                        accessibilityLabel={`Reject request from ${empName}`}
                        disabled={actionLoading}
                        leftIcon={
                          <AppIcon color={colors.white} icon={X} size="xs" />
                        }
                        onPress={() => onRejectRequest(row)}
                        size="small"
                        testID={`attendance-reg-reject-${row._id}`}
                        title="Reject"
                        variant="danger"
                      />
                    ) : null}
                    {isPending && canApprove ? (
                      <AppButton
                        accessibilityLabel={`Approve request from ${empName}`}
                        disabled={actionLoading}
                        leftIcon={
                          <AppIcon
                            color={colors.white}
                            icon={Check}
                            size="xs"
                          />
                        }
                        onPress={() => onApproveRequest(row._id)}
                        size="small"
                        testID={`attendance-reg-approve-${row._id}`}
                        title="Approve"
                        variant="primary"
                      />
                    ) : null}
                  </View>
                </View>
              </AppCard>
            );
          })}
        </View>
      )}
    </View>
  );
}

export default RegularizationRequestsTab;
