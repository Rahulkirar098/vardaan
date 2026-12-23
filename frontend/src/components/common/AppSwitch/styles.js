import { colors } from '../../../theme';

export const switchStyles = {
  container: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 2,
    width: '100%',
  },
  textGroup: {
    flex: 1,
    minWidth: 0,
  },
  label: {
    fontWeight: 600,
    color: colors.textPrimary,
  },
  description: {
    color: colors.textSecondary,
    display: 'block',
    mt: 0.25,
  },
  control: {
    '& .MuiSwitch-switchBase.Mui-checked': {
      color: colors.primary,
    },
    '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
      backgroundColor: colors.primary,
    },
  },
};
