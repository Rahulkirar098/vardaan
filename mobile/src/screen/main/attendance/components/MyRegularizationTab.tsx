import React from 'react';
import { View } from 'react-native';
import { Eye, FileEdit, Plus, XCircle } from 'lucide-react-native';
import {
  AppButton,
  AppCard,
  AppEmptyState,
  AppIcon,
  AppSelect,
  AppText,
  type AppSelectOption,
} from '../../../../components/common';
import type { RegularizationRecord } from '../../../../services/api';
import { colors } from '../../../../theme';
import {
  formatDateTimeDisplay,
  formatDisplayDate,
  formatTime12h,
  getLocalDateKey,
  MONTHS_LONG,
} from '../../../../utils';
import styles from '../styles';
import AttendanceStatusBadge from './AttendanceStatusBadge';

const MY_REG_STATUS_OPTIONS: AppSelectOption[] = [
  { label: 'All Statuses', value: 'ALL' },
  { label: 'Pending', value: 'PENDING' },
  { label: 'Approved', value: 'APPROVED' },
  { label: 'Rejected', value: 'REJECTED' },
  { label: 'Cancelled', value: 'CANCELLED' },
];

const MONTH_OPTIONS: AppSelectOption[] = [
  { label: 'All Months', value: '' },
  ...MONTHS_LONG.map((label, idx) => ({
    label,
    value: String(idx + 1),
  })),
];

export interface MyRegularizationTabProps {
  requests: readonly RegularizationRecord[];
  onOpenRequestModal: () => void;
  onCancelRequest: (request: RegularizationRecord) => void;
  onInspectRequest?: (request: RegularizationRecord) => void;
}

export function MyRegularizationTab({
  requests,
  onOpenRequestModal,
  onCancelRequest,
  onInspectRequest,
}: MyRegularizationTabProps) {
  const [statusFilter, setStatusFilter] = React.useState('ALL');
  const [monthFilter, setMonthFilter] = React.useState('');
  const currentYear = new Date().getFullYear();
  const [yearFilter, setYearFilter] = React.useState(() => String(currentYear));

  const yearOptions = React.useMemo<AppSelectOption[]>(() => {
    const base = [currentYear - 2, currentYear - 1, currentYear, currentYear + 1];
    return base
      .sort((a, b) => b - a)
      .map(y => ({ label: String(y), value: String(y) }));
  }, [currentYear]);

  const filteredRequests = React.useMemo(() => {
    return requests.filter(item => {
      const upperStatus = String(item.status ?? '').toUpperCase();
      if (statusFilter !== 'ALL' && upperStatus !== statusFilter) {
        return false;
      }
      const itemDate =
        item.dateStr || (item.date ? getLocalDateKey(item.date) : '');
      if (monthFilter) {
        const prefix = `${yearFilter}-${monthFilter.padStart(2, '0')}`;
        if (!itemDate.startsWith(prefix)) return false;
      } else if (yearFilter && itemDate && !itemDate.startsWith(`${yearFilter}-`)) {
        return false;
      }
      return true;
    });
  }, [requests, statusFilter, monthFilter, yearFilter]);

  return (
    <View
      style={styles.sectionBody}
      testID="attendance-tab-panel-regularization"
    >
      <AppCard
        padding="lg"
        radius="xl"
        style={styles.cardSurface}
        variant="elevated"
      >
        <View style={styles.sectionBody}>
          <View style={styles.rowBetweenWrap}>
            <View style={styles.flexText}>
              <AppText color="primaryDark" variant="h3" weight="bold">
                Regularization
              </AppText>
              <AppText color="textSecondary" variant="bodySmall">
                Request correction for attendance that was missing or incorrect.
              </AppText>
            </View>
          </View>

          <View style={styles.filterRow}>
            <View style={styles.monthFilterWrap}>
              <AppSelect
                label="Status"
                onChange={val => setStatusFilter(val ?? 'ALL')}
                options={MY_REG_STATUS_OPTIONS}
                testID="attendance-my-reg-status-filter"
                value={statusFilter}
              />
            </View>
            <View style={styles.monthFilterWrap}>
              <AppSelect
                label="Month"
                onChange={val => setMonthFilter(val ?? '')}
                options={MONTH_OPTIONS}
                testID="attendance-my-reg-month-filter"
                value={monthFilter}
              />
            </View>
            <View style={styles.yearFilterWrap}>
              <AppSelect
                label="Year"
                onChange={val => setYearFilter(val ?? String(currentYear))}
                options={yearOptions}
                testID="attendance-my-reg-year-filter"
                value={yearFilter}
              />
            </View>
          </View>

          <AppButton
            accessibilityLabel="Request Regularization"
            fullWidth
            leftIcon={<AppIcon color={colors.white} icon={Plus} size="sm" />}
            onPress={onOpenRequestModal}
            size="medium"
            testID="attendance-request-regularization-button"
            title="Request Regularization"
            variant="primary"
          />
        </View>
      </AppCard>

      {filteredRequests.length === 0 ? (
        <AppCard
          padding="lg"
          radius="xl"
          style={styles.cardSurface}
          variant="elevated"
        >
          <AppEmptyState
            description="Submit a request if your attendance was missing or incorrectly marked."
            icon={
              <AppIcon color={colors.textDisabled} icon={FileEdit} size="xl" />
            }
            testID="attendance-my-regularization-empty"
            title="No regularization requests yet"
          />
        </AppCard>
      ) : (
        <View
          style={styles.groupList}
          testID="attendance-my-regularization-list"
        >
          {filteredRequests.map((row, idx) => {
            const isPending = String(row.status).toUpperCase() === 'PENDING';
            return (
              <AppCard
                key={row._id ?? row.id ?? `${row.dateStr ?? row.date}-${idx}`}
                padding="md"
                radius="lg"
                style={styles.cardSurface}
                variant="elevated"
              >
                <View style={styles.compactCardBody}>
                  <View style={styles.rowBetweenWrap}>
                    <View style={styles.flexText}>
                      <AppText color="primaryDark" variant="body" weight="bold">
                        {formatDisplayDate(row.dateStr || row.date)}
                      </AppText>
                      <AppText color="textSecondary" variant="caption">
                        {`Submitted ${formatDateTimeDisplay(row.submittedAt || row.createdAt)}`}
                      </AppText>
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
                        REQUESTED
                      </AppText>
                      <AttendanceStatusBadge status={row.requestedStatus} />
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
                  </View>

                  {row.reason ? (
                    <View style={styles.noteBox}>
                      <AppText color="textSecondary" variant="caption">
                        Reason
                      </AppText>
                      <AppText color="textPrimary" variant="bodySmall">
                        {row.reason}
                      </AppText>
                    </View>
                  ) : null}

                  {row.reviewReason ? (
                    <View style={styles.rejectionBox}>
                      <AppText color="error" variant="caption" weight="semibold">
                        Review Note
                      </AppText>
                      <AppText color="error" variant="bodySmall">
                        {row.reviewReason}
                      </AppText>
                    </View>
                  ) : null}

                  {onInspectRequest || isPending ? (
                    <View style={styles.actionRow}>
                      {onInspectRequest ? (
                        <AppButton
                          accessibilityLabel="View regularization details"
                          leftIcon={
                            <AppIcon color={colors.primary} icon={Eye} size="xs" />
                          }
                          onPress={() => onInspectRequest(row)}
                          size="small"
                          testID={`attendance-my-reg-view-${row._id}`}
                          title="Details"
                          variant="outline"
                        />
                      ) : null}
                      {isPending ? (
                        <AppButton
                          accessibilityLabel="Cancel regularization request"
                          leftIcon={
                            <AppIcon
                              color={colors.error}
                              icon={XCircle}
                              size="sm"
                            />
                          }
                          onPress={() => onCancelRequest(row)}
                          size="small"
                          testID={`attendance-cancel-reg-${row._id}`}
                          title="Cancel Request"
                          variant="outline"
                        />
                      ) : null}
                    </View>
                  ) : null}
                </View>
              </AppCard>
            );
          })}
        </View>
      )}
    </View>
  );
}

export default MyRegularizationTab;
