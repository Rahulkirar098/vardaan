import { StyleSheet } from 'react-native';
import { colors, radius, spacing } from '../../../theme';

export const styles = StyleSheet.create({
  underlineContainer: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  pillContainer: {
    backgroundColor: colors.background,
    borderRadius: radius.md,
    padding: spacing.xs,
    borderWidth: 1,
    borderColor: colors.border,
  },
  scrollContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  fullWidthContent: {
    flexGrow: 1,
  },
  tabBase: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + spacing.xs / 2,
  },
  tabFullWidth: {
    flex: 1,
  },
  tabUnderline: {
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabUnderlineActive: {
    borderBottomColor: colors.primary,
  },
  tabPill: {
    borderRadius: radius.sm,
  },
  tabPillActive: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tabDisabled: {
    opacity: 0.45,
  },
  tabBadge: {
    paddingHorizontal: spacing.xs + 2,
    paddingVertical: 1,
    borderRadius: radius.full,
    backgroundColor: colors.background,
  },
  tabBadgeActive: {
    backgroundColor: colors.surfaceGreen,
  },
});

export default styles;
