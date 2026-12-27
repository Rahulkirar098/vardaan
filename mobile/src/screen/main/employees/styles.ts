import { StyleSheet } from 'react-native';
import { glassColors, glassPresets, radius, spacing } from '../../../theme';
import { clamp, moderateScale } from '../../../utils';

const CONTENT_MAX_WIDTH = 680;
const KPI_MIN_WIDTH = clamp(moderateScale(140, 0.3), 126, 176);
const FILTER_CONTROL_MIN_WIDTH = clamp(moderateScale(165, 0.3), 140, 220);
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
  infoStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.md,
    backgroundColor: glassColors.surfaceSubtle,
    borderWidth: 1,
    borderColor: glassColors.border,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm + 2,
  },
  infoCol: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 0,
    minWidth: 0,
    paddingHorizontal: spacing.xs / 2,
    gap: 2,
  },
  infoLabel: {
    fontSize: 10,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  actionButtonsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  flexActionButton: {
    flex: 1,
  },
  powerIconButton: {
    width: 38,
    height: 38,
    borderRadius: radius.md,
    borderColor: glassColors.border,
    backgroundColor: glassColors.surfaceStrong,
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
  tabsContainer: {
    ...glassPresets.tabsContainer,
  },
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-end',
    gap: spacing.sm,
  },
  filterControlWrap: {
    flex: 1,
    minWidth: FILTER_CONTROL_MIN_WIDTH,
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
  actionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: spacing.sm,
    paddingTop: spacing.xs,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  detailList: {
    gap: spacing.sm,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.xs,
    ...glassPresets.tile,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  detailLabel: {
    minWidth: PAIR_MIN_WIDTH,
  },
  detailValue: {
    flexShrink: 1,
  },
  dateClearRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.sm,
  },
  datePickerFlex: {
    flex: 1,
  },
  modalFormBody: {
    gap: spacing.md,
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
