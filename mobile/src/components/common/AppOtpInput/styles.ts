import { StyleSheet } from 'react-native';
import { colors, radius, sizing, spacing, typography } from '../../../theme';
import { moderateScale } from '../../../utils/scale';

export const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    gap: spacing.xs,
  },
  cellsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  cell: {
    flex: 1,
    maxWidth: moderateScale(52),
    height: sizing.inputHeight,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    textAlign: 'center',
    fontSize: typography.h3.fontSize,
    fontWeight: '700',
    color: colors.textPrimary,
    paddingVertical: 0,
    paddingHorizontal: 0,
  },
  cellFocused: {
    borderColor: colors.primary,
  },
  cellFilled: {
    borderColor: colors.primaryLight,
    backgroundColor: colors.surfaceGreen,
  },
  cellError: {
    borderColor: colors.error,
  },
  cellDisabled: {
    backgroundColor: colors.background,
    borderColor: colors.border,
    color: colors.textDisabled,
  },
  feedbackText: {
    marginTop: spacing.xs / 2,
  },
});

export default styles;
