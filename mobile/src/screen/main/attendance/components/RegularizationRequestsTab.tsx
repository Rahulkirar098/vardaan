import React from 'react';
import { View } from 'react-native';
import { Check, ClipboardList, Eye, X } from 'lucide-react-native';
import {
  AppAvatar,
  AppButton,
  AppCard,
  AppEmptyState,
  AppIcon,
  AppTabs,
  AppText,
} from '../../../../components/common';
import type { RegularizationRecord } from '../../../../services/api';
import { colors } from '../../../../theme';
import {
  formatDateTimeDisplay,
  formatDisplayDate,
  formatTime12h,
} from '../../../../utils';
import styles from '../styles';
import AttendanceStatusBadge, {
  getPopulatedEmployeeMeta,
  getPopulatedEmployeeName,
} from './AttendanceStatusBadge';

export interface RegularizationRequestsTabProps {
  requests: readonly RegularizationRecord[];
  canApprove: boolean;
  canReject: boolean;
  actionLoading: boolean;
  onInspectRequest: (request: RegularizationRecord) => void;
  onApproveRequest: (id: string) => void;
  onRejectRequest: (request: RegularizationRecord) => void;
}

export function RegularizationRequestsTab({
  requests,
  canApprove,
  canReject,
  actionLoading,
  onInspectRequest,
  onApproveRequest,
  onRejectRequest,
}: RegularizationRequestsTabProps) {
  const [statusFilter, setStatusFilter] = React.useState('ALL');

  const pendingCount = React.useMemo(
    () =>
      requests.filter(
        item => String(item.status).toUpperCase() === 'PENDING',
      ).length,
    [requests],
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
      return requests;
    }
    return requests.filter(
      item => String(item.status).toUpperCase() === statusFilter,
    );
  }, [requests, statusFilter]);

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

          <AppTabs
            onChange={setStatusFilter}
            tabs={statusTabs}
            testID="attendance-workforce-reg-filter"
            value={statusFilter}
            variant="pill"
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
