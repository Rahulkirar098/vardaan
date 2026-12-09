import { StyleSheet } from 'react-native';
import { colors, radius, sizing, spacing } from '../../../theme';
import type { AppCheckboxSize } from './types';

export const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    minHeight: sizing.buttonSm,
    gap: spacing.sm,
  },
  box: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    marginTop: 2,
  },
  boxChecked: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  boxError: {
    borderColor: colors.error,
  },
  boxDisabled: {
    backgroundColor: colors.background,
    borderColor: colors.border,
  },
  boxCheckedDisabled: {
    backgroundColor: colors.textDisabled,
    borderColor: colors.textDisabled,
  },
  textContainer: {
    flex: 1,
    minWidth: 0,
    gap: spacing.xs / 2,
  },
  errorText: {
    marginTop: spacing.xs,
  },
});

export const sizeStyles = StyleSheet.create<
  Record<AppCheckboxSize, { width: number; height: number; borderRadius: number }>
>({
  small: {
    width: 18,
    height: 18,
    borderRadius: radius.xs,
  },
  medium: {
    width: 22,
    height: 22,
    borderRadius: radius.xs,
  },
  large: {
    width: 26,
    height: 26,
    borderRadius: radius.sm,
  },
});
