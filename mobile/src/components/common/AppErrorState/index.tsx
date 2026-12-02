import React from 'react';
import { View } from 'react-native';
import { AlertCircle } from 'lucide-react-native';
import { colors } from '../../../theme';
import { AppButton } from '../AppButton';
import { AppIcon } from '../AppIcon';
import { AppText } from '../AppText';
import { styles } from './styles';
import type { AppErrorStateProps } from './types';

export function AppErrorState({
  title,
  message,
  retryLabel = 'Try Again',
  onRetry,
  retrying = false,
  retryDisabled = false,
  icon,
  style,
  testID,
  accessibilityLabel,
  ...accessibilityProps
}: AppErrorStateProps) {
  return (
    <View
      accessibilityRole="alert"
      accessibilityLabel={
        accessibilityLabel ?? (message ? `${title}. ${message}` : title)
      }
      style={[styles.container, style]}
      testID={testID}
      {...accessibilityProps}
    >
      <View style={styles.iconContainer}>
        {icon ?? <AppIcon icon={AlertCircle} size="xl" color={colors.error} />}
      </View>

      <AppText variant="h3" weight="semibold" align="center" color="textPrimary">
        {title}
      </AppText>

      {message ? (
        <AppText variant="bodySmall" align="center" color="textSecondary">
          {message}
        </AppText>
      ) : null}

      {onRetry ? (
        <View style={styles.actionWrapper}>
          <AppButton
            title={retryLabel}
            variant="primary"
            size="medium"
            loading={retrying}
            disabled={retryDisabled}
            onPress={onRetry}
            testID={testID ? `${testID}-retry` : undefined}
          />
        </View>
      ) : null}
    </View>
  );
}

export type { AppErrorStateProps } from './types';
export default AppErrorState;
