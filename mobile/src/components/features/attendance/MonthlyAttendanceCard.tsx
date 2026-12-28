import React from 'react';
import { View } from 'react-native';
import { CalendarCheck2 } from 'lucide-react-native';
import { AppCard, AppDivider, AppText } from '../../common';
import type { AttendanceStatsData } from '../../../services/api';
import { formatHoursMinutes } from '../../../utils';
import {
  FeatureCardHeader,
  FeatureStatTile,
  featureStyles,
} from '../shared';

export interface MonthlyAttendanceCardProps {
  monthLabel: string;
  stats: AttendanceStatsData;
  title?: string;
  testIDPrefix?: string;
}

export function MonthlyAttendanceCard({
  monthLabel,
  stats,
  title = 'This Month Attendance',
  testIDPrefix = 'overview',
}: MonthlyAttendanceCardProps) {
  const totalAccounted =
    (stats.present ?? 0) +
    (stats.halfDay ?? 0) +
    (stats.absent ?? 0) +
    (stats.onLeave ?? 0);
  const attendanceRate =
    stats.attendanceRate ??
    (totalAccounted > 0
      ? Math.round((((stats.present ?? 0) + (stats.halfDay ?? 0)) / totalAccounted) * 100)
      : 0);

  return (
    <AppCard
      padding="lg"
      radius="xl"
      style={featureStyles.cardSurface}
      testID={`${testIDPrefix}-monthly-attendance-card`}
      variant="elevated"
    >
      <View style={featureStyles.sectionBody}>
        <FeatureCardHeader
          icon={CalendarCheck2}
          rightText={`${monthLabel} • ${attendanceRate}%`}
          title={title}
        />

        <View style={featureStyles.statsGrid}>
          <FeatureStatTile
            label="Present"
            value={stats.present}
            valueColor="success"
            valueTestID={`${testIDPrefix}-month-present`}
          />
          <FeatureStatTile
            label="Half Day"
            value={stats.halfDay}
            valueColor="warning"
            valueTestID={`${testIDPrefix}-month-halfday`}
          />
          <FeatureStatTile
            label="Absent"
            value={stats.absent}
            valueColor="error"
            valueTestID={`${testIDPrefix}-month-absent`}
          />
          <FeatureStatTile
            label="Working Days"
            value={stats.workingDays}
            valueColor="primaryDark"
            valueTestID={`${testIDPrefix}-month-working-days`}
          />
        </View>

        <AppDivider spacing={4} />

        <View style={featureStyles.footerSummaryRow}>
          <AppText color="textSecondary" variant="caption">
            {`Total Hours: ${formatHoursMinutes(stats.totalWorkingMinutes)}`}
          </AppText>
          {(stats.onLeave ?? 0) > 0 ? (
            <AppText color="info" variant="caption" weight="semibold">
              {`On Leave: ${stats.onLeave}`}
            </AppText>
          ) : null}
          <AppText color="textSecondary" variant="caption">
            {`Avg / Day: ${stats.averageWorkingHoursPerDay}h`}
          </AppText>
        </View>
      </View>
    </AppCard>
  );
}

export default MonthlyAttendanceCard;
