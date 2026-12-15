import React from 'react';
import { View } from 'react-native';
import { CheckCircle2, Layers, Users } from 'lucide-react-native';
import { AppStatCard } from '../../../../components/common';
import { colors } from '../../../../theme';
import styles from '../styles';

export interface AccessStatsSummary {
  total: number;
  hrms: number;
  active: number;
}

export interface AccessKpisProps {
  stats: AccessStatsSummary;
}

export function AccessKpis({ stats }: AccessKpisProps) {
  return (
    <View style={styles.kpiGrid}>
      <View style={styles.kpiItem}>
        <AppStatCard
          label="Workforce Accounts"
          value={stats.total}
          icon={Users}
          accentColor={colors.primary}
          testID="access-kpi-total"
        />
      </View>
      <View style={styles.kpiItem}>
        <AppStatCard
          label="HRMS Enabled"
          value={stats.hrms}
          icon={Layers}
          accentColor={colors.info}
          testID="access-kpi-hrms"
        />
      </View>
      <View style={styles.kpiItem}>
        <AppStatCard
          label="Active Users"
          value={stats.active}
          icon={CheckCircle2}
          accentColor={colors.success}
          testID="access-kpi-active"
        />
      </View>
    </View>
  );
}
