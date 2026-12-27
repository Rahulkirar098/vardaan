import { StyleSheet } from 'react-native';
import {
  colors,
  glassColors,
  radius,
  shadows,
  sizing,
  spacing,
} from '../../../theme';

export const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
  },
  label: {
    marginBottom: spacing.xs,
  },
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: sizing.inputHeight,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: glassColors.borderLight,
    borderBottomColor: glassColors.border,
    backgroundColor: glassColors.surfaceStrong,
    gap: spacing.sm,
  },
  triggerError: {
    borderColor: colors.error,
  },
  triggerDisabled: {
    backgroundColor: colors.background,
    borderColor: colors.border,
  },
  triggerPressed: {
    opacity: 0.9,
  },
  triggerText: {
    flex: 1,
    minWidth: 0,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  iconButton: {
    padding: spacing.xs,
    alignItems: 'center',
    justifyContent: 'center',
  },
  feedbackText: {
    marginTop: spacing.xs,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: glassColors.backdrop,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing['2xl'],
  },
  modalBackdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  modalCard: {
    backgroundColor: glassColors.surfaceStrong,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: glassColors.highlight,
    maxHeight: '80%',
    overflow: 'hidden',
    ...shadows.glassModal,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: glassColors.surfaceSubtle,
    borderBottomWidth: 1,
    borderBottomColor: glassColors.border,
    gap: spacing.sm,
  },
  modalTitle: {
    flex: 1,
    minWidth: 0,
  },
  searchContainer: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xs,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: sizing.buttonMd,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },
  optionRowSelected: {
    backgroundColor: colors.surfaceGreen,
  },
  optionRowPressed: {
    backgroundColor: colors.background,
  },
  optionLabel: {
    flex: 1,
    minWidth: 0,
  },
  stateContainer: {
    paddingVertical: spacing['2xl'],
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
});
