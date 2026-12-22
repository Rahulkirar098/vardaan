import { colors, radius } from '../../../theme';

export const emptyStateStyles = {
  container: { alignItems: 'center', textAlign: 'center', py: 5, px: 2 },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: `${radius.md}px`,
    border: `1px solid ${colors.border}`,
    backgroundColor: colors.background,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: colors.textSecondary,
  },
  title: { fontWeight: 700, fontSize: '1.05rem', color: colors.textPrimary },
  description: { color: colors.textSecondary, maxWidth: 420 },
  actionBtn: { mt: 0.5 },
};

export default emptyStateStyles;
