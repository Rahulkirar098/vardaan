import { StyleSheet } from 'react-native';
import { spacing } from '../../../theme';

const styles = StyleSheet.create({
  form: {
    width: '100%',
    gap: spacing.md,
  },
  submitButton: {
    marginTop: spacing.xs,
  },
  backLinkContainer: {
    alignItems: 'center',
  },
  backLinkButton: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
  },
  backLinkPressed: {
    opacity: 0.75,
  },
});

export default styles;
