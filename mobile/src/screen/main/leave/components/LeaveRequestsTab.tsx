import React from 'react';
import { View } from 'react-native';
import { CalendarDays, Check, Eye, FileText, RotateCcw, X } from 'lucide-react-native';
import {
  AppAvatar,
  AppBadge,
  AppButton,
  AppCard,
  AppEmptyState,
  AppErrorState,
  AppIcon,
  AppLoader,
  AppPagination,
  AppSearchInput,
  AppSelect,
  AppText,
} from '../../../../components/common';
import type { LeaveRecord } from '../../../../services/api';
import { colors } from '../../../../theme';
import {
  formatCalendarDisplayDate,
  formatDisplayDate,
  MONTHS_LONG,
} from '../../../../utils';
import styles from '../styles';
import {
  getLeaveActionCapabilities,
  getLeaveEmployeeMeta,
  getLeaveEmployeeName,
  getLeaveRecordId,
  getLeaveTypeMeta,
  LEAVE_TYPE_OPTIONS,
  LeaveStatusBadge,
  LeaveTypeBadge,
} from './LeaveStatusBadge';

const AVATAR_TONES = [
  { bg: '#E0E7FF', text: 'primary' },
  { bg: '#FCE7F3', text: 'error' },
  { bg: '#D1FAE5', text: 'success' },
] as const;

export interface LeaveRequestsTabProps {
  activeTab: string;
  leaves: readonly LeaveRecord[];
  page: number;
  totalPages: number;
  search: string;
  typeFilter: string;
  statusFilter?: string;
  monthFilter?: string;
  yearFilter?: string;
  error: string | null;
  loading?: boolean;
  actionLoading: boolean;
  currentUserId: string;
  currentEmployeeId?: string;
  canApply: boolean;
  canCancelOwn?: boolean;
  canApprove: boolean;
  canReject: boolean;
  canManage: boolean;
  onSearchChange: (text: string) => void;
  onTypeFilterChange: (value: string | null) => void;
  onStatusFilterChange?: (value: string | null) => void;
  onMonthFilterChange?: (value: string | null) => void;
  onYearFilterChange?: (value: string | null) => void;
  onClearFilters?: () => void;
  onPageChange: (nextPage: number) => void;
  onRetry: () => void;
  onOpenApply: () => void;
  onInspectLeave: (leave: LeaveRecord) => void;
  onApproveLeave: (leave: LeaveRecord) => void;
  onRejectLeave: (leave: LeaveRecord) => void;
  onCancelLeave: (leave: LeaveRecord) => void;
}

export function LeaveRequestsTab({
  activeTab,
  leaves,
  page,
  totalPages,
  search,
  typeFilter,
  statusFilter = '',
  monthFilter = '',
  yearFilter = '',
  error,
  loading = false,
  actionLoading,
  currentUserId,
  currentEmployeeId = '',
  canApply,
  canCancelOwn = true,
  canApprove,
  canReject,
  canManage,
  onSearchChange,
  onTypeFilterChange,
  onStatusFilterChange,
  onMonthFilterChange,
  onYearFilterChange,
  onClearFilters,
  onPageChange,
  onRetry,
  onOpenApply,
  onInspectLeave,
  onApproveLeave,
  onRejectLeave,
  onCancelLeave,
}: LeaveRequestsTabProps) {
  const isMyTab = activeTab === 'my';

  const typeSelectOptions = React.useMemo(
    () => [
      { label: 'All Leave Types', value: '' },
      ...LEAVE_TYPE_OPTIONS.map(item => ({
        label: item.label,
        value: item.value,
      })),
    ],
    [],
  );

  const statusSelectOptions = React.useMemo(
    () => [
      { label: 'All Statuses', value: '' },
      { label: 'Pending', value: 'pending' },
      { label: 'Approved', value: 'approved' },
      { label: 'Rejected', value: 'rejected' },
      { label: 'Cancelled', value: 'cancelled' },
    ],
    [],
  );

  const monthSelectOptions = React.useMemo(
    () => [
      { label: 'All Months', value: '' },
      ...MONTHS_LONG.map((label, idx) => ({
        label,
        value: String(idx + 1),
      })),
    ],
    [],
  );

  const yearSelectOptions = React.useMemo(() => {
    const curYear = new Date().getFullYear();
    const base = [curYear - 2, curYear - 1, curYear, curYear + 1];
    const parsedYear = Number(yearFilter);
    if (yearFilter && !Number.isNaN(parsedYear) && !base.includes(parsedYear)) {
      base.push(parsedYear);
    }
    return [
      { label: 'All Years', value: '' },
      ...base
        .sort((a, b) => b - a)
        .map(y => ({ label: String(y), value: String(y) })),
    ];
  }, [yearFilter]);

  const hasActiveFilters = Boolean(
    search || typeFilter || (isMyTab && statusFilter) || monthFilter || yearFilter,
  );

  return (
    <View
      style={styles.sectionBody}
      testID={`leave-tab-panel-${activeTab}`}
    >
      <AppCard
        padding="lg"
        radius="xl"
        style={styles.cardSurface}
        variant="elevated"
      >
        <View style={styles.sectionBody}>
          <View style={styles.filterRow}>
            <View style={styles.filterControlWrap}>
              <AppSearchInput
                debounceMs={250}
                onChangeText={onSearchChange}
                onClear={() => onSearchChange('')}
                placeholder={
                  isMyTab
                    ? 'Search reason or notes...'
                    : 'Search employee name or ID...'
                }
                testID="leave-search-input"
                value={search}
              />
            </View>

            <View style={styles.filterControlWrap}>
              <AppSelect
                onChange={onTypeFilterChange}
                options={typeSelectOptions}
                placeholder="All Leave Types"
                testID="leave-type-filter-select"
                value={typeFilter}
              />
            </View>
          </View>

          <View style={styles.filterRow}>
            {isMyTab && onStatusFilterChange ? (
              <View style={styles.filterControlWrap}>
                <AppSelect
                  onChange={onStatusFilterChange}
                  options={statusSelectOptions}
                  placeholder="All Statuses"
                  testID="leave-status-filter-select"
                  value={statusFilter}
                />
              </View>
            ) : null}

            {onMonthFilterChange ? (
              <View style={styles.filterControlWrap}>
                <AppSelect
                  onChange={onMonthFilterChange}
                  options={monthSelectOptions}
                  placeholder="All Months"
                  testID="leave-month-filter-select"
                  value={monthFilter}
                />
              </View>
            ) : null}

            {onYearFilterChange ? (
              <View style={styles.filterControlWrap}>
                <AppSelect
                  onChange={onYearFilterChange}
                  options={yearSelectOptions}
                  placeholder="All Years"
                  testID="leave-year-filter-select"
                  value={yearFilter}
                />
              </View>
            ) : null}

            {hasActiveFilters && onClearFilters ? (
              <AppButton
                accessibilityLabel="Clear leave filters"
                leftIcon={
                  <AppIcon color={colors.primary} icon={RotateCcw} size="sm" />
                }
                onPress={onClearFilters}
                size="small"
                testID="leave-clear-filters-btn"
                title="Clear"
                variant="outline"
              />
            ) : null}
          </View>
        </View>
      </AppCard>

      {error ? (
        <AppCard
          padding="lg"
          radius="xl"
          style={styles.cardSurface}
          variant="elevated"
        >
          <AppErrorState
            message={error}
            onRetry={onRetry}
            testID="leave-list-error"
            title="Unable to load leave requests"
          />
        </AppCard>
      ) : loading ? (
        <AppCard
          padding="lg"
          radius="xl"
          style={styles.cardSurface}
          variant="elevated"
        >
          <AppLoader label="Loading leave requests..." />
        </AppCard>
      ) : leaves.length === 0 ? (
        <AppCard
          padding="lg"
          radius="xl"
          style={styles.cardSurface}
          variant="elevated"
        >
          <AppEmptyState
            actionLabel={canApply ? 'Apply for Leave' : undefined}
            description={
              hasActiveFilters
                ? 'No leave requests match your search or filter criteria.'
                : isMyTab
                  ? 'You have not submitted any leave requests yet.'
                  : 'There are no leave requests in this category.'
            }
            icon={
              <AppIcon
                color={colors.textDisabled}
                icon={CalendarDays}
                size="xl"
              />
            }
            onAction={canApply ? onOpenApply : undefined}
            testID="leave-list-empty"
            title={isMyTab ? 'No Leave History Found' : 'No Leave Requests'}
          />
        </AppCard>
      ) : (
        <View style={styles.groupList} testID="leave-requests-list">
          {leaves.map((row, idx) => {
            const recordId = getLeaveRecordId(row) || String(idx);
            const {
              isOwn,
              canApproveRecord,
              canRejectRecord,
              canCancelRecord: canShowCancel,
            } = getLeaveActionCapabilities(row, {
              currentUserId,
              currentEmployeeId,
              canApprove,
              canReject,
              canCancelOwn,
              canManage,
            });
            const employeeName = getLeaveEmployeeName(row);
            const employeeMeta = getLeaveEmployeeMeta(row);
            const typeMeta = getLeaveTypeMeta(row.leaveType);
            const totalDays = row.totalDays ?? 1;
            const avatarTone = AVATAR_TONES[idx % AVATAR_TONES.length];
            const startLabel = formatCalendarDisplayDate(row.startDate);
            const endLabel = formatCalendarDisplayDate(row.endDate);
            const dateRangeText =
              !row.endDate || endLabel === startLabel
                ? startLabel
                : `${startLabel} → ${endLabel}`;
            const durationText = `${totalDays} ${totalDays === 1 ? 'Day' : 'Days'}${
              row.isHalfDay
                ? ` (${row.halfDaySession === 'SECOND_HALF' ? '2nd Half' : '1st Half'})`
                : ''
            }`;

            return (
              <AppCard
                key={recordId}
                padding="md"
                radius="lg"
                style={styles.cardSurface}
                testID={`leave-item-card-${recordId}`}
                variant="elevated"
              >
                <View style={styles.compactCardBody}>
                  {isMyTab ? (
                    <View style={styles.cardHeaderRow}>
                      <View style={styles.flexText}>
                        <View style={styles.badgeRow}>
                          <LeaveTypeBadge leaveType={row.leaveType} />
                        </View>
                        <AppText color="textSecondary" variant="caption">
                          {`Requested ${formatDisplayDate(row.createdAt)}`}
                        </AppText>
                      </View>
                      <LeaveStatusBadge status={row.status} />
                    </View>
                  ) : (
                    <View style={styles.cardHeaderRow}>
                      <View style={styles.cardIdentityGroup}>
                        <AppAvatar
                          backgroundColor={avatarTone.bg}
                          name={employeeName}
                          size="medium"
                          textColor={avatarTone.text}
                        />
                        <View style={styles.flexText}>
                          <View style={styles.badgeRow}>
                            <AppText
                              color="primaryDark"
                              numberOfLines={1}
                              variant="body"
                              weight="bold"
                            >
                              {employeeName}
                            </AppText>
                            {isOwn && (
                              <AppBadge label="You" variant="neutral" />
                            )}
                          </View>
                          <AppText
                            color="textSecondary"
                            numberOfLines={1}
                            variant="caption"
                          >
                            {employeeMeta}
                          </AppText>
                        </View>
                      </View>

                      <LeaveStatusBadge status={row.status} />
                    </View>
                  )}

                  <View style={styles.metricsBox}>
                    <View style={styles.metricCol}>
                      <AppText
                        color="textSecondary"
                        numberOfLines={1}
                        style={styles.metricLabel}
                        variant="caption"
                        weight="semibold"
                      >
                        TYPE
                      </AppText>
                      <AppText
                        color="primaryDark"
                        numberOfLines={1}
                        variant="caption"
                        weight="bold"
                      >
                        {typeMeta.label}
                      </AppText>
                    </View>
                    <View style={styles.metricDivider} />
                    <View style={styles.metricColWide}>
                      <AppText
                        color="textSecondary"
                        numberOfLines={1}
                        style={styles.metricLabel}
                        variant="caption"
                        weight="semibold"
                      >
                        DATES
                      </AppText>
                      <AppText
                        color="primaryDark"
                        numberOfLines={1}
                        variant="caption"
                        weight="bold"
                      >
                        {dateRangeText}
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
                        color="info"
                        numberOfLines={1}
                        variant="caption"
                        weight="bold"
                      >
                        {durationText}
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

                  <View style={styles.actionButtonsRow}>
                    <AppButton
                      leftIcon={
                        <AppIcon color={colors.primary} icon={Eye} size="xs" />
                      }
                      onPress={() => onInspectLeave(row)}
                      size="small"
                      style={styles.flexActionButton}
                      testID={`leave-details-btn-${recordId}`}
                      title="Details"
                      variant="outline"
                    />

                    {!isMyTab && canApproveRecord && (
                      <AppButton
                        disabled={actionLoading}
                        leftIcon={
                          <AppIcon
                            color={colors.white}
                            icon={Check}
                            size="xs"
                          />
                        }
                        onPress={() => onApproveLeave(row)}
                        size="small"
                        style={styles.flexActionButton}
                        testID={`leave-approve-btn-${recordId}`}
                        title="Approve"
                        variant="primary"
                      />
                    )}

                    {!isMyTab && canRejectRecord && (
                      <AppButton
                        disabled={actionLoading}
                        leftIcon={
                          <AppIcon color={colors.white} icon={X} size="xs" />
                        }
                        onPress={() => onRejectLeave(row)}
                        size="small"
                        style={styles.flexActionButton}
                        testID={`leave-reject-btn-${recordId}`}
                        title="Reject"
                        variant="danger"
                      />
                    )}

                    {canShowCancel && (
                      <AppButton
                        disabled={actionLoading}
                        leftIcon={
                          <AppIcon
                            color={colors.primary}
                            icon={X}
                            size="xs"
                          />
                        }
                        onPress={() => onCancelLeave(row)}
                        size="small"
                        style={styles.flexActionButton}
                        testID={`leave-cancel-btn-${recordId}`}
                        title="Cancel"
                        variant="outline"
                      />
                    )}
                  </View>
                </View>
              </AppCard>
            );
          })}

          {totalPages > 1 && (
            <AppPagination
              currentPage={page}
              onPageChange={onPageChange}
              size="small"
              testID="leave-pagination"
              totalPages={totalPages}
            />
          )}
        </View>
      )}
    </View>
  );
}
