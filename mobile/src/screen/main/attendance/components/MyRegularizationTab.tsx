import React from 'react';
import { View } from 'react-native';
import { FileEdit, Plus, XCircle } from 'lucide-react-native';
import {
  AppButton,
  AppCard,
  AppEmptyState,
  AppIcon,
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
import AttendanceStatusBadge from './AttendanceStatusBadge';

export interface MyRegularizationTabProps {
  requests: readonly RegularizationRecord[];
  onOpenRequestModal: () => void;
  onCancelRequest: (request: RegularizationRecord) => void;
}

export function MyRegularizationTab({
  requests,
  onOpenRequestModal,
  onCancelRequest,
}: MyRegularizationTabProps) {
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

      {requests.length === 0 ? (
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
          {requests.map((row, idx) => {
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

                  <View style={styles.pairGrid}>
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

                  {isPending ? (
                    <View style={styles.actionRow}>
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
