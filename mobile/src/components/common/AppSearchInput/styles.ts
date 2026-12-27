import { StyleSheet } from 'react-native';
import { glassColors, radius, spacing } from '../../../theme';

export const styles = StyleSheet.create({
  inputContainer: {
    borderRadius: radius.full,
    backgroundColor: glassColors.iosFill,
    borderWidth: 1,
    borderColor: glassColors.borderLight,
    borderBottomColor: glassColors.border,
  },
  clearButton: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xs,
  },
});
