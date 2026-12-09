import { StyleSheet } from 'react-native';
import { colors, radius, sizing, spacing } from '../../../theme';
import { clamp, moderateScale } from '../../../utils/scale';

const CELL_MIN_HEIGHT = clamp(moderateScale(44, 0.25), 40, 56);
const DOT_SIZE = clamp(moderateScale(7, 0.25), 6, 8);

export const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  body: {
    gap: spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  navGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    flex: 1,
    minWidth: 0,
  },
  monthLabel: {
    color: colors.primaryDark,
    flexShrink: 1,
  },
  navButton: {
    minWidth: sizing.buttonSm,
    minHeight: sizing.buttonSm,
  },
  weekRow: {
    flexDirection: 'row',
  },
  weekDayCell: {
    width: '14.2857%',
    alignItems: 'center',
    paddingVertical: spacing.xs,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCellWrapper: {
    width: '14.2857%',
    padding: spacing.xs / 2,
  },
  dayCell: {
    minHeight: CELL_MIN_HEIGHT,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs / 2,
    paddingVertical: spacing.xs,
  },
  dayCellOutside: {
    backgroundColor: colors.background,
    opacity: 0.45,
  },
  dayCellToday: {
    borderColor: colors.info,
    borderWidth: 1.5,
  },
  dayCellSelected: {
    backgroundColor: colors.primaryLight,
    borderColor: colors.info,
    borderWidth: 2,
  },
  dayCellPressed: {
    opacity: 0.85,
  },
  statusDot: {
    width: DOT_SIZE,
    height: DOT_SIZE,
    borderRadius: radius.full,
  },
  dotPlaceholder: {
    height: DOT_SIZE,
  },
  legendRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    paddingTop: spacing.xs,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  legendDot: {
    width: DOT_SIZE,
    height: DOT_SIZE,
    borderRadius: radius.full,
  },
});

export default styles;
