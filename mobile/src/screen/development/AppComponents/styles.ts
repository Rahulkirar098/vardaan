import { StyleSheet } from 'react-native';
import {
  colors,
  radius,
  screenPadding,
  shadows,
  spacing,
} from '../../../theme';

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    paddingHorizontal: screenPadding.horizontal,
    paddingTop: spacing.lg,
    paddingBottom: spacing['3xl'],
    gap: spacing.lg,
  },
  header: {
    gap: spacing.xs,
  },
  section: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md,
    ...shadows.sm,
  },
  sectionHeader: {
    gap: spacing.xs,
  },
  subsection: {
    gap: spacing.sm,
    paddingTop: spacing.xs,
  },
  rowWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.sm,
  },
  stackGap: {
    gap: spacing.sm,
  },
  alignmentBox: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    backgroundColor: colors.background,
    padding: spacing.sm,
    gap: spacing.xs,
  },
  statusBanner: {
    backgroundColor: colors.surfaceGreen,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.primaryLight,
    padding: spacing.sm,
  },
  layoutPreviewBox: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    overflow: 'hidden',
  },
  containerPreview: {
    flex: 0,
    minHeight: 72,
    justifyContent: 'center',
  },
  verticalDividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 28,
  },
  skeletonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  skeletonLines: {
    flex: 1,
    gap: spacing.xs,
  },
  statGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  statGridItem: {
    flex: 1,
    minWidth: '47%',
  },
});

export default styles;
