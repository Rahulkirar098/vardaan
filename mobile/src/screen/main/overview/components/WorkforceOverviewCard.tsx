import React from 'react';
import { View } from 'react-native';
import { Users } from 'lucide-react-native';
import { AppCard, AppText } from '../../../../components/common';
import { FeatureCardHeader } from '../../../../components/features';
import { colors } from '../../../../theme';
import styles from '../styles';

export interface WorkforcePositionCount {
  position: string;
  count: number;
}

export interface WorkforceOverviewCardProps {
  data: readonly WorkforcePositionCount[];
}

const BAR_COLORS = [
  colors.primary,
  colors.info,
  colors.success,
  colors.warning,
  colors.primaryBright,
] as const;

export function WorkforceOverviewCard({ data }: WorkforceOverviewCardProps) {
  const maxCount = React.useMemo(() => {
    if (data.length === 0) {
      return 1;
    }
    return Math.max(...data.map(item => item.count), 1);
  }, [data]);

  return (
    <AppCard
      padding="lg"
      radius="xl"
      style={styles.cardSurface}
      testID="overview-workforce-graph"
      variant="elevated"
    >
      <View style={styles.sectionBody}>
        <FeatureCardHeader
          icon={Users}
          rightText="By Position"
          title="Workforce Overview"
        />

        {data.length === 0 ? (
          <AppText color="textSecondary" variant="bodySmall">
            No employee workforce data available.
          </AppText>
        ) : (
          <View style={styles.graphList}>
            {data.map((item, idx) => {
              const pct = Math.max(
                4,
                Math.round((item.count / maxCount) * 100),
              );
              const barColor = BAR_COLORS[idx % BAR_COLORS.length];

              return (
                <View key={`${item.position}-${idx}`} style={styles.barItem}>
                  <View style={styles.barHeaderRow}>
                    <AppText
                      color="textPrimary"
                      numberOfLines={1}
                      style={styles.barLabel}
                      variant="bodySmall"
                      weight="semibold"
                    >
                      {item.position}
                    </AppText>
                    <AppText
                      color="primaryDark"
                      variant="bodySmall"
                      weight="bold"
                    >
                      {String(item.count)}
                    </AppText>
                  </View>
                  <View style={styles.barTrack}>
                    <View
                      style={[
                        styles.barFill,
                        { width: `${pct}%`, backgroundColor: barColor },
                      ]}
                    />
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </View>
    </AppCard>
  );
}

export default WorkforceOverviewCard;
