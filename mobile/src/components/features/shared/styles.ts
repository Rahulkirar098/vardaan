import { StyleSheet } from 'react-native';
import { colors, radius, spacing } from '../../../theme';
import { clamp, moderateScale } from '../../../utils';

const PAIR_TILE_MIN_WIDTH = clamp(moderateScale(128, 0.3), 112, 160);
const STAT_TILE_MIN_WIDTH = clamp(moderateScale(124, 0.3), 108, 156);

const featureStyles = StyleSheet.create({
  cardSurface: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  cardTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flex: 1,
    minWidth: PAIR_TILE_MIN_WIDTH,
  },
  sectionBody: {
    gap: spacing.md,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  statTile: {
    flexGrow: 1,
    flexBasis: '45%',
    minWidth: STAT_TILE_MIN_WIDTH,
    backgroundColor: colors.background,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: spacing.xs,
  },
  footerSummaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  rosterTitle: {
    color: colors.primaryDark,
  },
  rosterMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  rosterMetaText: {
    flex: 1,
    minWidth: 0,
  },
  leaveListContainer: {
    borderRadius: radius.md,
    backgroundColor: colors.background,
    overflow: 'hidden',
  },
  leaveListItemContent: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
});

export default featureStyles;
