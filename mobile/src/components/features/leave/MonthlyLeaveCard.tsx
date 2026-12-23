import React from 'react';
import { View } from 'react-native';
import { CalendarDays } from 'lucide-react-native';
import {
  AppCard,
  AppListItem,
  AppText,
  type AppBadgeVariant,
} from '../../common';
import type { LeaveRecord } from '../../../services/api';
import { formatUtcShortDate, getCalendarDateKey, pad2 } from '../../../utils';
import {
  FeatureCardHeader,
  FeatureStatTile,
  featureStyles,
} from '../shared';

const LEAVE_TYPE_LABELS: Record<string, string> = {
  CASUAL: 'Casual Leave',
  SICK: 'Sick Leave',
  ANNUAL: 'Annual Leave',
  EMERGENCY: 'Emergency Leave',
  UNPAID: 'Unpaid Leave',
};

function formatLeaveTypeLabel(leaveType?: string | null): string {
  const key = String(leaveType ?? '').trim().toUpperCase();
  return LEAVE_TYPE_LABELS[key] || leaveType || 'Leave';
}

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
  testIDPrefix?: string;
}

export function MonthlyLeaveCard({
  monthLabel,
  currentMonth,
  currentYear,
  leaves,
  testIDPrefix = 'overview',
}: MonthlyLeaveCardProps) {
  const monthlyLeaves = React.useMemo(() => {
    const mm = pad2(currentMonth);
    const lastDay = new Date(Date.UTC(currentYear, currentMonth, 0)).getUTCDate();
    const monthStartKey = `${currentYear}-${mm}-01`;
    const monthEndKey = `${currentYear}-${mm}-${pad2(lastDay)}`;

    return leaves.filter(leave => {
      const startKey = getCalendarDateKey(leave.startDate);
      const endKey = getCalendarDateKey(leave.endDate || leave.startDate);
      if (!startKey || !endKey) {
        return false;
      }
      return startKey <= monthEndKey && endKey >= monthStartKey;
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
      style={featureStyles.cardSurface}
      testID={`${testIDPrefix}-monthly-leave-card`}
      variant="elevated"
    >
      <View style={featureStyles.sectionBody}>
        <FeatureCardHeader
          icon={CalendarDays}
          rightText={monthLabel}
          title="This Month Leave"
        />

        <View style={featureStyles.statsGrid}>
          <FeatureStatTile
            label="Total Requests"
            value={leaveSummary.total}
            valueColor="primaryDark"
            valueTestID={`${testIDPrefix}-leave-total`}
          />
          <FeatureStatTile
            label="Approved"
            value={leaveSummary.approved}
            valueColor="success"
            valueTestID={`${testIDPrefix}-leave-approved`}
          />
          <FeatureStatTile
            label="Pending"
            value={leaveSummary.pending}
            valueColor="warning"
            valueTestID={`${testIDPrefix}-leave-pending`}
          />
          <FeatureStatTile
            label="Rejected"
            value={leaveSummary.rejected}
            valueColor="error"
            valueTestID={`${testIDPrefix}-leave-rejected`}
          />
        </View>

        {visibleLeaves.length === 0 ? (
          <AppText
            color="textSecondary"
            testID={`${testIDPrefix}-leave-empty`}
            variant="bodySmall"
          >
            No leaves applied this month.
          </AppText>
        ) : (
          <View
            style={featureStyles.leaveListContainer}
            testID={`${testIDPrefix}-leave-list`}
          >
            {visibleLeaves.map((leave, idx) => (
              <AppListItem
                badge={{
                  label: formatLeaveStatus(leave.status),
                  variant: getLeaveBadgeVariant(leave.status),
                }}
                contentStyle={featureStyles.leaveListItemContent}
                key={leave._id ?? leave.id ?? `${leave.startDate}-${idx}`}
                showDivider={idx < visibleLeaves.length - 1}
                subtitle={`${formatUtcShortDate(leave.startDate)} – ${formatUtcShortDate(leave.endDate)}${leave.totalDays ? ` (${leave.totalDays}d)` : ''}`}
                title={formatLeaveTypeLabel(leave.leaveType)}
              />
            ))}
            {monthlyLeaves.length > visibleLeaves.length ? (
              <AppText color="textSecondary" variant="caption">
                {`+${monthlyLeaves.length - visibleLeaves.length} more leave${monthlyLeaves.length - visibleLeaves.length === 1 ? '' : 's'} this month`}
              </AppText>
            ) : null}
          </View>
        )}
      </View>
    </AppCard>
  );
}

export default MonthlyLeaveCard;
