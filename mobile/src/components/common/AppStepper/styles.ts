import { StyleSheet } from 'react-native';
import { colors, radius, spacing } from '../../../theme';
import { moderateScale } from '../../../utils/scale';

export const STEP_CIRCLE_SIZE = moderateScale(32);

export const styles = StyleSheet.create({
  horizontalContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    width: '100%',
  },
  horizontalStep: {
    flex: 1,
    alignItems: 'center',
    minWidth: 0,
  },
  horizontalIndicatorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  horizontalLine: {
    flex: 1,
    height: 2,
    backgroundColor: colors.border,
  },
  horizontalLineHidden: {
    backgroundColor: 'transparent',
  },
  horizontalLineCompleted: {
    backgroundColor: colors.primary,
  },
  horizontalTextBlock: {
    marginTop: spacing.xs + 2,
    paddingHorizontal: spacing.xs / 2,
    alignItems: 'center',
    gap: 2,
  },
  verticalContainer: {
    width: '100%',
  },
  verticalRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: spacing.md,
  },
  verticalRail: {
    width: STEP_CIRCLE_SIZE,
    alignItems: 'center',
  },
  verticalConnector: {
    width: 2,
    flex: 1,
    minHeight: spacing.lg,
    backgroundColor: colors.border,
    marginVertical: spacing.xs,
  },
  verticalConnectorCompleted: {
    backgroundColor: colors.primary,
  },
  verticalContent: {
    flex: 1,
    minWidth: 0,
    paddingTop: spacing.xs / 2,
    paddingBottom: spacing.lg,
    gap: 2,
  },
  verticalLastContent: {
    paddingBottom: 0,
  },
  circleBase: {
    width: STEP_CIRCLE_SIZE,
    height: STEP_CIRCLE_SIZE,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
  },
  circleCompleted: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  circleActive: {
    backgroundColor: colors.surfaceGreen,
    borderColor: colors.primary,
  },
  circleUpcoming: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
  },
  circleDisabled: {
    backgroundColor: colors.background,
    borderColor: colors.border,
    opacity: 0.6,
  },
  stepDisabledText: {
    opacity: 0.6,
  },
});

export default styles;
