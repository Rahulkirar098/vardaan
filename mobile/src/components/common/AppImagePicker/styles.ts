import { StyleSheet } from 'react-native';
import { colors, radius, spacing } from '../../../theme';
import { moderateScale } from '../../../utils/scale';

export const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    gap: spacing.sm,
  },
  previewCard: {
    position: 'relative',
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  previewCardError: {
    borderColor: colors.error,
  },
  emptyBox: {
    minHeight: moderateScale(150),
    padding: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.background,
  },
  imageFrame: {
    width: '100%',
    height: moderateScale(180),
    backgroundColor: colors.background,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  removeBadge: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.78)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  metaCol: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
});

export default styles;
