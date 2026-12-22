import { colors } from '../../../theme/tokens';

export const superAdminStyles = {
  searchBox: {
    maxWidth: 420,
  },
  sectionHeader: {
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionCount: {
    fontWeight: 600,
    color: colors.secondaryText,
  },
  emptyCard: {
    p: { xs: 3, sm: 4 },
    textAlign: 'center',
  },
  hospitalNameText: {
    fontWeight: 700,
    color: colors.foreground,
  },
  codeText: {
    fontWeight: 600,
  },
  adminNameText: {
    fontWeight: 600,
  },
  adminEmailText: {
    display: 'block',
  },
  detailsGrid: {
    display: 'grid',
    gridTemplateColumns: { xs: '1fr', lg: 'repeat(2, minmax(0, 1fr))' },
    gap: 2.5,
  },
  backButton: {
    px: 0,
    mb: -0.5,
  },
};

export default superAdminStyles;
