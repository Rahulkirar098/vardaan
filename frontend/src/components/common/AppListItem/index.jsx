import { Box, Typography } from '@mui/material';
import { colors } from '../../../theme/colors';

export const AppListItem = ({ label, value, sx = {} }) => (
  <Box
    sx={{
      display: 'grid',
      gridTemplateColumns: { xs: '1fr', sm: '190px 1fr' },
      gap: { xs: 0.25, sm: 2 },
      alignItems: 'baseline',
      py: '12px',
      borderBottom: `1px solid ${colors.borderSoft}`,
      '&:last-of-type': { borderBottom: 'none' },
      ...sx,
    }}
  >
    <Typography variant="body2" sx={{ color: colors.textSecondary, fontWeight: 500 }}>
      {label}
    </Typography>
    <Typography
      variant="body2"
      sx={{ fontWeight: 600, color: colors.textPrimary, wordBreak: 'break-word' }}
    >
      {value === null || value === undefined || value === '' ? '—' : value}
    </Typography>
  </Box>
);

export const InfoRow = AppListItem;
export default AppListItem;
