import React from 'react';
import { View } from 'react-native';
import { Mail, RotateCw, X } from 'lucide-react-native';
import {
  AppButton,
  AppCard,
  AppEmptyState,
  AppIcon,
  AppSearchInput,
  AppSelect,
  AppText,
} from '../../../../components/common';
import type { InvitationRecord } from '../../../../services/api';
import { colors } from '../../../../theme';
import { formatDisplayDate } from '../../../../utils';
import styles from '../styles';
import {
  getEffectiveInvitationStatus,
  INVITATION_STATUS_FILTER_OPTIONS,
  InvitationStatusBadge,
} from './EmployeeStatusBadge';

export interface InvitationsTabProps {
  invitations: readonly InvitationRecord[];
  invitationStatusFilter: string;
  search?: string;
  hasCreate: boolean;
  actionBusyId: string | null;
  onSearchChange?: (text: string) => void;
  onStatusFilterChange: (nextStatus: string) => void;
  onOpenInvite: () => void;
  onResendInvitation: (inv: InvitationRecord) => void;
  onCancelInvitation: (inv: InvitationRecord) => void;
}

export function InvitationsTab({
  invitations,
  invitationStatusFilter,
  search = '',
  hasCreate,
  actionBusyId,
  onSearchChange,
  onStatusFilterChange,
  onOpenInvite,
  onResendInvitation,
  onCancelInvitation,
}: InvitationsTabProps) {
  const summaryLabel =
    invitationStatusFilter === 'pending'
      ? `Showing ${invitations.length} pending employee invitation${invitations.length !== 1 ? 's' : ''}`
      : `Showing ${invitations.length} invitation${invitations.length !== 1 ? 's' : ''}`;

  return (
    <View style={styles.sectionBody} testID="employees-tab-panel-invitations">
      <AppCard
        padding="lg"
        radius="xl"
        style={styles.cardSurface}
        variant="elevated"
      >
        <View style={styles.sectionBody}>
          {onSearchChange ? (
            <AppSearchInput
              debounceMs={200}
              onChangeText={onSearchChange}
              onClear={() => onSearchChange('')}
              placeholder="Search invitations by name, email..."
              testID="invitations-search-input"
              value={search}
            />
          ) : null}

          <View style={styles.filterRow}>
            <View style={styles.flexText}>
              <AppText color="textSecondary" variant="bodySmall" weight="medium">
                {summaryLabel}
              </AppText>
            </View>

            <View style={styles.filterControlWrap}>
              <AppSelect
                label="Invitation Filter"
                onChange={nextVal => onStatusFilterChange(nextVal ?? 'pending')}
                options={INVITATION_STATUS_FILTER_OPTIONS}
                placeholder="Pending Only"
                testID="invitations-status-filter-select"
                value={invitationStatusFilter}
              />
            </View>
          </View>
        </View>
      </AppCard>

      {invitations.length === 0 ? (
        <AppCard
          padding="lg"
          radius="xl"
          style={styles.cardSurface}
          variant="elevated"
        >
          <AppEmptyState
            actionLabel={hasCreate ? 'Invite Employee' : undefined}
            description={
              invitationStatusFilter === 'pending'
                ? 'There are currently no pending employee invitations.'
                : `No invitations found for status "${invitationStatusFilter}".`
            }
            icon={<AppIcon icon={Mail} size="xl" color={colors.primary} />}
            onAction={hasCreate ? onOpenInvite : undefined}
            testID="invitations-empty-state"
            title="No invitations found"
          />
        </AppCard>
      ) : (
        <View style={styles.sectionBody}>
          {invitations.map(inv => {
            const effectiveStatus = getEffectiveInvitationStatus(inv);
            const canResend =
              effectiveStatus === 'pending' || effectiveStatus === 'expired';
            const canCancel = effectiveStatus === 'pending';
            const fullName =
              `${inv.firstName} ${inv.lastName || ''}`.trim() || inv.email;
            const isBusy = actionBusyId === inv._id;

            return (
              <AppCard
                key={inv._id}
                padding="lg"
                radius="xl"
                style={styles.cardSurface}
                testID={`invitation-card-${inv._id}`}
                variant="elevated"
              >
                <View style={styles.sectionBody}>
                  <View style={styles.rowBetweenWrap}>
                    <View style={styles.flexText}>
                      <AppText
                        color="textPrimary"
                        numberOfLines={1}
                        variant="h3"
                        weight="bold"
                      >
                        {fullName}
                      </AppText>
                      <AppText
                        color="textSecondary"
                        numberOfLines={1}
                        variant="bodySmall"
                      >
                        {inv.email}
                      </AppText>
                    </View>

                    <InvitationStatusBadge
                      status={effectiveStatus}
                      testID={`invitation-status-${inv._id}`}
                    />
                  </View>

                  <View style={styles.pairGrid}>
                    <View style={styles.pairTile}>
                      <AppText
                        color="textSecondary"
                        variant="caption"
                        weight="semibold"
                      >
                        POSITION
                      </AppText>
                      <AppText
                        color="textPrimary"
                        variant="bodySmall"
                        weight="semibold"
                      >
                        {inv.positionId?.name || '—'}
                      </AppText>
                    </View>

                    <View style={styles.pairTile}>
                      <AppText
                        color="textSecondary"
                        variant="caption"
                        weight="semibold"
                      >
                        INVITED DATE
                      </AppText>
                      <AppText
                        color="textPrimary"
                        variant="bodySmall"
                        weight="semibold"
                      >
                        {inv.createdAt ? formatDisplayDate(inv.createdAt) : '—'}
                      </AppText>
                    </View>

                    <View style={styles.pairTile}>
                      <AppText
                        color="textSecondary"
                        variant="caption"
                        weight="semibold"
                      >
                        EXPIRES
                      </AppText>
                      <AppText
                        color="textPrimary"
                        variant="bodySmall"
                        weight="semibold"
                      >
                        {inv.expiresAt ? formatDisplayDate(inv.expiresAt) : '—'}
                      </AppText>
                    </View>
                  </View>

                  {hasCreate ? (
                    <View style={styles.actionRow}>
                      <AppButton
                        disabled={!canResend || isBusy || Boolean(actionBusyId)}
                        leftIcon={
                          <AppIcon
                            icon={RotateCw}
                            size="xs"
                            color={colors.primary}
                          />
                        }
                        onPress={() => onResendInvitation(inv)}
                        size="small"
                        testID={`invitation-resend-${inv._id}`}
                        title="Resend"
                        variant="outline"
                      />
                      <AppButton
                        disabled={!canCancel || isBusy || Boolean(actionBusyId)}
                        leftIcon={
                          <AppIcon
                            icon={X}
                            size="xs"
                            color={
                              canCancel ? colors.white : colors.textDisabled
                            }
                          />
                        }
                        onPress={() => onCancelInvitation(inv)}
                        size="small"
                        testID={`invitation-cancel-${inv._id}`}
                        title="Cancel"
                        variant="danger"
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
