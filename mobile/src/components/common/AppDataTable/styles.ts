import { StyleSheet } from 'react-native';
import { glassColors, radius, shadows, spacing } from '../../../theme';

export const styles = StyleSheet.create({
  wrapper: {
    borderWidth: 1,
    borderColor: glassColors.borderLight,
    borderBottomColor: glassColors.border,
    borderTopColor: glassColors.highlight,
    borderRadius: radius.lg,
    backgroundColor: glassColors.surface,
    overflow: 'hidden',
    ...shadows.glass,
  },
  headerRow: {
    flexDirection: 'row',
    backgroundColor: glassColors.surfaceSubtle,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: glassColors.border,
  },
  dataRow: {
    flexDirection: 'row',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: glassColors.border,
    backgroundColor: 'transparent',
  },
  lastRow: {
    borderBottomWidth: 0,
  },
  serialCell: {
    width: 56,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    justifyContent: 'center',
  },
  cell: {
    minWidth: 120,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    justifyContent: 'center',
  },
  cellRight: {
    alignItems: 'flex-end',
  },
  cellCenter: {
    alignItems: 'center',
  },
  paginationWrap: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: glassColors.border,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    backgroundColor: glassColors.surfaceSubtle,
  },
});
