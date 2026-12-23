import React from 'react';
import { View } from 'react-native';
import { CalendarDays } from 'lucide-react-native';
import {
  AppBadge,
  AppCard,
  AppText,
  type AppBadgeVariant,
} from '../../../../components/common';
import { FeatureCardHeader } from '../../../../components/features';
import { MONTHS_LONG } from '../../../../utils';
import styles from '../styles';

export interface LeaveOverviewData {
  pending: number;
  approved: number;
  rejected: number;
  currentlyOnLeave?: number;
  total?: number;
}

export interface LeaveOverviewCardProps {
  data: LeaveOverviewData;
  periodLabel?: string;
}

export function LeaveOverviewCard({
  data,
  periodLabel,
}: LeaveOverviewCardProps) {
  const now = new Date();
  const monthLabel =
    periodLabel || `${MONTHS_LONG[now.getMonth()]} ${now.getFullYear()}`;

  const items: Array<{
    label: string;
    tag: string;
    count: number;
    variant: AppBadgeVariant;
  }> = [
    {
      label: 'Pending requests',
      tag: 'Pending',
      count: data.pending || 0,
      variant: 'warning',
    },
    {
      label: 'Approved requests',
      tag: 'Approved',
      count: data.approved || 0,
      variant: 'success',
    },
    {
      label: 'Rejected requests',
      tag: 'Rejected',
      count: data.rejected || 0,
      variant: 'error',
    },
  ];

  return (
    <AppCard
      padding="lg"
      radius="xl"
      style={styles.cardSurface}
      testID="overview-leave-graph"
      variant="elevated"
    >
      <View style={styles.sectionBody}>
        <FeatureCardHeader
          icon={CalendarDays}
          rightText={monthLabel}
          title="Leave Overview"
        />

        <View style={styles.graphList}>
          {items.map(item => (
            <View key={item.label} style={styles.leaveSummaryRow}>
              <AppText color="textPrimary" variant="bodySmall" weight="semibold">
                {item.label}
              </AppText>
              <View style={styles.leaveSummaryRight}>
                <AppBadge label={item.tag} variant={item.variant} />
                <AppText
                  color="primaryDark"
                  style={styles.leaveSummaryCount}
                  variant="body"
                  weight="bold"
                >
                  {String(item.count)}
                </AppText>
              </View>
            </View>
          ))}
        </View>
      </View>
    </AppCard>
  );
}

export default LeaveOverviewCard;
