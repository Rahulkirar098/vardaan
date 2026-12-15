import React from 'react';
import { View } from 'react-native';
import { Briefcase, CheckCircle2, XCircle } from 'lucide-react-native';
import { AppStatCard } from '../../../../components/common';
import styles from '../styles';

export interface PositionKpisProps {
  total: number;
  active: number;
  inactive: number;
}

export function PositionKpis({ total, active, inactive }: PositionKpisProps) {
  return (
    <View style={styles.kpiGrid} testID="positions-kpis-grid">
      <View style={styles.kpiItem}>
        <AppStatCard
          accentColor="primary"
          icon={Briefcase}
          label="Total Positions"
          testID="positions-kpi-total"
          value={total}
          variant="compact"
        />
      </View>

      <View style={styles.kpiItem}>
        <AppStatCard
          accentColor="success"
          icon={CheckCircle2}
          label="Active"
          testID="positions-kpi-active"
          value={active}
          variant="compact"
        />
      </View>

      <View style={styles.kpiItem}>
        <AppStatCard
          accentColor="error"
          icon={XCircle}
          label="Inactive"
          testID="positions-kpi-inactive"
          value={inactive}
          variant="compact"
        />
      </View>
    </View>
  );
}
