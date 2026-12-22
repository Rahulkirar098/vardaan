import { colors, uiStyles } from '../../../theme/tokens';

export const employeeStyles = {
  tabsContainer: uiStyles.tabsBarWrap,
  tabs: uiStyles.tabsSx,
  filterRow: {
    mb: 2.5,
  },
  searchInput: {
    flex: 1,
    minWidth: { xs: '100%', sm: 260 },
  },
  statusSelect: {
    minWidth: 150,
  },
  invitationFilterSelect: {
    minWidth: 170,
  },
  employeeCell: {
    minWidth: 200,
  },
  employeeNameBlock: {
    minWidth: 0,
  },
  nowrapText: {
    whiteSpace: 'nowrap',
  },
  monoIdText: {
    fontVariantNumeric: 'tabular-nums',
    fontWeight: 600,
    whiteSpace: 'nowrap',
  },
  genderText: {
    textTransform: 'capitalize',
    whiteSpace: 'nowrap',
  },
  roleChip: {
    fontSize: '0.75rem',
    height: 24,
    fontWeight: 600,
    backgroundColor: colors.lightGrayBg,
    borderColor: colors.border,
    color: colors.foreground,
  },
  actionsRow: {
    display: 'flex',
    justifyContent: 'flex-start',
    alignItems: 'center',
    gap: 0.5,
    whiteSpace: 'nowrap',
  },
  clearButton: {
    minWidth: 70,
    height: 40,
    mt: -2.5,
  },
  detailsAvatar: {
    width: 56,
    height: 56,
    fontSize: '1.25rem',
  },
  detailsLabel: {
    minWidth: 140,
  },
};
