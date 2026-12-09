import { StyleSheet } from 'react-native';
import { colors, radius, sizing, type ColorToken, type IconSizeToken } from '../../../theme';
import type { AppIconButtonSize, AppIconButtonVariant } from './types';

export const ICON_BUTTON_DIMENSIONS: Record<AppIconButtonSize, number> = {
  small: sizing.buttonSm,
  medium: sizing.buttonMd,
  large: sizing.buttonLg,
};

export const ICON_BUTTON_ICON_SIZE: Record<AppIconButtonSize, IconSizeToken> = {
  small: 'sm',
  medium: 'md',
  large: 'lg',
};

export const VARIANT_ICON_COLOR: Record<AppIconButtonVariant, ColorToken> = {
  primary: 'white',
  secondary: 'primaryDark',
  outline: 'primary',
  ghost: 'textPrimary',
  danger: 'white',
};

export const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  circle: {
    borderRadius: radius.full,
  },
  rounded: {
    borderRadius: radius.md,
  },
  pressed: {
    opacity: 0.8,
  },
  loading: {
    opacity: 0.85,
  },
  disabledSolid: {
    backgroundColor: colors.border,
    borderColor: colors.border,
  },
  disabledOutline: {
    backgroundColor: 'transparent',
    borderColor: colors.border,
  },
  disabledGhost: {
    backgroundColor: 'transparent',
    borderColor: 'transparent',
  },
});

export const variantContainerStyles = StyleSheet.create<
  Record<AppIconButtonVariant, object>
>({
  primary: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  secondary: {
    backgroundColor: colors.surfaceGreen,
    borderColor: colors.primaryLight,
  },
  outline: {
    backgroundColor: 'transparent',
    borderColor: colors.primary,
  },
  ghost: {
    backgroundColor: 'transparent',
    borderColor: 'transparent',
  },
  danger: {
    backgroundColor: colors.error,
    borderColor: colors.error,
  },
});

export default styles;
