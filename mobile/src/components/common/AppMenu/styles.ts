import { StyleSheet } from 'react-native';
import { colors, radius, shadows, spacing } from '../../../theme';
import { moderateScale } from '../../../utils/scale';

export const DEFAULT_MENU_WIDTH = moderateScale(210);
export const SCREEN_EDGE_MARGIN = spacing.sm;
export const TRIGGER_GAP = spacing.xs;

export const styles = StyleSheet.create({
  triggerContainer: {
    alignSelf: 'flex-start',
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  menuContainer: {
    position: 'absolute',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.xs,
    overflow: 'hidden',
    ...shadows.lg,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + spacing.xs / 2,
    minHeight: moderateScale(42),
  },
  menuItemPressed: {
    backgroundColor: colors.background,
  },
  menuItemDestructivePressed: {
    backgroundColor: colors.errorLight,
  },
  menuItemDisabled: {
    opacity: 0.45,
  },
  menuItemLabel: {
    flex: 1,
    minWidth: 0,
  },
});

export default styles;
