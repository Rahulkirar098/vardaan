import { colors } from '../../../theme/tokens';

export const featureStyles = {
  headerRow: {
    display: 'flex',
    alignItems: { xs: 'flex-start', sm: 'center' },
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 1.5,
  },
  headerTitleGroup: {
    minWidth: 0,
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: '10px',
    backgroundColor: colors.lightGrayBg,
    color: colors.primary,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  titleText: {
    fontWeight: 800,
    color: colors.foreground,
    fontSize: { xs: '1.05rem', sm: '1.15rem' },
    lineHeight: 1.25,
  },
  subtitleText: {
    color: colors.secondaryText,
    fontWeight: 500,
  },
  statTile: {
    backgroundColor: colors.background,
    borderRadius: '12px',
    px: 2,
    py: 1.25,
  },
  statTileLabel: {
    color: colors.secondaryText,
    display: 'block',
  },
  statTileValue: {
    fontWeight: 700,
    color: colors.foreground,
    mt: 0.25,
  },
};

export default featureStyles;
