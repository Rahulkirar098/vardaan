import { StyleSheet } from 'react-native';
import { glassColors } from './colors';
import { radius } from './radius';
import { shadows } from './shadows';
import { spacing } from './spacing';

/**
 * Shared iOS Liquid Glass presets for screen surfaces, nested panels, tiles, and tab containers.
 * Uses crisp white specular top/left borders with soft translucent fills and elevation:0 on Android
 * so dark Android hardware elevation shadows never bleed through semi-transparent glass layers.
 */
export const glassPresets = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: glassColors.borderLight,
    borderBottomColor: glassColors.border,
    borderRightColor: glassColors.border,
    borderTopColor: glassColors.highlight,
    backgroundColor: glassColors.surface,
    ...shadows.glass,
  },
  cardElevated: {
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: glassColors.borderLight,
    borderBottomColor: glassColors.border,
    borderRightColor: glassColors.border,
    borderTopColor: glassColors.highlight,
    backgroundColor: glassColors.surfaceStrong,
    ...shadows.glassModal,
  },
  tile: {
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: glassColors.borderLight,
    borderBottomColor: glassColors.border,
    backgroundColor: glassColors.surfaceSubtle,
  },
  panel: {
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: glassColors.borderLight,
    borderBottomColor: glassColors.border,
    borderTopColor: glassColors.highlight,
    backgroundColor: glassColors.surfaceSubtle,
  },
  tabsContainer: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: glassColors.borderLight,
    borderBottomColor: glassColors.border,
    borderTopColor: glassColors.highlight,
    backgroundColor: glassColors.surface,
    overflow: 'hidden',
    ...shadows.glass,
  },
  subTabsContainer: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: glassColors.borderLight,
    borderBottomColor: glassColors.border,
    borderTopColor: glassColors.highlight,
    backgroundColor: glassColors.surfaceSubtle,
    padding: spacing.xs,
  },
  pill: {
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: glassColors.borderLight,
    borderBottomColor: glassColors.border,
    borderTopColor: glassColors.highlight,
    backgroundColor: glassColors.surfaceStrong,
  },
  pillActive: {
    borderColor: glassColors.iosGreen,
    backgroundColor: glassColors.greenTint,
  },
});

export default glassPresets;
