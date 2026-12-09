import { StyleSheet } from 'react-native';
import { fontWeight, typography } from '../../../theme';

export const variantStyles = StyleSheet.create({
  h1: typography.h1,
  h2: typography.h2,
  h3: typography.h3,
  body: typography.body,
  bodySmall: typography.bodySmall,
  caption: typography.caption,
  label: {
    ...typography.bodySmall,
    fontWeight: fontWeight.medium,
  },
});

export const weightStyles = StyleSheet.create({
  regular: { fontWeight: fontWeight.regular },
  medium: { fontWeight: fontWeight.medium },
  semibold: { fontWeight: fontWeight.semiBold },
  bold: { fontWeight: fontWeight.bold },
});
