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
  infoScreenRoot: {
    flex: 1,
    backgroundColor: colors.background,
  },
  infoScrollContent: {
    flexGrow: 1,
    paddingVertical: spacing.lg,
  },
  infoContainer: {
    width: '100%',
    maxWidth: 680,
    alignSelf: 'center',
    gap: spacing.lg,
  },
  infoHeroHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  infoHeroBadge: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoSectionBadge: {
    width: 34,
    height: 34,
    borderRadius: radius.sm,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoTitleWrap: {
    flex: 1,
    minWidth: 0,
    gap: spacing.xs / 2,
  },
  infoHighlightTile: {
    flexGrow: 1,
    flexBasis: '45%',
    minWidth: STAT_TILE_MIN_WIDTH,
    backgroundColor: colors.background,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: spacing.xs / 2,
  },
  infoBulletList: {
    gap: spacing.sm,
  },
  infoBulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  infoBulletDot: {
    lineHeight: 20,
  },
  infoBulletText: {
    flex: 1,
    lineHeight: 20,
  },
  infoBodyText: {
    lineHeight: 20,
  },
  infoFooterWrap: {
    gap: spacing.sm,
    paddingBottom: spacing.md,
  },
  infoFooterLinks: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  infoFooterLinkButton: {
    paddingVertical: spacing.xs / 2,
  },
  progressTrack: {
    height: 8,
    width: '100%',
    borderRadius: radius.full,
    backgroundColor: colors.primaryLight,
    overflow: 'hidden',
    flexDirection: 'row',
  },
  progressSegment: {
    height: '100%',
  },
});

export default featureStyles;
