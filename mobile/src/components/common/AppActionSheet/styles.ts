import { StyleSheet } from 'react-native';
import { colors, radius, spacing } from '../../../theme';
import { moderateScale } from '../../../utils/scale';

export const styles = StyleSheet.create({
  sheetBody: {
    paddingHorizontal: 0,
    paddingVertical: 0,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    minHeight: moderateScale(52),
  },
  actionRowPressed: {
    backgroundColor: colors.background,
  },
  actionRowDestructivePressed: {
    backgroundColor: colors.errorLight,
  },
  actionRowDisabled: {
    opacity: 0.45,
  },
  actionLabel: {
    flex: 1,
    minWidth: 0,
  },
  cancelFooter: {
    borderRadius: radius.md,
  },
});

export default styles;
