import { StyleSheet } from 'react-native';
import { glassColors, radius, shadows, spacing } from '../../../theme';

export const baseStyles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  pressed: {
    opacity: 0.9,
  },
  disabled: {
    opacity: 0.6,
  },
});

export const variantStyles = StyleSheet.create({
  default: {
    backgroundColor: glassColors.surface,
    borderWidth: 1,
    borderColor: glassColors.borderLight,
    borderBottomColor: glassColors.border,
    borderRightColor: glassColors.border,
    borderTopColor: glassColors.highlight,
    ...shadows.glass,
  },
  outlined: {
    backgroundColor: glassColors.surfaceSubtle,
    borderWidth: 1,
    borderColor: glassColors.border,
  },
  elevated: {
    backgroundColor: glassColors.surfaceStrong,
    borderWidth: 1,
    borderColor: glassColors.borderLight,
    borderBottomColor: glassColors.border,
    borderRightColor: glassColors.border,
    borderTopColor: glassColors.highlight,
    ...shadows.glassModal,
  },
  filled: {
    backgroundColor: glassColors.surfaceSubtle,
    borderWidth: 1,
    borderColor: glassColors.borderLight,
  },
});
