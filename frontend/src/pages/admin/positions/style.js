import { colors } from '../../../theme/tokens';

export const AVAILABLE_MODULES = [
  {
    key: 'hrms',
    label: 'HRMS Module',
    description: 'Workforce management, Roster, Attendance & Leaves',
  },
];

export const DEFAULT_SCHEDULE = {
  monday: { workingDay: true, startTime: '09:00', endTime: '18:00' },
  tuesday: { workingDay: true, startTime: '09:00', endTime: '18:00' },
  wednesday: { workingDay: true, startTime: '09:00', endTime: '18:00' },
  thursday: { workingDay: true, startTime: '09:00', endTime: '18:00' },
  friday: { workingDay: true, startTime: '09:00', endTime: '18:00' },
  saturday: { workingDay: true, startTime: '09:00', endTime: '18:00' },
  sunday: { workingDay: false, startTime: null, endTime: null },
};

export const DAYS = [
  { key: 'monday', label: 'Monday', short: 'Mon' },
  { key: 'tuesday', label: 'Tuesday', short: 'Tue' },
  { key: 'wednesday', label: 'Wednesday', short: 'Wed' },
  { key: 'thursday', label: 'Thursday', short: 'Thu' },
  { key: 'friday', label: 'Friday', short: 'Fri' },
  { key: 'saturday', label: 'Saturday', short: 'Sat' },
  { key: 'sunday', label: 'Sunday', short: 'Sun' },
];

export const formatScheduleSummary = (schedule) => {
  if (!schedule) return 'Mon–Sat: 09:00–18:00 | Sun: OFF';

  const items = DAYS.map((d) => {
    const val = schedule[d.key];
    let isWorking = false;
    let start = '09:00';
    let end = '18:00';

    if (typeof val === 'boolean') {
      isWorking = val;
    } else if (val && typeof val === 'object') {
      isWorking = Boolean(val.workingDay);
      start = val.startTime || '09:00';
      end = val.endTime || '18:00';
    }

    return {
      short: d.short,
      isWorking,
      timingKey: isWorking ? `${start}–${end}` : 'OFF',
    };
  });

  const groups = [];
  let cur = null;
  for (const item of items) {
    if (!cur) {
      cur = {
        startDay: item.short,
        endDay: item.short,
        timingKey: item.timingKey,
      };
    } else if (cur.timingKey === item.timingKey) {
      cur.endDay = item.short;
    } else {
      groups.push(cur);
      cur = {
        startDay: item.short,
        endDay: item.short,
        timingKey: item.timingKey,
      };
    }
  }
  if (cur) groups.push(cur);

  return groups
    .map((g) => {
      const dayRange =
        g.startDay === g.endDay ? g.startDay : `${g.startDay}–${g.endDay}`;
      return `${dayRange}: ${g.timingKey}`;
    })
    .join(' | ');
};

export const normalizeScheduleForState = (schedule) => {
  const result = {};
  for (const { key } of DAYS) {
    const val = schedule?.[key];
    if (typeof val === 'boolean') {
      result[key] = {
        workingDay: val,
        startTime: val ? '09:00' : null,
        endTime: val ? '18:00' : null,
      };
    } else if (val && typeof val === 'object') {
      const isWorking = Boolean(val.workingDay);
      result[key] = {
        workingDay: isWorking,
        startTime: isWorking ? val.startTime || '09:00' : null,
        endTime: isWorking ? val.endTime || '18:00' : null,
      };
    } else {
      const defaultIsWorking = key !== 'sunday';
      result[key] = {
        workingDay: defaultIsWorking,
        startTime: defaultIsWorking ? '09:00' : null,
        endTime: defaultIsWorking ? '18:00' : null,
      };
    }
  }
  return result;
};

export const positionStyles = {
  scheduleContainer: {
    p: 2,
    borderRadius: 2,
    bgcolor: colors.background,
    borderColor: colors.border,
  },
  scheduleDayRow: (isWorking) => ({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 1,
    py: 0.75,
    px: 1.5,
    borderRadius: 1.5,
    bgcolor: isWorking ? colors.card : 'transparent',
    border: isWorking
      ? `1px solid ${colors.border}`
      : '1px solid transparent',
  }),
  scheduleDayLabel: {
    minWidth: 70,
  },
  timeInput: {
    width: 130,
    '& .MuiOutlinedInput-input': {
      py: 0.5,
      px: 1,
      fontSize: '0.8125rem',
    },
  },
  offText: {
    fontStyle: 'italic',
    pr: 2,
  },
  rosterChip: {
    fontSize: '0.75rem',
    height: 24,
    fontWeight: 600,
  },
  rosterScheduleHint: {
    fontWeight: 600,
    color: colors.strongBlue,
    display: 'block',
  },
  scheduleSummaryText: {
    fontWeight: 600,
    color: colors.foreground,
    display: 'block',
    maxWidth: 360,
  },
  moduleTagsRow: {
    display: 'flex',
    gap: 0.5,
    flexWrap: 'wrap',
  },
  moduleChip: {
    fontSize: '0.75rem',
    fontWeight: 600,
    height: 24,
  },
  actionsRow: {
    display: 'flex',
    justifyContent: 'flex-start',
    alignItems: 'center',
    gap: 1,
  },
  optionCard: (selected) => ({
    p: 1.5,
    borderRadius: 2,
    cursor: 'pointer',
    borderColor: selected ? colors.strongBlue : colors.border,
    bgcolor: selected ? colors.status.info.light : 'transparent',
    display: 'flex',
    alignItems: 'center',
    gap: 1.5,
    transition: 'all 0.15s ease-in-out',
  }),
  rosterModelNotice: {
    p: 2,
    borderRadius: 2,
    bgcolor: colors.status.info.light,
    borderColor: colors.status.info.border,
    display: 'flex',
    alignItems: 'flex-start',
    gap: 1.5,
  },
  scheduleSectionTitle: {
    color: colors.foreground,
  },
  scheduleSectionSubtitle: {
    display: 'block',
    mb: 1.5,
  },
};
