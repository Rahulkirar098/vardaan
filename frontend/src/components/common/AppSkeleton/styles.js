import { colors, radius } from '../../../theme';

export const skeletonStyles = {
  group: (gap = 1) => ({
    display: 'flex',
    flexDirection: 'column',
    gap,
    width: '100%',
  }),
  base: (borderRadius = 'sm', sx) => {
    const resolvedRadius =
      typeof borderRadius === 'number'
        ? borderRadius
        : radius[borderRadius] ?? radius.sm;
    return {
      borderRadius: `${resolvedRadius}px`,
      bgcolor: colors.border,
      opacity: 0.45,
      ...sx,
    };
  },
};
