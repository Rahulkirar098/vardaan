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

export const publicInfoStyles = {
  root: {
    minHeight: '100vh',
    bgcolor: colors.background,
  },
  appBar: {
    bgcolor: 'rgba(255,255,255,0.92)',
    backdropFilter: 'blur(12px)',
    borderBottom: `1px solid ${colors.border}`,
  },
  toolbar: {
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 1.5,
    py: 0.75,
  },
  brandLink: {
    display: 'flex',
    alignItems: 'center',
    gap: 1.25,
    textDecoration: 'none',
  },
  brandBadge: {
    width: 36,
    height: 36,
    borderRadius: '10px',
    bgcolor: colors.primary,
    color: colors.primaryForeground,
    display: 'grid',
    placeItems: 'center',
    fontWeight: 800,
    fontSize: '1.1rem',
  },
  brandTitle: {
    fontWeight: 800,
    fontSize: '0.95rem',
    letterSpacing: '0.1em',
    color: colors.foreground,
    lineHeight: 1.1,
  },
  brandSubtitle: {
    fontSize: '0.7rem',
    color: colors.secondaryText,
  },
  navActions: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 0.75,
  },
  heroPaper: {
    p: { xs: 3, md: 4 },
    borderRadius: '16px',
    bgcolor: colors.card,
    borderColor: colors.border,
  },
  heroIconBox: {
    width: 42,
    height: 42,
    borderRadius: '10px',
    bgcolor: colors.lightBlueBg,
    color: colors.strongBlue,
    display: 'grid',
    placeItems: 'center',
    flexShrink: 0,
  },
  heroTitle: {
    fontWeight: 800,
    color: colors.foreground,
    fontSize: { xs: '1.5rem', md: '1.9rem' },
  },
  introText: {
    color: colors.secondaryText,
    maxWidth: 860,
    lineHeight: 1.75,
  },
  highlightsGrid: {
    display: 'grid',
    gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' },
    gap: 1.5,
  },
  highlightTile: {
    bgcolor: colors.background,
    borderRadius: '12px',
    px: 2,
    py: 1.5,
  },
  sectionPaper: {
    p: { xs: 2.5, md: 3.5 },
    borderRadius: '16px',
    bgcolor: colors.card,
    borderColor: colors.border,
  },
  sectionIconBox: {
    width: 34,
    height: 34,
    borderRadius: '8px',
    bgcolor: colors.lightBlueBg,
    color: colors.strongBlue,
    display: 'grid',
    placeItems: 'center',
    flexShrink: 0,
  },
  sectionTitle: {
    fontWeight: 700,
    fontSize: '1.05rem',
    color: colors.foreground,
  },
  bodyText: {
    color: colors.secondaryText,
    lineHeight: 1.7,
  },
  bulletList: {
    pl: 2.5,
    m: 0,
  },
  ctaPaper: {
    p: 3,
    borderRadius: '16px',
    bgcolor: colors.card,
    borderColor: colors.border,
  },
  footerLinks: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 2,
  },
  footerLink: {
    color: colors.secondaryText,
    fontSize: '0.8rem',
    fontWeight: 600,
    textDecoration: 'none',
  },
};

export default featureStyles;
