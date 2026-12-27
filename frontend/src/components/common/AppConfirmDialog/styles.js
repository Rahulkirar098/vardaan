import { colors, radius } from '../../../theme';

export const confirmDialogStyles = {
  titleRow: { px: 3, pt: 2.5, pb: 1.5, display: 'flex', alignItems: 'center', gap: 1.5 },
  iconBox: (isDanger) => ({
    width: 36,
    height: 36,
    borderRadius: `${radius.md}px`,
    backgroundColor: isDanger ? colors.status.danger.light : colors.glass.surfaceSubtle,
    border: `1px solid ${isDanger ? colors.status.danger.border : colors.glass.borderOuter}`,
    color: isDanger ? colors.status.danger.main : colors.primary,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  }),
  content: { px: 3, py: 1.5 },
  message: { color: colors.secondaryText, whiteSpace: 'pre-line' },
  actions: { px: 3, pb: 2.5, pt: 1.5, gap: 1 },
};

export default confirmDialogStyles;
