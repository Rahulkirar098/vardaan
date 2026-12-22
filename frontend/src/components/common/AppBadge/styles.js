import { Chip } from '@mui/material';
import { styled } from '@mui/material/styles';
import { colors } from '../../../theme';

export const STATUS_MAP = {
  active: { bg: colors.primary, color: colors.white, border: colors.primary },
  accepted: { bg: colors.primary, color: colors.white, border: colors.primary },
  verified: { bg: colors.primary, color: colors.white, border: colors.primary },
  approved: { bg: colors.status.success.light, color: colors.status.success.text, border: colors.status.success.border },
  present: { bg: colors.status.success.light, color: colors.status.success.text, border: colors.status.success.border },
  half_day: { bg: colors.status.warning.light, color: colors.status.warning.text, border: colors.status.warning.border },
  'half day': { bg: colors.status.warning.light, color: colors.status.warning.text, border: colors.status.warning.border },
  absent: { bg: colors.status.danger.light, color: colors.status.danger.text, border: colors.status.danger.border },
  not_checked_in: { bg: colors.background, color: colors.textSecondary, border: colors.border },
  'not checked in': { bg: colors.background, color: colors.textSecondary, border: colors.border },
  weekly_off: { bg: colors.primaryLight, color: colors.textSecondary, border: colors.border },
  'weekly off': { bg: colors.primaryLight, color: colors.textSecondary, border: colors.border },
  on_leave: { bg: colors.status.info.light, color: colors.status.info.text, border: colors.status.info.border },
  'on leave': { bg: colors.status.info.light, color: colors.status.info.text, border: colors.status.info.border },
  leave: { bg: colors.status.info.light, color: colors.status.info.text, border: colors.status.info.border },
  pending: { bg: colors.status.warning.light, color: colors.status.warning.text, border: colors.status.warning.border },
  invited: { bg: colors.status.warning.light, color: colors.status.warning.text, border: colors.status.warning.border },
  inactive: { bg: colors.background, color: colors.textSecondary, border: colors.border },
  expired: { bg: colors.background, color: colors.textSecondary, border: colors.border },
  rejected: { bg: colors.status.danger.light, color: colors.status.danger.text, border: colors.status.danger.border },
  cancelled: { bg: colors.background, color: colors.textSecondary, border: colors.border },
  revoked: { bg: colors.status.danger.light, color: colors.status.danger.text, border: colors.status.danger.border },
};

export const StyledChip = styled(Chip, {
  shouldForwardProp: (prop) => prop !== 'statusKey',
})(({ statusKey }) => {
  const conf = STATUS_MAP[statusKey] || STATUS_MAP.inactive;
  return {
    height: 24,
    fontSize: '0.75rem',
    fontWeight: 600,
    borderRadius: 9999,
    backgroundColor: conf.bg,
    color: conf.color,
    border: `1px solid ${conf.border}`,
    '& .MuiChip-label': {
      px: 1.25,
    },
  };
});

export default { STATUS_MAP, StyledChip };
