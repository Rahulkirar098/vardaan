import { StyleSheet } from 'react-native';
import { Minus, TrendingDown, TrendingUp, type LucideIcon } from 'lucide-react-native';
import { colors, glassColors, radius, spacing, type ColorToken } from '../../../theme';
import { moderateScale } from '../../../utils/scale';
import type { AppStatTrendDirection } from './types';

export const TREND_META: Record<
  AppStatTrendDirection,
  { icon: LucideIcon; colorToken: ColorToken; background: string }
> = {
  up: {
    icon: TrendingUp,
    colorToken: 'success',
    background: colors.successLight,
  },
  down: {
    icon: TrendingDown,
    colorToken: 'error',
    background: colors.errorLight,
  },
  neutral: {
    icon: Minus,
    colorToken: 'textSecondary',
    background: colors.background,
  },
};

export const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderColor: glassColors.borderLight,
    borderBottomColor: glassColors.border,
    borderRightColor: glassColors.border,
    borderTopColor: glassColors.highlight,
    backgroundColor: glassColors.surface,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  label: {
    flex: 1,
    minWidth: 0,
  },
  iconContainer: {
    width: moderateScale(36),
    height: moderateScale(36),
    borderRadius: radius.full,
    backgroundColor: glassColors.pinkTint,
    borderWidth: 1,
    borderColor: glassColors.borderLight,
    borderTopColor: glassColors.highlight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  compactValueRow: {
    marginTop: spacing.xs,
  },
  trendPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs / 2,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs / 2,
    borderRadius: radius.full,
  },
  subtitle: {
    marginTop: spacing.xs,
  },
});

export default styles;
