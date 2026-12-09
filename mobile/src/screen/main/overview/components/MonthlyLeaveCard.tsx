import React from 'react';
import { View } from 'react-native';
import { CalendarDays } from 'lucide-react-native';
import {
  AppCard,
  AppListItem,
  AppText,
  type AppBadgeVariant,
} from '../../../../components/common';
import type { LeaveRecord } from '../../../../services/api';
import { formatUtcShortDate } from '../../../../utils';
import styles from '../styles';
import OverviewCardHeader from './OverviewCardHeader';
import OverviewStatTile from './OverviewStatTile';

function getLeaveBadgeVariant(status: string): AppBadgeVariant {
  const upper = status.toUpperCase();
  if (upper === 'APPROVED') {
    return 'success';
  }
  if (upper === 'PENDING') {
    return 'warning';
  }
  if (upper === 'REJECTED') {
    return 'error';
  }
  return 'neutral';
}

function formatLeaveStatus(status: string): string {
  const normalized = status.trim().toLowerCase();
  return normalized
    ? normalized.charAt(0).toUpperCase() + normalized.slice(1)
    : 'Pending';
}

export interface MonthlyLeaveCardProps {
  monthLabel: string;
  currentMonth: number;
  currentYear: number;
  leaves: readonly LeaveRecord[];
}

export function MonthlyLeaveCard({
  monthLabel,
  currentMonth,
  currentYear,
  leaves,
}: MonthlyLeaveCardProps) {
  const monthlyLeaves = React.useMemo(() => {
    const monthStartMs = new Date(currentYear, currentMonth - 1, 1).getTime();
    const monthEndMs = new Date(
      currentYear,
      currentMonth,
      0,
      23,
      59,
      59,
      999,
    ).getTime();

    return leaves.filter(leave => {
      const startMs = new Date(leave.startDate).getTime();
      const endMs = new Date(leave.endDate || leave.startDate).getTime();
      if (Number.isNaN(startMs) || Number.isNaN(endMs)) {
        return false;
      }
      return startMs <= monthEndMs && endMs >= monthStartMs;
    });
  }, [leaves, currentMonth, currentYear]);

  const leaveSummary = React.useMemo(() => {
    let approved = 0;
    let pending = 0;
    let rejected = 0;
    monthlyLeaves.forEach(item => {
      const status = String(item.status || '').toUpperCase();
      if (status === 'APPROVED') approved += 1;
      else if (status === 'PENDING') pending += 1;
      else if (status === 'REJECTED') rejected += 1;
    });
    return {
      total: monthlyLeaves.length,
      approved,
      pending,
      rejected,
    };
  }, [monthlyLeaves]);

  const visibleLeaves = monthlyLeaves.slice(0, 3);

  return (
    <AppCard
      padding="lg"
      radius="xl"
      style={styles.cardSurface}
      testID="overview-monthly-leave-card"
      variant="elevated"
    >
      <View style={styles.sectionBody}>
        <OverviewCardHeader
          icon={CalendarDays}
          rightText={monthLabel}
          title="This Month Leave"
        />

        <View style={styles.statsGrid}>
          <OverviewStatTile
            label="Total Requests"
            value={leaveSummary.total}
            valueColor="primaryDark"
            valueTestID="overview-leave-total"
          />
          <OverviewStatTile
            label="Approved"
            value={leaveSummary.approved}
            valueColor="success"
            valueTestID="overview-leave-approved"
          />
          <OverviewStatTile
            label="Pending"
            value={leaveSummary.pending}
            valueColor="warning"
            valueTestID="overview-leave-pending"
          />
          <OverviewStatTile
            label="Rejected"
            value={leaveSummary.rejected}
            valueColor="error"
            valueTestID="overview-leave-rejected"
          />
        </View>

        {visibleLeaves.length === 0 ? (
          <AppText
            color="textSecondary"
            testID="overview-leave-empty"
            variant="bodySmall"
          >
            No leaves applied this month.
          </AppText>
        ) : (
          <View style={styles.leaveListContainer} testID="overview-leave-list">
            {visibleLeaves.map((leave, idx) => (
              <AppListItem
                badge={{
                  label: formatLeaveStatus(leave.status),
                  variant: getLeaveBadgeVariant(leave.status),
                }}
                contentStyle={styles.leaveListItemContent}
                key={leave._id ?? leave.id ?? `${leave.startDate}-${idx}`}
                showDivider={idx < visibleLeaves.length - 1}
                subtitle={`${formatUtcShortDate(leave.startDate)} – ${formatUtcShortDate(leave.endDate)}${leave.totalDays ? ` (${leave.totalDays}d)` : ''}`}
                title={leave.leaveType}
              />
            ))}
          </View>
        )}
      </View>
    </AppCard>
  );
}

export default MonthlyLeaveCard;
