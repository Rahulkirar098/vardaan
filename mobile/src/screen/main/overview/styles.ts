import { StyleSheet } from 'react-native';
import { colors, radius, spacing } from '../../../theme';
import { clamp, moderateScale } from '../../../utils';

const CONTENT_MAX_WIDTH = 680;
const PAIR_TILE_MIN_WIDTH = clamp(moderateScale(128, 0.3), 112, 160);
const STAT_TILE_MIN_WIDTH = clamp(moderateScale(132, 0.3), 118, 172);

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
    paddingVertical: spacing.lg,
  },
  content: {
    width: '100%',
    maxWidth: CONTENT_MAX_WIDTH,
    alignSelf: 'center',
    gap: spacing.lg,
  },
  cardSurface: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  welcomeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  welcomeTextGroup: {
    flex: 1,
    minWidth: PAIR_TILE_MIN_WIDTH,
    gap: spacing.xs,
  },
  welcomeSubtitle: {
    flexShrink: 1,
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
  quickActionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  quickActionButton: {
    flexGrow: 1,
    minWidth: PAIR_TILE_MIN_WIDTH,
  },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  kpiItem: {
    flexGrow: 1,
    flexBasis: '45%',
    minWidth: STAT_TILE_MIN_WIDTH,
  },
  graphList: {
    gap: spacing.md,
  },
  barItem: {
    gap: spacing.xs,
  },
  barHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  barLabel: {
    flex: 1,
    minWidth: 0,
  },
  barTrack: {
    height: 8,
    borderRadius: radius.full,
    backgroundColor: colors.background,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: radius.full,
  },
  stackedBarTrack: {
    flexDirection: 'row',
    height: 12,
    borderRadius: radius.full,
    backgroundColor: colors.background,
    overflow: 'hidden',
  },
  emptyStackedBar: {
    flex: 1,
    backgroundColor: colors.border,
  },
  legendGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  legendTile: {
    flexGrow: 1,
    flexBasis: '45%',
    minWidth: PAIR_TILE_MIN_WIDTH,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.xs,
    backgroundColor: colors.background,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  legendLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: radius.full,
  },
  leaveSummaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    backgroundColor: colors.surfaceGreen,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  leaveSummaryRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  leaveSummaryCount: {
    minWidth: 20,
    textAlign: 'right',
  },
  hospitalItemCard: {
    backgroundColor: colors.background,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: spacing.xs,
  },
  hospitalItemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  hospitalNameGroup: {
    flex: 1,
    minWidth: PAIR_TILE_MIN_WIDTH,
    gap: 2,
  },
  actionContainer: {
    alignItems: 'flex-start',
  },
  skeletonStack: {
    gap: spacing.md,
  },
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
  leaveListContainer: {
    borderRadius: radius.md,
    backgroundColor: colors.background,
    overflow: 'hidden',
  },
  leaveListItemContent: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  sectionLabel: {
    letterSpacing: 0.6,
  },
  queueEmptyBox: {
    backgroundColor: colors.background,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  queueList: {
    gap: spacing.sm,
  },
  queueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    backgroundColor: colors.background,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  queueRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flex: 1,
    minWidth: 0,
  },
  queueBadgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    flexShrink: 0,
  },
});

export default styles;
