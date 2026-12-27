import { StyleSheet } from 'react-native';
import { glassColors, radius, screenPadding, shadows, sizing, spacing } from '../../../theme';

export const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: glassColors.surfaceStrong,
    borderBottomWidth: 1,
    borderBottomColor: glassColors.border,
    ...shadows.glass,
  },
  container: {
    minHeight: sizing.buttonLg + spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: screenPadding.horizontal,
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },
  leftSlot: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  rightSlot: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: spacing.xs,
  },
  centeredSlotMinWidth: {
    minWidth: sizing.buttonMd,
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: radius.full,
    backgroundColor: glassColors.iosFill,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: glassColors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backButtonPressed: {
    opacity: 0.7,
  },
  titleContainer: {
    flex: 1,
    minWidth: 0,
    justifyContent: 'center',
  },
  titleCentered: {
    alignItems: 'center',
  },
});
