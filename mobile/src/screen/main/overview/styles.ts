import { StyleSheet } from 'react-native';
import { spacing } from '../../../theme';

const CONTENT_MAX_WIDTH = 680;

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
    paddingVertical: spacing.lg,
  },
  content: {
    width: '100%',
    maxWidth: CONTENT_MAX_WIDTH,
    alignSelf: 'center',
    gap: spacing.md,
  },
  cardContent: {
    gap: spacing.xs,
  },
});

export default styles;
