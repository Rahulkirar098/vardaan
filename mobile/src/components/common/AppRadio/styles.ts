import { StyleSheet } from 'react-native';
import { colors, radius, sizing, spacing } from '../../../theme';

export const styles = StyleSheet.create({
  group: {
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    minHeight: sizing.buttonSm,
    gap: spacing.sm,
  },
  outerCircle: {
    width: 22,
    height: 22,
    borderRadius: radius.full,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  outerCircleSelected: {
    borderColor: colors.primary,
  },
  outerCircleDisabled: {
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  innerDot: {
    width: 10,
    height: 10,
    borderRadius: radius.full,
    backgroundColor: colors.primary,
  },
  innerDotDisabled: {
    backgroundColor: colors.textDisabled,
  },
  textContainer: {
    flex: 1,
    minWidth: 0,
    gap: spacing.xs / 2,
  },
});
