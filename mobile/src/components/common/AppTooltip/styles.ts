import { StyleSheet } from 'react-native';
import { colors, radius, shadows, spacing } from '../../../theme';
import { moderateScale } from '../../../utils/scale';

export const DEFAULT_TOOLTIP_MAX_WIDTH = moderateScale(240);
export const TOOLTIP_SCREEN_MARGIN = spacing.sm;
export const TOOLTIP_GAP = spacing.xs;

export const styles = StyleSheet.create({
  wrapper: {
    alignSelf: 'flex-start',
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  bubble: {
    position: 'absolute',
    backgroundColor: colors.textPrimary,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    ...shadows.md,
  },
});

export default styles;
