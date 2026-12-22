import { colors } from '../../../theme';

export const loaderStyles = {
  inlineContainer: (py, height) => ({
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 1.5,
    py,
    height,
  }),
  mainContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '400px',
    height: '100%',
    width: '100%',
    py: 8,
    gap: 2,
  },
  spinner: {
    color: colors.primary,
  },
  mainLabel: {
    color: 'text.secondary',
    fontWeight: 500,
    letterSpacing: '0.01em',
  },
};

export default loaderStyles;
