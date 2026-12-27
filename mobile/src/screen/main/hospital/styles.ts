import { StyleSheet } from 'react-native';
import { glassColors, glassPresets, spacing } from '../../../theme';
import { clamp, moderateScale } from '../../../utils';

const CONTENT_MAX_WIDTH = 680;
const KPI_MIN_WIDTH = clamp(moderateScale(145, 0.3), 132, 180);
const PAIR_MIN_WIDTH = clamp(moderateScale(136, 0.3), 120, 176);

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
  headerTextGroup: {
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
    flexBasis: '45%',
    minWidth: KPI_MIN_WIDTH,
  },
  pairGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  pairTile: {
    flexGrow: 1,
    flexBasis: '45%',
    minWidth: PAIR_MIN_WIDTH,
    ...glassPresets.tile,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: spacing.xs / 2,
  },
  titleIconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  infoRows: {
    gap: spacing.sm,
  },
  infoRowTile: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.xs,
    ...glassPresets.tile,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  infoRowLabel: {
    minWidth: PAIR_MIN_WIDTH,
  },
  infoRowValue: {
    flexShrink: 1,
  },
  modalFormBody: {
    gap: spacing.md,
  },
  modalSectionTitle: {
    paddingTop: spacing.xs,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: glassColors.border,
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
