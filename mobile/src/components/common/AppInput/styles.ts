import { StyleSheet } from 'react-native';
import {
  colors,
  radius,
  sizing,
  spacing,
  typography,
} from '../../../theme';

export const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
  },
  label: {
    marginBottom: spacing.xs,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: sizing.inputHeight,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    gap: spacing.sm,
  },
  inputContainerFocused: {
    borderColor: colors.primary,
  },
  inputContainerError: {
    borderColor: colors.error,
  },
  inputContainerDisabled: {
    backgroundColor: colors.background,
    borderColor: colors.border,
  },
  input: {
    flex: 1,
    ...typography.body,
    color: colors.textPrimary,
    paddingVertical: 0,
  },
  inputDisabled: {
    color: colors.textDisabled,
  },
  iconSlot: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggleButton: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xs,
  },
  feedbackText: {
    marginTop: spacing.xs,
  },
});
