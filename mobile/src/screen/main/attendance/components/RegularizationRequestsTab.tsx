import React from 'react';
import { View } from 'react-native';
import { Check, ClipboardList, Eye, FileText, RotateCcw, X } from 'lucide-react-native';
import {
  AppAvatar,
  AppButton,
  AppCard,
  AppEmptyState,
  AppIcon,
  AppLoader,
  AppPagination,
  AppSearchInput,
  AppSelect,
  AppTabs,
  AppText,
  type AppSelectOption,
} from '../../../../components/common';
import type { RegularizationRecord } from '../../../../services/api';
import { colors } from '../../../../theme';
import {
  formatDateTimeDisplay,
  formatDisplayDate,
  formatTime12h,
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

const REG_STATUS_TABS = [
  { label: 'All', value: 'ALL' },
  { label: 'Pending', value: 'PENDING' },
  { label: 'Approved', value: 'APPROVED' },
  { label: 'Rejected', value: 'REJECTED' },
  { label: 'Cancelled', value: 'CANCELLED' },
];

export interface RegularizationPaginationState {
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

export interface RegularizationRequestsTabProps {
  requests: readonly RegularizationRecord[];
  searchQuery: string;
  onChangeSearch: (value: string) => void;
  selectedMonth: string;
  onChangeMonth: (value: string) => void;
  selectedYear: string;
  onChangeYear: (value: string) => void;
  statusFilter: string;
  onChangeStatusFilter: (value: string) => void;
  onClearFilters: () => void;
  pagination?: RegularizationPaginationState;
  onPageChange?: (page: number) => void;
  loading?: boolean;
  canApprove: boolean;
  canReject: boolean;
  actionLoading: boolean;
  onInspectRequest: (request: RegularizationRecord) => void;
  onApproveRequest: (request: RegularizationRecord) => void;
  onRejectRequest: (request: RegularizationRecord) => void;
}

export function RegularizationRequestsTab({
  requests,
  searchQuery,
  onChangeSearch,
  selectedMonth,
  onChangeMonth,
  selectedYear,
  onChangeYear,
  statusFilter,
  onChangeStatusFilter,
  onClearFilters,
  pagination,
  onPageChange,
  loading = false,
  canApprove,
  canReject,
  actionLoading,
  onInspectRequest,
  onApproveRequest,
  onRejectRequest,
}: RegularizationRequestsTabProps) {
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

  const hasActiveFilter = Boolean(
    searchQuery.trim() || selectedMonth || (statusFilter && statusFilter !== 'ALL'),
  );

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
            onChangeText={onChangeSearch}
            onClear={() => onChangeSearch('')}
            placeholder="Search employee name, ID, or position..."
            testID="attendance-workforce-reg-search"
            value={searchQuery}
          />

          <View style={styles.filterRow}>
            <View style={styles.monthFilterWrap}>
              <AppSelect
                label="Month"
                onChange={val => onChangeMonth(val ?? '')}
                options={REG_MONTH_OPTIONS}
                testID="attendance-workforce-reg-month-filter"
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
                onPress={onClearFilters}
                size="small"
                testID="attendance-workforce-reg-clear"
                title="Clear"
                variant="outline"
              />
            ) : null}
          </View>

          <AppTabs
            onChange={onChangeStatusFilter}
            tabs={REG_STATUS_TABS}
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
      ) : requests.length === 0 ? (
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
          {requests.map((row, idx) => {
            const empName = getPopulatedEmployeeName(row.employeeId);
            const empMeta = getPopulatedEmployeeMeta(row.employeeId);
            const isPending = String(row.status).toUpperCase() === 'PENDING';
            const avatarTone = AVATAR_TONES[idx % AVATAR_TONES.length];

            return (
              <AppCard
                key={row._id ?? row.id ?? `${row.dateStr ?? row.date}-${idx}`}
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
                        DATE
                      </AppText>
                      <AppText
                        color="primaryDark"
                        numberOfLines={1}
                        variant="caption"
                        weight="bold"
                      >
                        {formatDisplayDate(row.dateStr || row.date)}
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
                        REQUESTED TIME
                      </AppText>
                      <AppText
                        color="primaryDark"
                        numberOfLines={1}
                        variant="caption"
                        weight="bold"
                      >
                        {`${formatTime12h(row.requestedCheckIn)} – ${formatTime12h(row.requestedCheckOut)}`}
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
                        SUBMITTED
                      </AppText>
                      <AppText
                        color="textSecondary"
                        numberOfLines={1}
                        variant="caption"
                      >
                        {formatDateTimeDisplay(
                          row.submittedAt || row.createdAt,
                        )}
                      </AppText>
                    </View>
                  </View>

                  {row.reason ? (
                    <View style={styles.notesPill}>
                      <AppIcon
                        color={colors.textSecondary}
                        icon={FileText}
                        size="xs"
                      />
                      <AppText
                        color="textSecondary"
                        numberOfLines={2}
                        variant="caption"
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
                        onPress={() => onApproveRequest(row)}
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

          {pagination && pagination.totalPages > 1 && onPageChange ? (
            <AppPagination
              currentPage={pagination.page}
              onPageChange={onPageChange}
              testID="attendance-workforce-reg-pagination"
              totalPages={pagination.totalPages}
            />
          ) : null}
        </View>
      )}
    </View>
  );
}

export default RegularizationRequestsTab;
