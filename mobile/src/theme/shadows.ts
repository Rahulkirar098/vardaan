import { Platform, type ViewStyle } from 'react-native';
import { colors } from './colors';

export const shadows = {
  none: {} satisfies ViewStyle,
  sm: Platform.select<ViewStyle>({
    ios: {
      shadowColor: colors.black,
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.06,
      shadowRadius: 2,
    },
    default: {
      elevation: 0,
    },
  }) ?? {},
  md: Platform.select<ViewStyle>({
    ios: {
      shadowColor: colors.black,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 4,
    },
    default: {
      elevation: 0,
    },
  }) ?? {},
  lg: Platform.select<ViewStyle>({
    ios: {
      shadowColor: colors.black,
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.12,
      shadowRadius: 12,
    },
    default: {
      elevation: 4,
    },
  }) ?? {},
  // Translucent cards must keep elevation: 0 on Android so dark elevation shadows never bleed through rgba() glass.
  glass: Platform.select<ViewStyle>({
    ios: {
      shadowColor: colors.primary,
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.07,
      shadowRadius: 18,
    },
    default: {
      elevation: 0,
    },
  }) ?? {},
  glassModal: Platform.select<ViewStyle>({
    ios: {
      shadowColor: colors.black,
      shadowOffset: { width: 0, height: 14 },
      shadowOpacity: 0.14,
      shadowRadius: 28,
    },
    default: {
      elevation: 0,
    },
  }) ?? {},
} as const;

export type ShadowToken = keyof typeof shadows;
