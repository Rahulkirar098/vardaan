import React from 'react';
import { View } from 'react-native';
import {
  CheckCircle2,
  Clock,
  Users,
  XCircle,
} from 'lucide-react-native';
import { AppStatCard } from '../../../../components/common';
import type { LeaveStatsData } from '../../../../services/api';
import styles from '../styles';

export interface LeaveKpisProps {
  stats: LeaveStatsData;
}

export function LeaveKpis({ stats }: LeaveKpisProps) {
  return (
    <View style={styles.kpiGrid} testID="leave-kpis-grid">
      <View style={styles.kpiItem}>
        <AppStatCard
          accentColor="warning"
          icon={Clock}
          label="Pending Requests"
          testID="leave-kpi-pending"
          value={stats.pending}
          variant="compact"
        />
      </View>

      <View style={styles.kpiItem}>
        <AppStatCard
          accentColor="success"
          icon={CheckCircle2}
          label="Approved Leaves"
          testID="leave-kpi-approved"
          value={stats.approved}
          variant="compact"
        />
      </View>

      <View style={styles.kpiItem}>
        <AppStatCard
          accentColor="error"
          icon={XCircle}
          label="Rejected Leaves"
          subtitle={
            (stats.cancelled ?? 0) > 0
              ? `${stats.cancelled} cancelled`
              : undefined
          }
          testID="leave-kpi-rejected"
          value={stats.rejected}
          variant="compact"
        />
      </View>

      <View style={styles.kpiItem}>
        <AppStatCard
          accentColor="info"
          icon={Users}
          label="Currently On Leave"
          testID="leave-kpi-on-leave"
          value={stats.currentlyOnLeave}
          variant="compact"
        />
      </View>
    </View>
  );
}
