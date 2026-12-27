import { StyleSheet } from 'react-native';
import { colors, glassColors, radius, shadows, spacing } from '../../../theme';

export const styles = StyleSheet.create({
  underlineContainer: {
    borderBottomWidth: 1,
    borderBottomColor: glassColors.border,
  },
  pillContainer: {
    backgroundColor: glassColors.iosFill,
    borderRadius: radius.md,
    padding: 3,
    borderWidth: 1,
    borderColor: glassColors.borderLight,
    borderBottomColor: glassColors.border,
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
    paddingVertical: spacing.sm,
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
    backgroundColor: glassColors.highlight,
    borderWidth: 1,
    borderColor: glassColors.borderLight,
    ...shadows.sm,
  },
  tabDisabled: {
    opacity: 0.45,
  },
  tabBadge: {
    paddingHorizontal: spacing.xs + 2,
    paddingVertical: 1,
    borderRadius: radius.full,
    backgroundColor: glassColors.iosFill,
  },
  tabBadgeActive: {
    backgroundColor: colors.primaryLight,
  },
});

export default styles;
