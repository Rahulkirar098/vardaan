import { StyleSheet } from 'react-native';
import { colors, radius, spacing, type ColorToken } from '../../../theme';
import { moderateScale } from '../../../utils/scale';
import type { AppChipColor, AppChipVariant } from './types';

interface ChipPalette {
  solidBg: string;
  softBg: string;
  border: string;
  solidTextToken: ColorToken;
  softTextToken: ColorToken;
}

export const CHIP_PALETTES: Record<AppChipColor, ChipPalette> = {
  primary: {
    solidBg: colors.primary,
    softBg: colors.surfaceGreen,
    border: colors.primary,
    solidTextToken: 'white',
    softTextToken: 'primaryDark',
  },
  success: {
    solidBg: colors.success,
    softBg: colors.successLight,
    border: colors.success,
    solidTextToken: 'white',
    softTextToken: 'success',
  },
  error: {
    solidBg: colors.error,
    softBg: colors.errorLight,
    border: colors.error,
    solidTextToken: 'white',
    softTextToken: 'error',
  },
  warning: {
    solidBg: colors.warning,
    softBg: colors.warningLight,
    border: colors.warning,
    solidTextToken: 'white',
    softTextToken: 'warning',
  },
  info: {
    solidBg: colors.info,
    softBg: colors.infoLight,
    border: colors.info,
    solidTextToken: 'white',
    softTextToken: 'info',
  },
  neutral: {
    solidBg: colors.textPrimary,
    softBg: colors.background,
    border: colors.border,
    solidTextToken: 'white',
    softTextToken: 'textPrimary',
  },
};

export function resolveChipVisuals(
  variant: AppChipVariant,
  color: AppChipColor,
  selected: boolean,
  disabled: boolean,
): {
  backgroundColor: string;
  borderColor: string;
  textToken: ColorToken;
} {
  if (disabled) {
    return {
      backgroundColor: colors.background,
      borderColor: colors.border,
      textToken: 'textDisabled',
    };
  }

  const palette = CHIP_PALETTES[color];

  if (variant === 'filled' || selected) {
    return {
      backgroundColor: palette.solidBg,
      borderColor: palette.solidBg,
      textToken: palette.solidTextToken,
    };
  }

  if (variant === 'outlined') {
    return {
      backgroundColor: colors.surface,
      borderColor: color === 'neutral' ? colors.border : palette.border,
      textToken: palette.softTextToken,
    };
  }

  return {
    backgroundColor: palette.softBg,
    borderColor: color === 'neutral' ? colors.border : palette.softBg,
    textToken: palette.softTextToken,
  };
}

export const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderRadius: radius.full,
    borderWidth: 1,
    minHeight: moderateScale(32),
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    gap: spacing.xs,
  },
  pressed: {
    opacity: 0.85,
  },
  removeButton: {
    marginLeft: spacing.xs / 2,
    padding: 2,
    borderRadius: radius.full,
  },
});

export default styles;
