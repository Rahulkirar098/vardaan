import { colors } from '../../../theme/tokens';

export const timePickerStyles = {
  popoverPaper: {
    mt: 0.75,
    p: 2,
    width: { xs: 280, sm: 312 },
    borderRadius: '14px',
    border: `1px solid ${colors.border}`,
    boxShadow: '0 12px 32px rgba(15, 23, 42, 0.14)',
  },
  previewBox: {
    p: 1,
    borderRadius: '10px',
    backgroundColor: colors.background,
    border: `1px solid ${colors.border}`,
    textAlign: 'center',
  },
  previewText: {
    fontWeight: 800,
    color: colors.foreground,
    fontVariantNumeric: 'tabular-nums',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
    gap: 1,
  },
  colLabel: {
    display: 'block',
    textAlign: 'center',
    fontWeight: 700,
    color: colors.secondaryText,
    mb: 0.5,
  },
  scrollCol: {
    maxHeight: 190,
    overflowY: 'auto',
    p: 0.5,
    borderRadius: '10px',
    border: `1px solid ${colors.border}`,
    backgroundColor: colors.background,
    display: 'flex',
    flexDirection: 'column',
    gap: 0.25,
  },
  periodCol: {
    height: 190,
    p: 0.5,
    borderRadius: '10px',
    border: `1px solid ${colors.border}`,
    backgroundColor: colors.background,
  },
  optionButton: (selected, py = 0.5) => ({
    minWidth: 0,
    py,
    borderRadius: '8px',
    fontWeight: selected ? 700 : 500,
    backgroundColor: selected ? colors.primary : 'transparent',
    color: selected ? colors.primaryForeground : colors.foreground,
    '&:hover': {
      backgroundColor: selected ? colors.primaryHover : colors.lightGrayBg,
    },
  }),
};
