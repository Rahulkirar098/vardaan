import { StyleSheet } from 'react-native';
import { spacing } from '../../../theme';

const styles = StyleSheet.create({
  form: {
    width: '100%',
    gap: spacing.md,
  },
  optionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  forgotPasswordButton: {
    paddingVertical: spacing.xs,
  },
  forgotPasswordPressed: {
    opacity: 0.75,
  },
  submitButton: {
    marginTop: spacing.xs,
  },
  legalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    marginTop: spacing.xs,
    flexWrap: 'wrap',
  },
  legalLinkButton: {
    paddingVertical: spacing.xs / 2,
    paddingHorizontal: spacing.xs,
  },
});

export default styles;
