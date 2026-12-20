import React from 'react';
import { View } from 'react-native';
import { CalendarClock, Edit3, Eye, Send, Trash2 } from 'lucide-react-native';
import {
  AppBadge,
  AppButton,
  AppCard,
  AppEmptyState,
  AppIcon,
  AppText,
} from '../../../../components/common';
import type { RosterRecord } from '../../../../services/api';
import { colors } from '../../../../theme';
import { formatDisplayDate } from '../../../../utils';
import styles from '../styles';
import { getRosterBadgeVariant, getRosterDateKey } from './RosterHelpers';

export interface DraftsTabProps {
  drafts: readonly RosterRecord[];
  canManage: boolean;
  onOpenMatrix: (rosterId: string) => void;
  onEditRoster: (roster: RosterRecord) => void;
  onPublishRoster: (rosterId: string) => void;
  onDeleteRoster: (roster: RosterRecord) => void;
  onCreateRoster: () => void;
}

export function DraftsTab({
  drafts,
  canManage,
  onOpenMatrix,
  onEditRoster,
  onPublishRoster,
  onDeleteRoster,
  onCreateRoster,
}: DraftsTabProps) {
  return (
    <View style={styles.sectionBody}>
      <View style={styles.rowBetweenWrap}>
        <View style={styles.flexText}>
          <AppText variant="h3" weight="bold">
            Draft & Pending Rosters
          </AppText>
          <AppText variant="caption" color="textSecondary">
            Prepare rosters in draft, assign staff shifts, and publish when ready.
          </AppText>
        </View>
      </View>

      {drafts.length === 0 ? (
        <AppEmptyState
          icon={
            <AppIcon
              icon={CalendarClock}
              size="xl"
              color={colors.textSecondary}
            />
          }
          title="No Draft Rosters Pending"
          description="Create a new draft roster to plan upcoming staff schedules."
          actionLabel={canManage ? 'Create Roster' : undefined}
          onAction={canManage ? onCreateRoster : undefined}
          testID="roster-drafts-empty"
        />
      ) : (
        <View style={styles.listStack}>
          {drafts.map(roster => {
            const period = `${formatDisplayDate(getRosterDateKey(roster.startDate))} – ${formatDisplayDate(getRosterDateKey(roster.endDate))}`;
            return (
              <AppCard
                key={roster._id}
                style={[styles.cardSurface, styles.sectionBody]}
                testID={`roster-draft-card-${roster._id}`}
              >
                <View style={styles.rowBetweenWrap}>
                  <View style={styles.flexText}>
                    <AppText variant="body" weight="bold">
                      {roster.title}
                    </AppText>
                    <AppText variant="caption" color="textSecondary">
                      {period}
                    </AppText>
                  </View>
                  <AppBadge
                    label={roster.status}
                    variant={getRosterBadgeVariant(roster.status)}
                  />
                </View>

                <View style={styles.badgeRow}>
                  <AppBadge
                    label={`${roster.columns?.length ?? 0} Shifts`}
                    variant="info"
                  />
                  <AppBadge
                    label={`${roster.dutyAreas?.length ?? 0} Duty Areas`}
                    variant="neutral"
                  />
                  {typeof roster.assignmentCount === 'number' ? (
                    <AppBadge
                      label={`${roster.assignmentCount} Assigned`}
                      variant="neutral"
                    />
                  ) : null}
                </View>

                <View style={[styles.actionRow, styles.dividerRow]}>
                  <AppButton
                    title="Open Matrix"
                    variant="outline"
                    size="small"
                    leftIcon={
                      <AppIcon icon={Eye} size="sm" color={colors.primary} />
                    }
                    onPress={() => onOpenMatrix(roster._id)}
                    testID={`draft-open-matrix-${roster._id}`}
                  />
                  {canManage ? (
                    <>
                      <AppButton
                        title="Edit"
                        variant="outline"
                        size="small"
                        leftIcon={
                          <AppIcon icon={Edit3} size="sm" color={colors.primary} />
                        }
                        onPress={() => onEditRoster(roster)}
                        testID={`draft-edit-${roster._id}`}
                      />
                      <AppButton
                        title="Publish"
                        size="small"
                        leftIcon={
                          <AppIcon icon={Send} size="sm" color={colors.white} />
                        }
                        onPress={() => onPublishRoster(roster._id)}
                        testID={`draft-publish-${roster._id}`}
                      />
                      <AppButton
                        title="Delete"
                        variant="danger"
                        size="small"
                        leftIcon={
                          <AppIcon icon={Trash2} size="sm" color={colors.white} />
                        }
                        onPress={() => onDeleteRoster(roster)}
                        testID={`draft-delete-${roster._id}`}
                      />
                    </>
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
