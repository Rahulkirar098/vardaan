import { StyleSheet } from 'react-native';
import { colors, spacing, typography } from '../../../theme';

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
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandGroup: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandText: {
    ...typography.display,
  },
  subtitleContainer: {
    marginTop: spacing.sm,
  },
});

export default styles;
