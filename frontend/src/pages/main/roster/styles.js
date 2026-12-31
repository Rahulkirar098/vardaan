import { colors, uiStyles } from '../../../theme/tokens';
import { getTodayDateStr } from '../../../utils/date';

export const createRosterItemId = (prefix) =>
  `${prefix}-${globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`}`;

export const getRosterDateKey = (date) => {
  if (!date) return '';
  if (typeof date === 'string') {
    const trimmed = date.trim();
    const match = trimmed.match(/^(\d{4}-\d{2}-\d{2})/);
    if (
      match &&
      (!trimmed.includes('T') ||
        /T(?:00|12):00:00(?:\.000)?Z$/.test(trimmed))
    ) {
      return match[1];
    }
  }
  return getTodayDateStr(new Date(date));
};

export const DEFAULT_ROSTER_COLUMNS = [
  { id: 'col-1', title: 'MORNING', startTime: '08:00', endTime: '14:00', order: 1 },
  { id: 'col-2', title: 'AFTERNOON', startTime: '14:00', endTime: '20:00', order: 2 },
  { id: 'col-3', title: 'NIGHT', startTime: '20:00', endTime: '08:00', order: 3 },
];

export const DEFAULT_ROSTER_DUTY_AREAS = [
  { id: 'da-1', name: 'GENERAL WARD FEMALE + MALE + DAY CARE WARD', order: 1 },
  { id: 'da-2', name: 'PRIVATE WARD + LABOUR ROOM (2ND FLOOR)', order: 2 },
  { id: 'da-3', name: 'NICU 2ND FLOOR', order: 3 },
  { id: 'da-4', name: 'PICU', order: 4 },
  { id: 'da-5', name: 'ICU 3RD FLOOR + PRIVATE WARD', order: 5 },
  { id: 'da-6', name: 'OT', order: 6 },
];

export const DEFAULT_TEMPLATE_COLUMNS = [
  { id: 'col-1', title: 'MORNING', startTime: '08:00', endTime: '16:00', order: 1 },
  { id: 'col-2', title: 'EVENING', startTime: '16:00', endTime: '00:00', order: 2 },
  { id: 'col-3', title: 'NIGHT', startTime: '00:00', endTime: '08:00', order: 3 },
];

export const DEFAULT_TEMPLATE_DUTY_AREAS = [
  { id: 'da-1', name: 'ICU', order: 1 },
  { id: 'da-2', name: 'EMERGENCY', order: 2 },
  { id: 'da-3', name: 'OPD', order: 3 },
  { id: 'da-4', name: 'OT', order: 4 },
];

export const rosterStyles = {
  tabsBarWrap: uiStyles.tabsBarWrap,
  tabsSx: uiStyles.tabsSx,
  subTabsWrap: uiStyles.subTabsWrap,
  subTabBtn: uiStyles.subTabBtn,
  sectionHeading: uiStyles.sectionHeading,
  sectionSubheading: uiStyles.sectionSubheading,
  cardTitle: uiStyles.cardTitle,
  cardSurface: uiStyles.cardSurface,
  rosterCard: {
    ...uiStyles.cardPadding,
    ...uiStyles.cardSurface,
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
  },
  emptyCard: {
    p: { xs: 3, sm: 4 },
  },
  switcherCard: {
    p: 1.5,
    px: 2,
    mb: 2.5,
    borderRadius: '12px',
    border: `1px solid ${colors.border}`,
    bgcolor: colors.background,
  },
  summaryCard: {
    ...uiStyles.cardPadding,
    ...uiStyles.cardSurface,
    mb: 2.5,
  },
  dateSelectorCard: {
    p: 2,
    mb: 2.5,
    borderRadius: '16px',
    border: `1px solid ${colors.border}`,
    bgcolor: colors.background,
  },
  datePillButton: {
    minWidth: 58,
    px: 1.25,
    py: 0.75,
    borderRadius: '10px',
    borderColor: colors.border,
    display: 'flex',
    flexDirection: 'column',
    lineHeight: 1.15,
    textTransform: 'none',
  },
  matrixContainer: (colCount) => ({
    borderRadius: '16px',
    border: `1px solid ${colors.border}`,
    boxShadow: '0 2px 6px rgba(15,23,42,0.03)',
    overflowX: 'auto',
    width: '100%',
    '& table': {
      borderCollapse: 'collapse',
      width: '100%',
      minWidth: Math.max(850, (colCount || 4) * 160),
    },
  }),
  matrixHeadCell: {
    bgcolor: colors.lightGrayBg,
    color: colors.foreground,
    borderRight: `1px solid ${colors.borderSoft}`,
    borderBottom: `1px solid ${colors.border}`,
    py: 1.5,
    px: 2,
    minWidth: 160,
    whiteSpace: 'nowrap',
  },
  matrixBodyCell: (colCount) => ({
    verticalAlign: 'top',
    p: 2,
    width: `${100 / (colCount || 1)}%`,
    borderRight: `1px solid ${colors.borderSoft}`,
    bgcolor: colors.card,
  }),
  dutyAreaBanner: {
    bgcolor: colors.lightGrayBg,
    p: 1,
    px: 1.25,
    mb: 1.5,
    borderRadius: '8px',
    border: `1px solid ${colors.border}`,
    borderLeft: `3px solid ${colors.primary}`,
  },
  assignmentTile: (isOverride) => ({
    p: 1.25,
    borderLeft: isOverride
      ? `4px solid ${colors.status.warning.main}`
      : `4px solid ${colors.strongBlue}`,
    bgcolor: colors.background,
    border: `1px solid ${colors.border}`,
    borderLeftWidth: '4px',
    borderRadius: '8px',
    position: 'relative',
  }),
  myRosterNextCard: {
    p: { xs: 2, sm: 2.5 },
    borderRadius: '12px',
    borderColor: colors.strongBlue,
    bgcolor: colors.status.info.light,
  },
  myRosterCard: {
    ...uiStyles.cardPadding,
    ...uiStyles.cardSurface,
  },
  myRosterItem: {
    p: 1.75,
    borderRadius: '10px',
    borderColor: colors.border,
    bgcolor: colors.background,
  },
};
