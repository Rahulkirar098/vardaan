import { StyleSheet } from 'react-native';
import { colors, radius, spacing } from '../../../theme';
import { clamp, moderateScale } from '../../../utils';

const CONTENT_MAX_WIDTH = 680;
const KPI_MIN_WIDTH = clamp(moderateScale(140, 0.3), 126, 176);
const PAIR_MIN_WIDTH = clamp(moderateScale(136, 0.3), 120, 172);
const TIME_PICKER_MIN_WIDTH = clamp(moderateScale(120, 0.3), 108, 160);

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
  flexText: {
    flex: 1,
    minWidth: PAIR_MIN_WIDTH,
    gap: spacing.xs / 2,
  },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  kpiItem: {
    flexGrow: 1,
    flexBasis: '30%',
    minWidth: KPI_MIN_WIDTH,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  pairGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  pairTile: {
    flexGrow: 1,
    flexBasis: '44%',
    minWidth: PAIR_MIN_WIDTH,
    backgroundColor: colors.background,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: spacing.xs / 2,
  },
  scheduleSummaryTile: {
    backgroundColor: colors.background,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: spacing.xs / 2,
  },
  actionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: spacing.sm,
    paddingTop: spacing.xs,
  },
  optionCard: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    padding: spacing.md,
  },
  optionCardSelected: {
    borderColor: colors.info,
    backgroundColor: colors.infoLight,
  },
  infoNoticeBox: {
    borderWidth: 1,
    borderColor: colors.info,
    borderRadius: radius.md,
    backgroundColor: colors.infoLight,
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  scheduleContainer: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.background,
    padding: spacing.md,
    gap: spacing.sm,
  },
  scheduleDayCard: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    padding: spacing.sm,
    gap: spacing.sm,
  },
  scheduleDayCardOff: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.background,
    padding: spacing.sm,
  },
  scheduleTimeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  scheduleTimeWrap: {
    flex: 1,
    minWidth: TIME_PICKER_MIN_WIDTH,
  },
  modalFormBody: {
    gap: spacing.md,
  },
  modalSectionHeader: {
    gap: spacing.xs / 2,
  },
  modalFooter: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    gap: spacing.sm,
  },
  skeletonStack: {
    gap: spacing.md,
  },
});

export default styles;
