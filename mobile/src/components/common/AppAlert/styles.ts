import { StyleSheet } from 'react-native';
import { colors, radius, spacing, type ColorToken } from '../../../theme';
import type { AppAlertVariant } from './types';

export const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },
  iconWrapper: {
    paddingTop: 2,
  },
  content: {
    flex: 1,
    minWidth: 0,
    gap: spacing.xs / 2,
  },
  dismissButton: {
    padding: spacing.xs / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export const variantContainerStyles = StyleSheet.create<
  Record<AppAlertVariant, { borderColor: string; backgroundColor: string }>
>({
  error: {
    borderColor: colors.error,
    backgroundColor: colors.surface,
  },
  success: {
    borderColor: colors.success,
    backgroundColor: colors.surface,
  },
  warning: {
    borderColor: colors.warning,
    backgroundColor: colors.surface,
  },
  info: {
    borderColor: colors.info,
    backgroundColor: colors.surface,
  },
});

export const variantTextColors: Record<AppAlertVariant, ColorToken> = {
  error: 'error',
  success: 'success',
  warning: 'warning',
  info: 'info',
};
