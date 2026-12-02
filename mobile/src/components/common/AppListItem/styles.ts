import { StyleSheet } from 'react-native';
import { colors, radius, spacing } from '../../../theme';
import { moderateScale } from '../../../utils/scale';

export const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    gap: spacing.md,
    minHeight: moderateScale(56),
  },
  pressed: {
    backgroundColor: colors.background,
  },
  disabled: {
    opacity: 0.5,
  },
  leadingContainer: {
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBadge: {
    width: moderateScale(40),
    height: moderateScale(40),
    borderRadius: radius.md,
    backgroundColor: colors.surfaceGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textContainer: {
    flex: 1,
    minWidth: 0,
    gap: spacing.xs / 2,
  },
  trailingContainer: {
    flexShrink: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
});

export default styles;
