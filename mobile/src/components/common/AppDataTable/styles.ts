import { StyleSheet } from 'react-native';
import { colors, radius, shadows, spacing } from '../../../theme';

export const styles = StyleSheet.create({
  wrapper: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.white,
    overflow: 'hidden',
    ...shadows.glass,
  },
  headerRow: {
    flexDirection: 'row',
    backgroundColor: colors.gradientTop,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  dataRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: colors.primaryLight,
    backgroundColor: colors.white,
  },
  lastRow: {
    borderBottomWidth: 0,
  },
  serialCell: {
    width: 56,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm + 2,
    justifyContent: 'center',
  },
  cell: {
    minWidth: 120,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.sm + 2,
    justifyContent: 'center',
  },
  cellRight: {
    alignItems: 'flex-end',
  },
  cellCenter: {
    alignItems: 'center',
  },
  paginationWrap: {
    borderTopWidth: 1,
    borderTopColor: colors.primaryLight,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.sm,
    backgroundColor: colors.white,
  },
});
