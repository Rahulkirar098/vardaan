import React from 'react';
import { View } from 'react-native';
import { CheckCircle2, Mail, UserX, Users } from 'lucide-react-native';
import { AppStatCard } from '../../../../components/common';
import type { EmployeeStatsData } from '../../../../services/api';
import styles from '../styles';

export interface EmployeeKpisProps {
  stats: EmployeeStatsData;
  pendingInvitationsCount: number;
}

export function EmployeeKpis({
  stats,
  pendingInvitationsCount,
}: EmployeeKpisProps) {
  return (
    <View style={styles.kpiGrid} testID="employees-kpis-grid">
      <View style={styles.kpiItem}>
        <AppStatCard
          accentColor="primary"
          icon={Users}
          label="Total Employees"
          testID="employees-kpi-total"
          value={stats.total}
          variant="compact"
        />
      </View>

      <View style={styles.kpiItem}>
        <AppStatCard
          accentColor="success"
          icon={CheckCircle2}
          label="Active"
          testID="employees-kpi-active"
          value={stats.active}
          variant="compact"
        />
      </View>

      <View style={styles.kpiItem}>
        <AppStatCard
          accentColor="error"
          icon={UserX}
          label="Inactive"
          testID="employees-kpi-inactive"
          value={stats.inactive}
          variant="compact"
        />
      </View>

      <View style={styles.kpiItem}>
        <AppStatCard
          accentColor="warning"
          icon={Mail}
          label="Pending Invitations"
          testID="employees-kpi-invitations"
          value={stats.pendingInvitations ?? pendingInvitationsCount}
          variant="compact"
        />
      </View>
    </View>
  );
}
