import { colors } from '../../../theme/tokens';

export const employeeStyles = {
  mainCard: {
    p: { xs: 2, sm: 3 },
  },
  tabsContainer: {
    borderBottom: `1px solid ${colors.border}`,
    mb: 3,
  },
  tabs: {
    minHeight: 40,
    '& .MuiTab-root': {
      minHeight: 40,
      textTransform: 'none',
      fontWeight: 600,
      fontSize: '0.875rem',
      py: 1,
    },
  },
  filterRow: {
    mb: 3,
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
    fontFamily: 'monospace',
    fontWeight: 600,
    whiteSpace: 'nowrap',
  },
  genderText: {
    textTransform: 'capitalize',
    whiteSpace: 'nowrap',
  },
  roleChip: {
    fontSize: '0.75rem',
    height: 22,
    fontWeight: 600,
    backgroundColor: colors.lightGrayBg,
    borderColor: colors.border,
    color: colors.foreground,
  },
  actionsRow: {
    display: 'flex',
    justifyContent: 'flex-end',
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
