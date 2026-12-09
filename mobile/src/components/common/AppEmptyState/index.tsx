import React from 'react';
import { View } from 'react-native';
import { AppButton } from '../AppButton';
import { AppText } from '../AppText';
import { styles } from './styles';
import type { AppEmptyStateProps } from './types';

export function AppEmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  centered = true,
  style,
  testID,
  accessibilityLabel,
  ...accessibilityProps
}: AppEmptyStateProps) {
  const align = centered ? 'center' : 'left';

  return (
    <View
      accessibilityLabel={
        accessibilityLabel ??
        (description ? `${title}. ${description}` : title)
      }
      style={[
        styles.container,
        centered ? styles.centered : styles.leftAligned,
        style,
      ]}
      testID={testID}
      {...accessibilityProps}
    >
      {icon ? <View style={styles.iconContainer}>{icon}</View> : null}

      <AppText variant="h3" weight="semibold" align={align} color="textPrimary">
        {title}
      </AppText>

      {description ? (
        <AppText variant="bodySmall" align={align} color="textSecondary">
          {description}
        </AppText>
      ) : null}

      {actionLabel && onAction ? (
        <View style={styles.actionWrapper}>
          <AppButton
            title={actionLabel}
            variant="primary"
            size="medium"
            onPress={onAction}
            testID={testID ? `${testID}-action` : undefined}
          />
        </View>
      ) : null}
    </View>
  );
}

export type { AppEmptyStateProps } from './types';
export default AppEmptyState;
