import { StyleSheet } from 'react-native';
import { colors, screenPadding, spacing } from '../../../theme';

export const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: screenPadding.horizontal,
    paddingVertical: spacing.lg,
  },
});
