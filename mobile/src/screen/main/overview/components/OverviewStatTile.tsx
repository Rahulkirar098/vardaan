import React from 'react';
import { View } from 'react-native';
import { AppText } from '../../../../components/common';
import type { ColorToken } from '../../../../theme';
import styles from '../styles';

export interface OverviewStatTileProps {
  label: string;
  value: number | string;
  valueColor?: ColorToken;
  valueTestID?: string;
}

export function OverviewStatTile({
  label,
  value,
  valueColor = 'primaryDark',
  valueTestID,
}: OverviewStatTileProps) {
  return (
    <View style={styles.statTile}>
      <AppText color="textSecondary" variant="caption">
        {label}
      </AppText>
      <AppText
        color={valueColor}
        testID={valueTestID}
        variant="h3"
        weight="bold"
      >
        {String(value)}
      </AppText>
    </View>
  );
}

export default OverviewStatTile;
