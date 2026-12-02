import { StyleSheet } from 'react-native';
import { sizing, spacing } from '../../../theme';

export const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: sizing.buttonMd,
    gap: spacing.md,
  },
  textContainer: {
    flex: 1,
    minWidth: 0,
    gap: spacing.xs / 2,
  },
});
