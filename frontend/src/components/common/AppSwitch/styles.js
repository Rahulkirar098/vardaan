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
    width: 50,
    height: 30,
    padding: 0,
    overflow: 'visible',
    '& .MuiSwitch-switchBase': {
      padding: 0,
      margin: '2px',
      transitionDuration: '240ms',
      '&.Mui-checked': {
        transform: 'translateX(20px)',
        color: colors.white,
        '& + .MuiSwitch-track': {
          backgroundColor: colors.glass.iosGreen,
          opacity: 1,
          border: 0,
        },
      },
    },
    '& .MuiSwitch-thumb': {
      boxSizing: 'border-box',
      width: 26,
      height: 26,
      backgroundColor: colors.white,
      boxShadow: '0 2px 6px rgba(0, 0, 0, 0.22), 0 0 1px rgba(0, 0, 0, 0.12)',
    },
    '& .MuiSwitch-track': {
      borderRadius: 15,
      backgroundColor: 'rgba(120, 120, 128, 0.24)',
      opacity: 1,
      transition: 'background-color 240ms ease',
    },
  },
};
