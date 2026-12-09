import { StyleSheet } from 'react-native';
import { colors, radius, spacing } from '../../../theme';
import { moderateScale } from '../../../utils/scale';
import type { AppTimelineStatus } from './types';

export const STATUS_COLORS: Record<AppTimelineStatus, string> = {
  completed: colors.success,
  active: colors.primary,
  pending: colors.textDisabled,
  error: colors.error,
};

export const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: spacing.md,
  },
  railColumn: {
    width: moderateScale(28),
    alignItems: 'center',
  },
  dotMarker: {
    width: moderateScale(12),
    height: moderateScale(12),
    borderRadius: radius.full,
    marginTop: spacing.xs / 2 + 2,
  },
  iconMarker: {
    width: moderateScale(26),
    height: moderateScale(26),
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  connector: {
    width: 2,
    flex: 1,
    minHeight: spacing.md,
    backgroundColor: colors.border,
    marginTop: spacing.xs,
    marginBottom: spacing.xs,
  },
  contentColumn: {
    flex: 1,
    minWidth: 0,
    paddingBottom: spacing.lg,
    gap: spacing.xs / 2,
  },
  lastContentColumn: {
    paddingBottom: 0,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  title: {
    flex: 1,
    minWidth: 0,
  },
  customContent: {
    marginTop: spacing.xs,
  },
});

export default styles;
