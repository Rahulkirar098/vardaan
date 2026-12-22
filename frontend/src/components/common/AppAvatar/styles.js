import { colors } from '../../../theme';

export const getAvatarSx = (size, sx = {}) => ({
  width: size,
  height: size,
  backgroundColor: colors.primary,
  color: colors.white,
  fontSize: Math.round(size * 0.38),
  fontWeight: 600,
  flexShrink: 0,
  ...sx,
});

export default { getAvatarSx };
