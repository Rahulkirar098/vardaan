import React from 'react';
import { AccessibilityInfo, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
  XCircle,
  type LucideIcon,
} from 'lucide-react-native';
import { colors, spacing } from '../../../theme';
import { AppIcon } from '../AppIcon';
import { AppText } from '../AppText';
import { styles, variantColors, variantContainerStyles } from './styles';
import type {
  AppToastContextValue,
  AppToastOptions,
  AppToastProps,
  AppToastProviderProps,
  AppToastType,
} from './types';

const DEFAULT_TOAST_DURATION = 3500;
const DISMISS_HIT_SLOP = { top: 8, bottom: 8, left: 8, right: 8 };

const TOAST_ICONS: Record<AppToastType, LucideIcon> = {
  success: CheckCircle2,
  error: XCircle,
  warning: AlertTriangle,
  info: Info,
};

type ActiveToastState = AppToastOptions & {
  id: number;
};

const AppToastContext = React.createContext<AppToastContextValue | null>(null);

export function AppToast({
  visible,
  type = 'info',
  title,
  message,
  duration = DEFAULT_TOAST_DURATION,
  onDismiss,
  testID,
  style,
  accessibilityLabel,
  ...accessibilityProps
}: AppToastProps) {
  const onDismissRef = React.useRef(onDismiss);
  onDismissRef.current = onDismiss;

  React.useEffect(() => {
    if (!visible) return;

    const announcement = title ? `${title}. ${message}` : message;
    AccessibilityInfo.announceForAccessibility(announcement);

    if (duration <= 0) return;

    const timerId = setTimeout(() => {
      onDismissRef.current?.();
    }, duration);

    return () => {
      clearTimeout(timerId);
    };
  }, [visible, type, title, message, duration]);

  if (!visible) {
    return null;
  }

  return (
    <View
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      accessibilityLabel={
        accessibilityLabel ?? (title ? `${title}. ${message}` : message)
      }
      style={[styles.container, variantContainerStyles[type], style]}
      testID={testID}
      {...accessibilityProps}
    >
      <View style={styles.iconWrapper}>
        <AppIcon
          icon={TOAST_ICONS[type]}
          size="md"
          color={variantColors[type]}
        />
      </View>

      <View style={styles.content}>
        {title ? (
          <AppText variant="bodySmall" weight="semibold" color="textPrimary">
            {title}
          </AppText>
        ) : null}
        <AppText variant="bodySmall" color="textSecondary">
          {message}
        </AppText>
      </View>

      {onDismiss ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Dismiss notification"
          hitSlop={DISMISS_HIT_SLOP}
          onPress={onDismiss}
          style={styles.dismissButton}
          testID={testID ? `${testID}-dismiss` : 'toast-dismiss-button'}
        >
          <AppIcon icon={X} size="sm" color={colors.textSecondary} />
        </Pressable>
      ) : null}
    </View>
  );
}

export function AppToastProvider({ children }: AppToastProviderProps) {
  const insets = useSafeAreaInsets();
  const [toast, setToast] = React.useState<ActiveToastState | null>(null);
  const nextIdRef = React.useRef(0);

  const showToast = React.useCallback((options: AppToastOptions) => {
    nextIdRef.current += 1;
    setToast({
      id: nextIdRef.current,
      ...options,
    });
  }, []);

  const hideToast = React.useCallback(() => {
    setToast(null);
  }, []);

  const contextValue = React.useMemo(
    () => ({ showToast, hideToast }),
    [showToast, hideToast],
  );

  return (
    <AppToastContext.Provider value={contextValue}>
      {children}
      {toast ? (
        <View
          pointerEvents="box-none"
          style={[
            styles.overlay,
            { top: Math.max(insets.top, spacing.md) + spacing.sm },
          ]}
        >
          <AppToast
            key={toast.id}
            visible
            type={toast.type}
            title={toast.title}
            message={toast.message}
            duration={toast.duration}
            onDismiss={hideToast}
            testID="global-toast"
          />
        </View>
      ) : null}
    </AppToastContext.Provider>
  );
}

export function useToast(): AppToastContextValue {
  const context = React.useContext(AppToastContext);
  if (!context) {
    throw new Error('useToast must be used within an AppToastProvider');
  }
  return context;
}

export type {
  AppToastContextValue,
  AppToastOptions,
  AppToastProps,
  AppToastProviderProps,
  AppToastType,
} from './types';
export default AppToast;
