import { colors } from '../../../theme/tokens';

export const TIMEZONE_OPTIONS = [
  { value: 'Asia/Kolkata', label: 'India — Asia/Kolkata' },
  { value: 'Asia/Dubai', label: 'UAE — Asia/Dubai' },
  { value: 'Asia/Singapore', label: 'Singapore — Asia/Singapore' },
  { value: 'Europe/London', label: 'UK — Europe/London' },
  { value: 'America/New_York', label: 'US East — America/New_York' },
];

export const getTimezoneDisplay = (timezone) => {
  const value = timezone?.trim();
  if (!value) {
    return 'India — Asia/Kolkata';
  }
  const match = TIMEZONE_OPTIONS.find((tz) => tz.value === value);
  return match ? match.label : value;
};

export const hospitalStyles = {
  emptyCard: {
    p: { xs: 3, md: 4 },
  },
  modalFormStack: {
    pt: 0.5,
  },
  infoList: {
    display: 'flex',
    flexDirection: 'column',
  },
  feedbackAlert: {
    mb: 3,
    borderRadius: '10px',
    border: `1px solid ${colors.border}`,
  },
};
