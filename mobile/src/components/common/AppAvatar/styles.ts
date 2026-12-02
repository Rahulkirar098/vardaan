import { StyleSheet } from 'react-native';
import { colors, iconSize, radius, sizing } from '../../../theme';
import { moderateScale } from '../../../utils/scale';
import type { AppAvatarSize, AppAvatarStatus } from './types';

export const AVATAR_DIMENSIONS: Record<AppAvatarSize, number> = {
  small: sizing.avatarSm,
  medium: sizing.avatarMd,
  large: sizing.avatarLg,
  xlarge: moderateScale(68),
};

export const AVATAR_FONT_SIZES: Record<AppAvatarSize, number> = {
  small: moderateScale(12, 0.3),
  medium: moderateScale(16, 0.3),
  large: moderateScale(20, 0.3),
  xlarge: moderateScale(24, 0.3),
};

export const AVATAR_ICON_SIZES: Record<AppAvatarSize, keyof typeof iconSize> = {
  small: 'sm',
  medium: 'md',
  large: 'lg',
  xlarge: 'xl',
};

export const STATUS_DOT_SIZES: Record<AppAvatarSize, number> = {
  small: moderateScale(8),
  medium: moderateScale(10),
  large: moderateScale(12),
  xlarge: moderateScale(14),
};

export const STATUS_COLORS: Record<AppAvatarStatus, string> = {
  online: colors.success,
  offline: colors.textDisabled,
  busy: colors.error,
  away: colors.warning,
};

export const styles = StyleSheet.create({
  wrapper: {
    position: 'relative',
    alignSelf: 'flex-start',
  },
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderRadius: radius.full,
    backgroundColor: colors.surfaceGreen,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  statusDot: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    borderRadius: radius.full,
    borderWidth: 2,
    borderColor: colors.white,
  },
});

export default styles;
