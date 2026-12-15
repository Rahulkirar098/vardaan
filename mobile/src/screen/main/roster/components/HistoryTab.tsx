import React from 'react';
import { View } from 'react-native';
import { Eye, History } from 'lucide-react-native';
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

export interface HistoryTabProps {
  historyRosters: readonly RosterRecord[];
  onOpenRoster: (rosterId: string) => void;
}

export function HistoryTab({ historyRosters, onOpenRoster }: HistoryTabProps) {
  return (
    <View style={styles.sectionBody}>
      <View style={styles.flexText}>
        <AppText variant="h3" weight="bold">
          Historical Rosters Archive
        </AppText>
        <AppText variant="caption" color="textSecondary">
          Read-only archive of completed or superseded duty rosters.
        </AppText>
      </View>

      {historyRosters.length === 0 ? (
        <AppEmptyState
          icon={
            <AppIcon icon={History} size="xl" color={colors.textSecondary} />
          }
          title="No Historical Rosters"
          description="Past and archived duty rosters will appear here automatically."
          testID="roster-history-empty"
        />
      ) : (
        <View style={styles.listStack}>
          {historyRosters.map(roster => {
            const period = `${formatDisplayDate(getRosterDateKey(roster.startDate))} – ${formatDisplayDate(getRosterDateKey(roster.endDate))}`;
            return (
              <AppCard
                key={roster._id}
                style={[styles.cardSurface, styles.sectionBody]}
                testID={`roster-history-card-${roster._id}`}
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
                    label={roster.status || 'ARCHIVED'}
                    variant={getRosterBadgeVariant(roster.status)}
                  />
                </View>

                <View style={[styles.rowBetweenWrap, styles.dividerRow]}>
                  <AppText variant="caption" color="textSecondary">
                    {roster.columns?.length ?? 0} shifts •{' '}
                    {roster.dutyAreas?.length ?? 0} duty areas
                  </AppText>
                  <AppButton
                    title="View Matrix"
                    variant="outline"
                    size="small"
                    leftIcon={
                      <AppIcon icon={Eye} size="sm" color={colors.primary} />
                    }
                    onPress={() => onOpenRoster(roster._id)}
                    testID={`history-view-${roster._id}`}
                  />
                </View>
              </AppCard>
            );
          })}
        </View>
      )}
    </View>
  );
}
