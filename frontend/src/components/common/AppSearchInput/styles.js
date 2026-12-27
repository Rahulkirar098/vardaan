import { colors, radius, shadows } from '../../../theme';

export const searchInputStyles = {
  root: {
    '& .MuiOutlinedInput-root:not(.MuiInputBase-multiline)': {
      borderRadius: `${radius.full}px`,
      backgroundColor: colors.glass.iosFill,
      backdropFilter: 'blur(16px) saturate(180%)',
      WebkitBackdropFilter: 'blur(16px) saturate(180%)',
      '& fieldset': {
        borderColor: colors.glass.hairline,
      },
      '&.Mui-focused': {
        backgroundColor: colors.glass.surfaceHover,
        boxShadow: shadows.focusRing,
      },
    },
  },
};

export default searchInputStyles;
