import React from 'react';
import { View } from 'react-native';
import { Clock } from 'lucide-react-native';
import { AppCard, AppText } from '../../../../components/common';
import { FeatureCardHeader } from '../../../../components/features';
import { colors } from '../../../../theme';
import styles from '../styles';

export interface AttendanceOverviewData {
  present: number;
  late: number;
  absent: number;
  total: number;
}

export interface AttendanceOverviewCardProps {
  data: AttendanceOverviewData;
  periodLabel?: string;
}

export function AttendanceOverviewCard({
  data,
  periodLabel,
}: AttendanceOverviewCardProps) {
  const present = data.present || 0;
  const late = data.late || 0;
  const absent = data.absent || 0;
  const total = data.total || present + late + absent;

  const segments = [
    { label: 'Present', count: present, color: colors.success },
    { label: 'Half Day', count: late, color: colors.warning },
    { label: 'Absent', count: absent, color: colors.error },
  ];

  return (
    <AppCard
      padding="lg"
      radius="xl"
      style={styles.cardSurface}
      testID="overview-attendance-graph"
      variant="elevated"
    >
      <View style={styles.sectionBody}>
        <FeatureCardHeader
          icon={Clock}
          rightText={periodLabel ? `${periodLabel} · ${total}` : `${total} Recorded`}
          title="Attendance Overview"
        />

        <View style={styles.stackedBarTrack}>
          {total === 0 ? (
            <View style={styles.emptyStackedBar} />
          ) : (
            segments.map(seg =>
              seg.count > 0 ? (
                <View
                  key={seg.label}
                  style={{
                    flex: seg.count,
                    backgroundColor: seg.color,
                  }}
                />
              ) : null,
            )
          )}
        </View>

        <View style={styles.legendGrid}>
          {segments.map(seg => (
            <View key={seg.label} style={styles.legendTile}>
              <View style={styles.legendLeft}>
                <View
                  style={[styles.legendDot, { backgroundColor: seg.color }]}
                />
                <AppText
                  color="textSecondary"
                  variant="bodySmall"
                  weight="medium"
                >
                  {seg.label}
                </AppText>
              </View>
              <AppText color="textPrimary" variant="bodySmall" weight="bold">
                {String(seg.count)}
              </AppText>
            </View>
          ))}
        </View>
      </View>
    </AppCard>
  );
}

export default AttendanceOverviewCard;
