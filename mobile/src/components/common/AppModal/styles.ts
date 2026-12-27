import { StyleSheet } from 'react-native';
import { colors, glassColors, radius, shadows, spacing } from '../../../theme';
import { moderateScale } from '../../../utils/scale';
import type { AppModalSize } from './types';

export const MODAL_MAX_WIDTH: Record<AppModalSize, number | '100%'> = {
  small: moderateScale(300),
  medium: moderateScale(400),
  large: moderateScale(520),
  full: '100%',
};

export const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
  },
  fullOverlay: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: glassColors.backdrop,
  },
  dialog: {
    width: '100%',
    maxHeight: '88%',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: glassColors.borderLight,
    borderBottomColor: glassColors.border,
    borderTopColor: glassColors.highlight,
    overflow: 'hidden',
    ...shadows.glassModal,
  },
  fullDialog: {
    height: '100%',
    maxHeight: '100%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
  },
  headerText: {
    flex: 1,
    minWidth: 0,
    gap: spacing.xs,
  },
  closeButton: {
    padding: spacing.xs,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeButtonPressed: {
    backgroundColor: colors.background,
  },
  bodyScroll: {
    flexGrow: 0,
  },
  bodyContent: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  footer: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: glassColors.border,
    backgroundColor: glassColors.surfaceSubtle,
  },
});

export default styles;
