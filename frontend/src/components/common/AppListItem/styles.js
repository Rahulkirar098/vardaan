import { colors } from '../../../theme';

export const listItemStyles = {
  row: {
    display: 'grid',
    gridTemplateColumns: { xs: '1fr', sm: '190px 1fr' },
    gap: { xs: 0.25, sm: 2 },
    alignItems: 'baseline',
    py: '12px',
    borderBottom: `1px solid ${colors.borderSoft}`,
    '&:last-of-type': { borderBottom: 'none' },
  },
  label: { color: colors.textSecondary, fontWeight: 500 },
  value: { fontWeight: 600, color: colors.textPrimary, wordBreak: 'break-word' },
};

export default listItemStyles;
