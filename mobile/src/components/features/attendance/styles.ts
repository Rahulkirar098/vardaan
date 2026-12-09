import { StyleSheet } from 'react-native';
import { colors, radius, spacing } from '../../../theme';
import { clamp, moderateScale } from '../../../utils';

const PAIR_TILE_MIN_WIDTH = clamp(moderateScale(128, 0.3), 112, 160);

const styles = StyleSheet.create({
  timerPanel: {
    backgroundColor: colors.background,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.primaryLight,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
    gap: spacing.xs,
  },
  timerValue: {
    color: colors.primaryDark,
    letterSpacing: 1,
    textAlign: 'center',
  },
  timePairRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  timeBox: {
    flexGrow: 1,
    flexBasis: '44%',
    minWidth: PAIR_TILE_MIN_WIDTH,
    backgroundColor: colors.background,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: spacing.xs,
  },
});

export default styles;
