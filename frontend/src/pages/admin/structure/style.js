import { colors, uiStyles } from '../../../theme/tokens';

export const structureStyles = {
  card: {
    ...uiStyles.cardPadding,
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    height: '100%',
    position: 'relative',
  },
  cardTopRow: {
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    mb: 1.5,
  },
  cardTitleBox: {
    minWidth: 0,
    pr: 1,
  },
  cardTitle: {
    ...uiStyles.cardTitle,
    lineHeight: 1.3,
  },
  floorMetaRow: {
    alignItems: 'center',
    mt: 0.5,
  },
  floorNumberLabel: {
    color: 'text.secondary',
    fontWeight: 600,
  },
  bulletDot: {
    color: colors.border,
  },
  codeChip: {
    backgroundColor: colors.lightGrayBg,
    px: 0.75,
    py: 0.25,
    borderRadius: '4px',
    fontWeight: 600,
    color: 'text.secondary',
  },
  roomCodeText: {
    fontWeight: 600,
    display: 'block',
    mt: 0.5,
  },
  descriptionText: {
    mb: 2,
    display: '-webkit-box',
    WebkitLineClamp: 2,
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden',
    minHeight: 40,
  },
  statusRow: {
    alignItems: 'center',
    mb: 2.5,
  },
  roomStatusRow: {
    alignItems: 'center',
    mt: 1,
  },
  roomCountLabel: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 0.5,
    color: 'text.secondary',
    fontWeight: 600,
  },
  roomCountIcon: {
    fontSize: 15,
  },
  cardFooterActions: {
    pt: 2,
    mt: 'auto',
    display: 'flex',
    gap: 1,
  },
  flexBtn: {
    flex: 1,
  },
  sectionHeader: {
    justifyContent: 'space-between',
    alignItems: 'center',
    mb: 2,
  },
  sectionTitle: uiStyles.sectionHeading,
  sectionCount: {
    fontWeight: 600,
  },
  emptyCard: {
    p: { xs: 3, sm: 4 },
  },
  backButton: {
    color: 'text.secondary',
    px: 0,
    minWidth: 0,
    mb: -0.5,
  },
};
