import { StyleSheet } from 'react-native';
import { colors, spacing, typography } from '../../theme';
import { clamp, moderateScale } from '../../utils/scale';

const AUTH_CARD_MAX_WIDTH = clamp(moderateScale(420, 0.25), 320, 460);

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.white,
  },
  waveLayer: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  keyboardAvoiding: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: spacing.xl,
  },
  innerWrapper: {
    width: '100%',
    maxWidth: AUTH_CARD_MAX_WIDTH,
    alignSelf: 'center',
    gap: spacing.xl,
  },
  topActionRow: {
    alignSelf: 'flex-start',
    marginBottom: -spacing.md,
  },
  brandHeader: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  brandTitle: {
    letterSpacing: typography.display.letterSpacing,
  },
  card: {
    width: '100%',
  },
  cardInner: {
    gap: spacing.lg,
  },
  cardHeader: {
    gap: spacing.xs,
  },
  cardBody: {
    width: '100%',
  },
  cardFooter: {
    gap: spacing.md,
  },
});

export default styles;
