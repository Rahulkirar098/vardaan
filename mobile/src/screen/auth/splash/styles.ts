import { StyleSheet } from 'react-native';
import { colors, spacing, typography } from '../../../theme';

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.gradientBottom,
  },
  gradient: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  brandName: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandLetter: {
    ...typography.h1,
    fontSize: 36,
    lineHeight: 44,
    color: colors.white,
    letterSpacing: 1,
  },
  tagline: {
    ...typography.bodySmall,
    marginTop: spacing.sm,
    color: colors.white,
    textAlign: 'center',
  },
});

export default styles;
