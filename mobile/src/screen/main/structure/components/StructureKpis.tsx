import React from 'react';
import { View } from 'react-native';
import { CheckCircle2, DoorOpen, Layers } from 'lucide-react-native';
import { AppStatCard } from '../../../../components/common';
import styles from '../styles';

export interface StructureKpisProps {
  totalFloors: number;
  totalRooms: number;
  activeRooms: number;
}

export function StructureKpis({
  totalFloors,
  totalRooms,
  activeRooms,
}: StructureKpisProps) {
  return (
    <View style={styles.kpiGrid} testID="structure-kpis-grid">
      <View style={styles.kpiItem}>
        <AppStatCard
          accentColor="primary"
          icon={Layers}
          label="Total Floors"
          testID="structure-kpi-floors"
          value={totalFloors}
          variant="compact"
        />
      </View>

      <View style={styles.kpiItem}>
        <AppStatCard
          accentColor="info"
          icon={DoorOpen}
          label="Total Rooms"
          testID="structure-kpi-rooms"
          value={totalRooms}
          variant="compact"
        />
      </View>

      <View style={styles.kpiItem}>
        <AppStatCard
          accentColor="success"
          icon={CheckCircle2}
          label="Active Rooms"
          testID="structure-kpi-active-rooms"
          value={activeRooms}
          variant="compact"
        />
      </View>
    </View>
  );
}
