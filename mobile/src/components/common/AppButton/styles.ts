import { StyleSheet } from 'react-native';
import {
  colors,
  glassColors,
  radius,
  shadows,
  sizing,
  spacing,
  type ColorToken,
} from '../../../theme';
import type { AppTextVariant } from '../AppText';
import type { AppButtonSize, AppButtonVariant } from './types';

export const baseStyles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    gap: spacing.sm,
  },
  fullWidth: {
    width: '100%',
  },
  pressed: {
    opacity: 0.85,
  },
  loading: {
    opacity: 0.8,
  },
  iconSlot: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabledContainer: {
    backgroundColor: colors.border,
    borderColor: colors.border,
  },
  disabledOutlineContainer: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
  },
  disabledTextContainer: {
    backgroundColor: 'transparent',
    borderColor: 'transparent',
  },
});

export const variantContainerStyles = StyleSheet.create({
  primary: {
    backgroundColor: colors.primary,
    ...shadows.glass,
  },
  secondary: {
    backgroundColor: glassColors.iosFill,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: glassColors.border,
  },
  outline: {
    backgroundColor: glassColors.surface,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  text: {
    backgroundColor: 'transparent',
  },
  danger: {
    backgroundColor: colors.error,
    ...shadows.glass,
  },
});

export const sizeContainerStyles = StyleSheet.create({
  small: {
    minHeight: sizing.buttonSm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  medium: {
    minHeight: sizing.buttonMd,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  large: {
    minHeight: sizing.buttonLg,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
  },
});

export const variantTextColors: Record<AppButtonVariant, ColorToken> = {
  primary: 'white',
  secondary: 'primaryDark',
  outline: 'primary',
  text: 'primary',
  danger: 'white',
};

export const sizeTextVariants: Record<AppButtonSize, AppTextVariant> = {
  small: 'bodySmall',
  medium: 'body',
  large: 'body',
};
