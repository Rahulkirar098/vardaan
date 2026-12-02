import { StyleSheet } from 'react-native';
import { colors, radius, spacing, type ColorToken } from '../../../theme';
import type { AppBadgeVariant } from './types';

export const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderRadius: radius.full,
    borderWidth: 1,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs / 2,
    gap: spacing.xs,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: radius.full,
  },
});

export const variantContainerStyles = StyleSheet.create<
  Record<AppBadgeVariant, { backgroundColor: string; borderColor: string }>
>({
  success: {
    backgroundColor: colors.primaryLight,
    borderColor: colors.success,
  },
  error: {
    backgroundColor: colors.surface,
    borderColor: colors.error,
  },
  warning: {
    backgroundColor: colors.surface,
    borderColor: colors.warning,
  },
  info: {
    backgroundColor: colors.surface,
    borderColor: colors.info,
  },
  neutral: {
    backgroundColor: colors.background,
    borderColor: colors.border,
  },
});

export const variantTextColors: Record<AppBadgeVariant, ColorToken> = {
  success: 'primaryDark',
  error: 'error',
  warning: 'warning',
  info: 'info',
  neutral: 'textSecondary',
};
