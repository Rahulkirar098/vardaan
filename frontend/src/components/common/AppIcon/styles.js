import { colors } from '../../../theme';

export const ICON_SIZE_MAP = {
  xs: 14,
  sm: 16,
  md: 20,
  lg: 24,
  xl: 32,
};

export const resolveIconColor = (color) => {
  if (!color) return colors.textPrimary;
  if (typeof color === 'string' && colors[color]) {
    return colors[color];
  }
  return color;
};

export const getIconSx = ({ size = 'md', color, sx }) => {
  const fontSize = typeof size === 'number' ? size : ICON_SIZE_MAP[size] ?? 20;
  return {
    fontSize,
    color: color ? resolveIconColor(color) : 'inherit',
    flexShrink: 0,
    ...sx,
  };
};
