import React from 'react';
import { View } from 'react-native';
import { CalendarCheck2 } from 'lucide-react-native';
import {
  AppCard,
  AppDivider,
  AppText,
} from '../../../../components/common';
import type { AttendanceStatsData } from '../../../../services/api';
import { formatHoursMinutes } from '../../../../utils';
import styles from '../styles';
import OverviewCardHeader from './OverviewCardHeader';
import OverviewStatTile from './OverviewStatTile';

export interface MonthlyAttendanceCardProps {
  monthLabel: string;
  stats: AttendanceStatsData;
}

export function MonthlyAttendanceCard({
  monthLabel,
  stats,
}: MonthlyAttendanceCardProps) {
  return (
    <AppCard
      padding="lg"
      radius="xl"
      style={styles.cardSurface}
      testID="overview-monthly-attendance-card"
      variant="elevated"
    >
      <View style={styles.sectionBody}>
        <OverviewCardHeader
          icon={CalendarCheck2}
          rightText={monthLabel}
          title="This Month Attendance"
        />

        <View style={styles.statsGrid}>
          <OverviewStatTile
            label="Present"
            value={stats.present}
            valueColor="success"
            valueTestID="overview-month-present"
          />
          <OverviewStatTile
            label="Half Day"
            value={stats.halfDay}
            valueColor="warning"
            valueTestID="overview-month-halfday"
          />
          <OverviewStatTile
            label="Absent"
            value={stats.absent}
            valueColor="error"
            valueTestID="overview-month-absent"
          />
          <OverviewStatTile
            label="Working Days"
            value={stats.workingDays}
            valueColor="primaryDark"
            valueTestID="overview-month-working-days"
          />
        </View>

        <AppDivider spacing={4} />

        <View style={styles.footerSummaryRow}>
          <AppText color="textSecondary" variant="caption">
            {`Total Hours: ${formatHoursMinutes(stats.totalWorkingMinutes)}`}
          </AppText>
          <AppText color="textSecondary" variant="caption">
            {`Avg / Day: ${stats.averageWorkingHoursPerDay}h`}
          </AppText>
        </View>
      </View>
    </AppCard>
  );
}

export default MonthlyAttendanceCard;
