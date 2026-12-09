import { StyleSheet } from 'react-native';
import { colors, radius, spacing } from '../../../theme';
import { moderateScale } from '../../../utils/scale';
import type { AppPaginationSize } from './types';

export const PAGINATION_BUTTON_SIZES: Record<AppPaginationSize, number> = {
  small: moderateScale(32),
  medium: moderateScale(38),
};

export const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    gap: spacing.xs + 2,
    alignItems: 'center',
  },
  controlsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  buttonBase: {
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xs,
  },
  buttonActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  buttonPressed: {
    backgroundColor: colors.surfaceGreen,
    borderColor: colors.primaryLight,
  },
  buttonDisabled: {
    backgroundColor: colors.background,
    borderColor: colors.border,
    opacity: 0.45,
  },
});

export default styles;
