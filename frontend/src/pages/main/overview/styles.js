import { colors, uiStyles } from '../../../theme/tokens';

export const overviewStyles = {
  panelCard: {
    p: 3,
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
  },
  cardStack: {
    height: '100%',
    justifyContent: 'space-between',
  },
  headerRow: {
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: (theme) => ({
    fontSize: '1rem',
    fontWeight: 800,
    color: theme.palette.text.primary,
  }),
  sectionIcon: (theme) => ({
    fontSize: 20,
    color: theme.palette.text.secondary,
  }),
  sectionSubtitle: (theme) => ({
    fontSize: '0.8125rem',
    color: theme.palette.text.secondary,
    mt: 0.5,
  }),
  sectionValueBox: {
    my: 1,
  },
  sectionValue: (theme) => ({
    fontSize: '2rem',
    fontWeight: 800,
    color: theme.palette.text.primary,
    lineHeight: 1.1,
  }),
  sectionValueLabel: (theme) => ({
    fontSize: '0.775rem',
    color: theme.palette.text.secondary,
    mt: 0.5,
    fontWeight: 500,
  }),
  graphSubtitle: (theme) => ({
    fontSize: '0.8125rem',
    color: theme.palette.text.secondary,
    mt: 0.2,
  }),
  graphEmptyText: (theme) => ({
    fontSize: '0.875rem',
    color: theme.palette.text.secondary,
    py: 2,
  }),
  barHeader: {
    justifyContent: 'space-between',
    alignItems: 'center',
    mb: 0.5,
  },
  barLabel: (theme) => ({
    fontSize: '0.8125rem',
    fontWeight: 700,
    color: theme.palette.text.primary,
  }),
  barCount: (theme) => ({
    fontSize: '0.8125rem',
    fontWeight: 800,
    color: theme.palette.text.primary,
  }),
  barTrack: (theme) => ({
    width: '100%',
    height: 8,
    backgroundColor: theme.palette.action.hover,
    borderRadius: 4,
    overflow: 'hidden',
  }),
  barFill: (pct, color) => ({
    width: `${pct}%`,
    height: '100%',
    backgroundColor: color,
    borderRadius: 4,
    transition: 'width 500ms ease-in-out',
  }),
  donutDate: (theme) => ({
    fontSize: '0.75rem',
    fontWeight: 600,
    color: theme.palette.text.secondary,
  }),
  donutWrapper: {
    position: 'relative',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    my: 2.5,
  },
  donutCenter: {
    position: 'absolute',
    textAlign: 'center',
  },
  donutTotal: (theme) => ({
    fontSize: '1.75rem',
    fontWeight: 800,
    color: theme.palette.text.primary,
    lineHeight: 1,
  }),
  donutCaption: (theme) => ({
    fontSize: '0.75rem',
    color: theme.palette.text.secondary,
    fontWeight: 600,
    mt: 0.2,
  }),
  legendGrid: {
    mt: 1,
  },
  legendRow: {
    alignItems: 'center',
  },
  legendDot: (color) => ({
    width: 10,
    height: 10,
    borderRadius: '50%',
    backgroundColor: color,
  }),
  legendLabel: (theme) => ({
    fontSize: '0.8125rem',
    color: theme.palette.text.secondary,
    fontWeight: 600,
  }),
  legendValue: (theme) => ({
    fontSize: '0.8125rem',
    fontWeight: 800,
    color: theme.palette.text.primary,
    ml: 'auto',
  }),
  leaveHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    mb: 2,
  },
  leaveTitle: (theme) => ({
    fontSize: '0.95rem',
    fontWeight: 800,
    color: theme.palette.text.primary,
    letterSpacing: '0.02em',
  }),
  leaveMonth: (theme) => ({
    fontSize: '0.8125rem',
    color: theme.palette.text.secondary,
    mt: 0.3,
    fontWeight: 500,
  }),
  leaveMoreButton: (theme) => ({
    color: theme.palette.text.secondary,
    p: 0.5,
  }),
  leaveRow: {
    p: 1.5,
    px: 2,
    borderRadius: '12px',
    backgroundColor: colors.surfaceGreen,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  leaveLabel: {
    fontSize: '0.875rem',
    fontWeight: 600,
    color: colors.textPrimary,
  },
  leaveRight: {
    display: 'flex',
    alignItems: 'center',
    gap: 2,
  },
  leaveBadge: (bg, color) => ({
    px: 1.5,
    py: 0.35,
    borderRadius: '12px',
    backgroundColor: bg,
    color,
    fontSize: '0.75rem',
    fontWeight: 700,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
  }),
  leaveCount: {
    fontSize: '1rem',
    fontWeight: 700,
    color: colors.textPrimary,
    minWidth: 16,
    textAlign: 'right',
  },
  graphsGrid: (count) => ({
    display: 'grid',
    gridTemplateColumns: {
      xs: '1fr',
      sm: count === 2 ? 'repeat(2, 1fr)' : '1fr',
      md: `repeat(${Math.min(count, 3)}, minmax(0, 1fr))`,
    },
    gap: 2.5,
  }),
  graphCell: {
    display: 'flex',
    flexDirection: 'column',
  },
  rosterCard: {
    ...uiStyles.cardPadding,
    height: '100%',
  },
  rosterTitle: {
    fontSize: '0.75rem',
    fontWeight: 700,
    color: colors.secondaryText,
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
  },
  rosterIcon: {
    color: colors.secondaryText,
    fontSize: 20,
  },
  rosterDutyArea: {
    fontSize: '1.5rem',
    fontWeight: 800,
    color: colors.foreground,
    mt: 1,
  },
  rosterShiftText: {
    fontSize: '0.85rem',
    color: colors.secondaryText,
    mt: 0.5,
  },
  rosterNotes: {
    fontSize: '0.75rem',
    color: colors.secondaryText,
    display: 'block',
    mt: 1,
  },
  rosterEmptyTitle: {
    fontSize: '1.25rem',
    fontWeight: 700,
    color: colors.secondaryText,
    mt: 1,
  },
  rosterEmptySubtitle: {
    fontSize: '0.85rem',
    color: colors.mutedForeground,
    mt: 0.5,
  },
  adminActionsRow: {
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  actionChip: (isWarning) => ({
    fontSize: '0.75rem',
    fontWeight: 700,
    height: 22,
    borderRadius: '8px',
    backgroundColor: isWarning ? colors.warningLight : colors.primaryLight,
    color: isWarning ? colors.warning : colors.textSecondary,
  }),
  operationalGrid: {
    display: 'grid',
    gridTemplateColumns: {
      xs: '1fr',
      md: 'repeat(2, 1fr)',
    },
    gap: 2.5,
  },
};

export default overviewStyles;
