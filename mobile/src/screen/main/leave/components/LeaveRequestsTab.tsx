import React from 'react';
import { View } from 'react-native';
import { CalendarDays, Check, Eye, X } from 'lucide-react-native';
import {
  AppAvatar,
  AppBadge,
  AppButton,
  AppCard,
  AppEmptyState,
  AppErrorState,
  AppIcon,
  AppPagination,
  AppSearchInput,
  AppSelect,
  AppText,
} from '../../../../components/common';
import type { LeaveRecord } from '../../../../services/api';
import { colors } from '../../../../theme';
import { formatDisplayDate } from '../../../../utils';
import styles from '../styles';
import {
  getLeaveEmployeeMeta,
  getLeaveEmployeeName,
  getLeaveRecordId,
  getLeaveRequesterId,
  LEAVE_TYPE_OPTIONS,
  LeaveStatusBadge,
  LeaveTypeBadge,
} from './LeaveStatusBadge';

export interface LeaveRequestsTabProps {
  activeTab: string;
  leaves: readonly LeaveRecord[];
  page: number;
  totalPages: number;
  search: string;
  typeFilter: string;
  error: string | null;
  actionLoading: boolean;
  currentUserId: string;
  canApply: boolean;
  canApprove: boolean;
  canReject: boolean;
  canManage: boolean;
  onSearchChange: (text: string) => void;
  onTypeFilterChange: (value: string | null) => void;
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
  error,
  actionLoading,
  currentUserId,
  canApply,
  canApprove,
  canReject,
  canManage,
  onSearchChange,
  onTypeFilterChange,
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
              search || typeFilter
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
            const requesterId = getLeaveRequesterId(row);
            const isOwn =
              Boolean(currentUserId) &&
              Boolean(requesterId) &&
              requesterId === String(currentUserId);
            const isPending =
              String(row.status || '').toLowerCase() === 'pending';
            const employeeName = getLeaveEmployeeName(row);
            const employeeMeta = getLeaveEmployeeMeta(row);
            const totalDays = row.totalDays ?? 1;

            return (
              <AppCard
                key={recordId}
                padding="lg"
                radius="xl"
                style={styles.cardSurface}
                testID={`leave-item-card-${recordId}`}
                variant="elevated"
              >
                <View style={styles.sectionBody}>
                  {isMyTab ? (
                    <View style={styles.rowBetweenWrap}>
                      <View style={styles.badgeRow}>
                        <LeaveTypeBadge leaveType={row.leaveType} />
                        <LeaveStatusBadge status={row.status} />
                      </View>
                      <AppText color="textSecondary" variant="caption">
                        Requested {formatDisplayDate(row.createdAt)}
                      </AppText>
                    </View>
                  ) : (
                    <View style={styles.rowBetweenWrap}>
                      <View style={styles.rowStartCenter}>
                        <AppAvatar name={employeeName} size="small" />
                        <View style={styles.flexText}>
                          <View style={styles.badgeRow}>
                            <AppText
                              color="primaryDark"
                              numberOfLines={1}
                              variant="bodySmall"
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

                      <View style={styles.badgeRow}>
                        <LeaveTypeBadge leaveType={row.leaveType} />
                        <LeaveStatusBadge status={row.status} />
                      </View>
                    </View>
                  )}

                  <View style={styles.pairGrid}>
                    <View style={styles.pairTile}>
                      <AppText color="textSecondary" variant="caption">
                        Leave Dates
                      </AppText>
                      <AppText
                        color="primaryDark"
                        variant="bodySmall"
                        weight="bold"
                      >
                        {formatDisplayDate(row.startDate)} →{' '}
                        {formatDisplayDate(row.endDate)}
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
                        {totalDays} {totalDays === 1 ? 'Day' : 'Days'}
                        {row.isHalfDay
                          ? ` (${row.halfDaySession === 'SECOND_HALF' ? '2nd Half' : '1st Half'})`
                          : ''}
                      </AppText>
                    </View>
                  </View>

                  <View style={styles.noteBox}>
                    <AppText color="textSecondary" variant="caption">
                      Reason
                    </AppText>
                    <AppText
                      color="textPrimary"
                      numberOfLines={2}
                      variant="bodySmall"
                    >
                      {row.reason || '—'}
                    </AppText>
                  </View>

                  <View style={styles.actionRow}>
                    <AppButton
                      leftIcon={
                        <AppIcon color={colors.primary} icon={Eye} size="xs" />
                      }
                      onPress={() => onInspectLeave(row)}
                      size="small"
                      testID={`leave-details-btn-${recordId}`}
                      title="Details"
                      variant="outline"
                    />

                    {isPending && !isOwn && !isMyTab && canApprove && (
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
                        testID={`leave-approve-btn-${recordId}`}
                        title="Approve"
                        variant="primary"
                      />
                    )}

                    {isPending && !isOwn && !isMyTab && canReject && (
                      <AppButton
                        disabled={actionLoading}
                        leftIcon={
                          <AppIcon color={colors.white} icon={X} size="xs" />
                        }
                        onPress={() => onRejectLeave(row)}
                        size="small"
                        testID={`leave-reject-btn-${recordId}`}
                        title="Reject"
                        variant="danger"
                      />
                    )}

                    {isPending && (isOwn || canManage || isMyTab) && (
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
