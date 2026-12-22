import { colors } from '../../../../theme/tokens';

export const LEAVE_TYPES = [
  { key: 'CASUAL', label: 'Casual Leave', color: colors.strongBlue },
  { key: 'SICK', label: 'Sick Leave', color: colors.status.warning.main },
  { key: 'ANNUAL', label: 'Annual Leave', color: colors.status.success.main },
  { key: 'EMERGENCY', label: 'Emergency Leave', color: colors.status.danger.main },
  { key: 'UNPAID', label: 'Unpaid Leave', color: colors.status.neutral.main },
];

export const getLeaveTypeMeta = (type) =>
  LEAVE_TYPES.find((t) => t.key === type) || {
    key: type,
    label: type || 'Leave',
    color: colors.status.neutral.main,
  };
