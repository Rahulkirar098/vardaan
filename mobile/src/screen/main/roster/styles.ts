import { StyleSheet } from 'react-native';
import { colors, glassColors, glassPresets, radius, spacing } from '../../../theme';
import { clamp, moderateScale } from '../../../utils';

const CONTENT_MAX_WIDTH = 680;
const PAIR_MIN_WIDTH = clamp(moderateScale(128, 0.3), 112, 160);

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
    ...glassPresets.card,
  },
  sectionBody: {
    gap: spacing.md,
  },
  rowBetweenWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  rowStartCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flex: 1,
    minWidth: 0,
  },
  flexText: {
    flex: 1,
    minWidth: 0,
    gap: spacing.xs / 2,
  },
  tabsContainer: {
    ...glassPresets.tabsContainer,
    padding: spacing.xs,
  },
  subTabsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  listStack: {
    gap: spacing.md,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.xs,
  },
  actionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.sm,
  },
  horizontalScrollContent: {
    gap: spacing.sm,
    paddingVertical: spacing.xs / 2,
  },
  rosterPill: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    ...glassPresets.pill,
    gap: 2,
  },
  rosterPillActive: {
    ...glassPresets.pillActive,
  },
  datePill: {
    minWidth: moderateScale(58, 0.3),
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    ...glassPresets.pill,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  datePillActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  dutyAreaHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: glassColors.border,
    gap: spacing.sm,
  },
  shiftBox: {
    ...glassPresets.panel,
    padding: spacing.sm,
    gap: spacing.sm,
  },
  shiftHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  assignmentPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    ...glassPresets.pill,
    padding: spacing.sm,
  },
  assignmentOverridePill: {
    borderColor: colors.warning,
    backgroundColor: colors.warningLight,
  },
  nextDutyCard: {
    borderWidth: 1,
    borderColor: colors.info,
    backgroundColor: colors.infoLight,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: spacing.xs,
  },
  selectedDateBox: {
    ...glassPresets.panel,
    padding: spacing.md,
    gap: spacing.sm,
  },
  builderBox: {
    ...glassPresets.panel,
    padding: spacing.sm,
    gap: spacing.sm,
  },
  pairRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  pairItem: {
    flex: 1,
    minWidth: PAIR_MIN_WIDTH,
  },
  chipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  selectableChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    ...glassPresets.pill,
  },
  selectableChipActive: {
    ...glassPresets.pillActive,
  },
  commentItem: {
    ...glassPresets.tile,
    padding: spacing.sm,
    gap: spacing.xs,
  },
  dividerRow: {
    paddingTop: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: glassColors.border,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  skeletonWrap: {
    gap: spacing.md,
  },
});

export default styles;
