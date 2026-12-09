import React from 'react';
import { View } from 'react-native';
import { CalendarClock, Clock, MapPin } from 'lucide-react-native';
import {
  AppCard,
  AppIcon,
  AppText,
} from '../../../../components/common';
import type { MyRosterAssignment } from '../../../../services/api';
import { colors } from '../../../../theme';
import {
  formatDisplayDate,
  formatTime12h,
  getLocalDateKey,
} from '../../../../utils';
import styles from '../styles';
import OverviewCardHeader from './OverviewCardHeader';

export interface RosterDutyCardProps {
  duties: readonly MyRosterAssignment[];
  todayDateKey: string;
}

export function RosterDutyCard({ duties, todayDateKey }: RosterDutyCardProps) {
  const todayDuty = React.useMemo(
    () =>
      duties.find(duty => getLocalDateKey(duty.date) === todayDateKey) ?? null,
    [duties, todayDateKey],
  );

  const upcomingDuty = React.useMemo(
    () =>
      todayDuty
        ? null
        : duties.find(duty => getLocalDateKey(duty.date) > todayDateKey) ??
          null,
    [duties, todayDateKey, todayDuty],
  );

  return (
    <AppCard
      padding="lg"
      radius="xl"
      style={styles.cardSurface}
      testID="overview-roster-card"
      variant="elevated"
    >
      <View style={styles.sectionBody}>
        <OverviewCardHeader
          badgeLabel={
            todayDuty ? 'Today' : upcomingDuty ? 'Upcoming' : 'Unassigned'
          }
          badgeVariant={
            todayDuty ? 'success' : upcomingDuty ? 'info' : 'neutral'
          }
          icon={CalendarClock}
          title="Roster Assign Duty"
        />

        {todayDuty ? (
          <View style={styles.sectionBody} testID="overview-roster-today">
            <AppText style={styles.rosterTitle} variant="h3" weight="bold">
              {todayDuty.dutyArea}
            </AppText>
            <View style={styles.rosterMetaRow}>
              <AppIcon color={colors.textSecondary} icon={Clock} size="sm" />
              <AppText
                color="textSecondary"
                style={styles.rosterMetaText}
                variant="bodySmall"
              >
                {`${todayDuty.shiftTitle} (${formatTime12h(todayDuty.startTime)} – ${formatTime12h(todayDuty.endTime)})`}
              </AppText>
            </View>
            {todayDuty.rosterTitle ? (
              <View style={styles.rosterMetaRow}>
                <AppIcon color={colors.textSecondary} icon={MapPin} size="sm" />
                <AppText
                  color="textSecondary"
                  style={styles.rosterMetaText}
                  variant="caption"
                >
                  {todayDuty.rosterTitle}
                </AppText>
              </View>
            ) : null}
            {todayDuty.notes ? (
              <AppText color="textSecondary" variant="caption">
                {`Notes: ${todayDuty.notes}`}
              </AppText>
            ) : null}
          </View>
        ) : upcomingDuty ? (
          <View style={styles.sectionBody} testID="overview-roster-upcoming">
            <AppText color="textSecondary" variant="bodySmall">
              No duty scheduled for today.
            </AppText>
            <AppText color="primaryDark" variant="body" weight="semibold">
              {`Next: ${upcomingDuty.dutyArea} • ${formatDisplayDate(upcomingDuty.date)}`}
            </AppText>
            <AppText color="textSecondary" variant="caption">
              {`${upcomingDuty.shiftTitle} (${formatTime12h(upcomingDuty.startTime)} – ${formatTime12h(upcomingDuty.endTime)})`}
            </AppText>
          </View>
        ) : (
          <AppText
            color="textSecondary"
            testID="overview-roster-empty"
            variant="bodySmall"
          >
            No roster duty assigned for today.
          </AppText>
        )}
      </View>
    </AppCard>
  );
}

export default RosterDutyCard;
