import { StyledChip } from './styles';

const formatLabel = (value) => {
  const text = String(value || '').trim();
  if (!text) return 'Unknown';

  if (text.toUpperCase() === 'HALF_DAY') return 'Half Day';
  if (text.toUpperCase() === 'PRESENT') return 'Present';
  if (text.toUpperCase() === 'ABSENT') return 'Absent';
  if (text.toUpperCase() === 'NOT_CHECKED_IN') return 'Not Checked In';
  if (text.toUpperCase() === 'WEEKLY_OFF') return 'Weekly Off';
  if (text.toUpperCase() === 'ON_LEAVE' || text.toUpperCase() === 'LEAVE') return 'On Leave';

  return text.charAt(0).toUpperCase() + text.slice(1);
};

export const AppBadge = ({ status, label, size = 'small', sx = {} }) => {
  const key = String(status || 'active').toLowerCase();

  return (
    <StyledChip
      statusKey={key}
      label={label || formatLabel(status || 'active')}
      size={size}
      sx={sx}
    />
  );
};

export const StatusBadge = AppBadge;
export default AppBadge;
