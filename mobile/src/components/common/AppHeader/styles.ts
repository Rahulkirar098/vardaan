import { StyleSheet } from 'react-native';
import { colors, screenPadding, sizing, spacing } from '../../../theme';

export const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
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
    minWidth: sizing.buttonMd,
    minHeight: sizing.buttonMd,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: -spacing.sm,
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
