import React from 'react';
import { Pressable, View } from 'react-native';
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
  XCircle,
  type LucideIcon,
} from 'lucide-react-native';
import { colors } from '../../../theme';
import { AppIcon } from '../AppIcon';
import { AppText } from '../AppText';
import {
  styles,
  variantContainerStyles,
  variantTextColors,
} from './styles';
import type { AppAlertProps, AppAlertVariant } from './types';

const DISMISS_HIT_SLOP = { top: 8, bottom: 8, left: 8, right: 8 };

const ALERT_ICONS: Record<AppAlertVariant, LucideIcon> = {
  error: XCircle,
  success: CheckCircle2,
  warning: AlertTriangle,
  info: Info,
};

/**
 * Persistent inline banner for form/screen feedback (`error`, `success`,
 * `warning`, `info`), complementing floating transient `AppToast` overlays.
 */
export function AppAlert({
  message,
  title,
  variant = 'info',
  visible = true,
  showIcon = false,
  icon,
  onDismiss,
  testID,
  style,
  accessibilityLabel,
  ...accessibilityProps
}: AppAlertProps) {
  const trimmedMessage = message?.trim();
  if (!visible || !trimmedMessage) {
    return null;
  }

  const textColor = variantTextColors[variant];

  return (
    <View
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      accessibilityLabel={
        accessibilityLabel ??
        (title ? `${title}. ${trimmedMessage}` : trimmedMessage)
      }
      style={[styles.container, variantContainerStyles[variant], style]}
      testID={testID}
      {...accessibilityProps}
    >
      {icon || showIcon ? (
        <View style={styles.iconWrapper}>
          {icon ?? (
            <AppIcon
              icon={ALERT_ICONS[variant]}
              size="sm"
              color={colors[textColor]}
            />
          )}
        </View>
      ) : null}

      <View style={styles.content}>
        {title ? (
          <AppText variant="bodySmall" weight="semibold" color={textColor}>
            {title}
          </AppText>
        ) : null}
        <AppText variant="bodySmall" weight="medium" color={textColor}>
          {trimmedMessage}
        </AppText>
      </View>

      {onDismiss ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Dismiss alert"
          hitSlop={DISMISS_HIT_SLOP}
          onPress={onDismiss}
          style={styles.dismissButton}
          testID={testID ? `${testID}-dismiss` : 'alert-dismiss-button'}
        >
          <AppIcon icon={X} size="sm" color={colors.textSecondary} />
        </Pressable>
      ) : null}
    </View>
  );
}

export type { AppAlertProps, AppAlertVariant } from './types';
export default AppAlert;
