import React from 'react';
import { View } from 'react-native';
import { AppText } from '../../common';
import type { ColorToken } from '../../../theme';
import featureStyles from './styles';

export interface FeatureStatTileProps {
  label: string;
  value: number | string;
  valueColor?: ColorToken;
  valueTestID?: string;
}

export function FeatureStatTile({
  label,
  value,
  valueColor = 'primaryDark',
  valueTestID,
}: FeatureStatTileProps) {
  return (
    <View style={featureStyles.statTile}>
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

export default FeatureStatTile;
