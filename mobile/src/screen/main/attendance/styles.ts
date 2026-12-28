import { StyleSheet } from 'react-native';
import { colors, glassColors, glassPresets, radius, spacing } from '../../../theme';
import { clamp, moderateScale } from '../../../utils';

const CONTENT_MAX_WIDTH = 680;
const KPI_MIN_WIDTH = clamp(moderateScale(140, 0.3), 126, 176);
const PAIR_MIN_WIDTH = clamp(moderateScale(128, 0.3), 112, 160);
const FILTER_DATE_MIN_WIDTH = clamp(moderateScale(170, 0.3), 148, 220);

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
    minWidth: PAIR_MIN_WIDTH,
  },
  flexText: {
    flex: 1,
    minWidth: 0,
    gap: spacing.xs / 2,
  },
  tabsContainer: {
    ...glassPresets.tabsContainer,
  },
  subTabsContainer: {
    ...glassPresets.subTabsContainer,
  },
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-end',
    gap: spacing.sm,
  },
  filterPickerWrap: {
    flex: 1,
    minWidth: FILTER_DATE_MIN_WIDTH,
  },
  monthFilterWrap: {
    flex: 1,
    minWidth: PAIR_MIN_WIDTH,
  },
  yearFilterWrap: {
    minWidth: 100,
  },
  summaryBadgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  detailPanel: {
    ...glassPresets.panel,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    gap: spacing.sm,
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
    ...glassPresets.tile,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: spacing.xs / 2,
  },
  compactCardBody: {
    gap: spacing.sm + 2,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  cardIdentityGroup: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  metricsBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.md,
    backgroundColor: glassColors.surfaceSubtle,
    borderWidth: 1,
    borderColor: glassColors.border,
    paddingVertical: spacing.sm,
  },
  metricCol: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 0,
    minWidth: 0,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xs,
    gap: 2,
  },
  metricLabel: {
    fontSize: 10,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  metricDivider: {
    width: 1,
    height: 28,
    backgroundColor: glassColors.border,
  },
  notesPill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs + 1,
    borderRadius: radius.sm,
    backgroundColor: glassColors.surfaceSubtle,
    borderWidth: 1,
    borderColor: glassColors.border,
  },
  datePillHeader: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderWidth: 1,
    borderColor: glassColors.border,
    backgroundColor: glassColors.pinkTint,
  },
  datePillHeaderAlt: {
    backgroundColor: glassColors.canvasSky,
  },
  loggedSummaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  loggedSummaryLabel: {
    fontSize: 10.5,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  overviewWrap: {
    gap: spacing.sm,
  },
  statsHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.xs,
    paddingHorizontal: spacing.xs,
  },
  statsHeaderMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  kpiItem: {
    flexGrow: 1,
    flexBasis: '45%',
    minWidth: KPI_MIN_WIDTH,
  },
  kpiActiveCard: {
    borderWidth: 1.5,
    borderColor: colors.primary,
  },
  actionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: spacing.sm,
    paddingTop: spacing.xs,
  },
  dateGroupHeader: {
    ...glassPresets.tile,
    backgroundColor: glassColors.pinkTint,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  groupList: {
    gap: spacing.sm,
  },
  noteBox: {
    ...glassPresets.tile,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: spacing.xs / 2,
  },
  rejectionBox: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.error,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: spacing.xs / 2,
  },
  modalFormBody: {
    gap: spacing.md,
  },
  modalFooterRow: {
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
