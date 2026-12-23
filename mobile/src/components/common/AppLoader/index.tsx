import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { colors } from '../../../theme';
import { AppText } from '../AppText';
import { styles } from './styles';
import type { AppLoaderProps } from './types';

export function AppLoader({
  label = 'Loading...',
  size = 'small',
  color = colors.primary,
  inline = false,
  style,
  testID,
}: AppLoaderProps) {
  return (
    <View
      style={[
        inline ? styles.inlineContainer : styles.centeredContainer,
        style,
      ]}
      testID={testID}
    >
      <ActivityIndicator color={color} size={size} />
      {label ? (
        <AppText color="textSecondary" variant="bodySmall">
          {label}
        </AppText>
      ) : null}
    </View>
  );
}

export type { AppLoaderProps, AppLoaderSize } from './types';
export default AppLoader;
