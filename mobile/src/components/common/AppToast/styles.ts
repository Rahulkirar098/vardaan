import { StyleSheet } from 'react-native';
import {
  colors,
  radius,
  shadows,
  spacing,
} from '../../../theme';
import type { AppToastType } from './types';

export const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: spacing.lg,
    right: spacing.lg,
    zIndex: 1000,
  },
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderLeftWidth: 4,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    gap: spacing.sm,
    ...shadows.md,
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
    padding: spacing.xs,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export const variantContainerStyles = StyleSheet.create<
  Record<AppToastType, { borderLeftColor: string; backgroundColor: string }>
>({
  success: {
    borderLeftColor: colors.success,
    backgroundColor: colors.surfaceGreen,
  },
  error: {
    borderLeftColor: colors.error,
    backgroundColor: colors.surface,
  },
  warning: {
    borderLeftColor: colors.warning,
    backgroundColor: colors.surface,
  },
  info: {
    borderLeftColor: colors.info,
    backgroundColor: colors.surface,
  },
});

export const variantColors: Record<AppToastType, string> = {
  success: colors.success,
  error: colors.error,
  warning: colors.warning,
  info: colors.info,
};
