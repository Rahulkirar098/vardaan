import React from 'react';
import { View } from 'react-native';
import { CalendarClock, Clock, MapPin } from 'lucide-react-native';
import { AppCard, AppIcon, AppText } from '../../common';
import type { MyRosterAssignment } from '../../../services/api';
import { colors } from '../../../theme';
import {
  formatDisplayDate,
  formatTime12h,
  getLocalDateKey,
} from '../../../utils';
import { FeatureCardHeader, featureStyles } from '../shared';

export interface RosterDutyCardProps {
  duties: readonly MyRosterAssignment[];
  todayDateKey: string;
  testIDPrefix?: string;
}

function getDutyDateKey(date?: string | Date | null): string {
  if (!date) return '';
  if (typeof date === 'string') {
    const match = date.match(/^(\d{4}-\d{2}-\d{2})/);
    if (match) return match[1];
  }
  return getLocalDateKey(date);
}

export function RosterDutyCard({
  duties,
  todayDateKey,
  testIDPrefix = 'overview',
}: RosterDutyCardProps) {
  const todayDuty = React.useMemo(
    () =>
      duties.find(duty => getDutyDateKey(duty.date) === todayDateKey) ?? null,
    [duties, todayDateKey],
  );

  const upcomingDuty = React.useMemo(
    () =>
      todayDuty
        ? null
        : duties.find(duty => getDutyDateKey(duty.date) > todayDateKey) ??
          null,
    [duties, todayDateKey, todayDuty],
  );

  return (
    <AppCard
      padding="lg"
      radius="xl"
      style={featureStyles.cardSurface}
      testID={`${testIDPrefix}-roster-card`}
      variant="elevated"
    >
      <View style={featureStyles.sectionBody}>
        <FeatureCardHeader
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
          <View
            style={featureStyles.sectionBody}
            testID={`${testIDPrefix}-roster-today`}
          >
            <AppText
              style={featureStyles.rosterTitle}
              variant="h3"
              weight="bold"
            >
              {todayDuty.dutyArea}
            </AppText>
            <View style={featureStyles.rosterMetaRow}>
              <AppIcon color={colors.textSecondary} icon={Clock} size="sm" />
              <AppText
                color="textSecondary"
                style={featureStyles.rosterMetaText}
                variant="bodySmall"
              >
                {`${todayDuty.shiftTitle} (${formatTime12h(todayDuty.startTime)} – ${formatTime12h(todayDuty.endTime)})`}
              </AppText>
            </View>
            {todayDuty.rosterTitle ? (
              <View style={featureStyles.rosterMetaRow}>
                <AppIcon color={colors.textSecondary} icon={MapPin} size="sm" />
                <AppText
                  color="textSecondary"
                  style={featureStyles.rosterMetaText}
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
          <View
            style={featureStyles.sectionBody}
            testID={`${testIDPrefix}-roster-upcoming`}
          >
            <AppText color="textSecondary" variant="bodySmall">
              No duty scheduled for today.
            </AppText>
            <AppText color="primaryDark" variant="body" weight="semibold">
              {`Next: ${upcomingDuty.dutyArea} • ${formatDisplayDate(getDutyDateKey(upcomingDuty.date))}`}
            </AppText>
            <AppText color="textSecondary" variant="caption">
              {`${upcomingDuty.shiftTitle} (${formatTime12h(upcomingDuty.startTime)} – ${formatTime12h(upcomingDuty.endTime)})`}
            </AppText>
          </View>
        ) : (
          <AppText
            color="textSecondary"
            testID={`${testIDPrefix}-roster-empty`}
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
