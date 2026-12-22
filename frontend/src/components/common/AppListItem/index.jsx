import { Box, Typography } from '@mui/material';
import listItemStyles from './styles';

export const AppListItem = ({ label, value, sx = {} }) => (
  <Box sx={{ ...listItemStyles.row, ...sx }}>
    <Typography variant="body2" sx={listItemStyles.label}>
      {label}
    </Typography>
    <Typography variant="body2" sx={listItemStyles.value}>
      {value === null || value === undefined || value === '' ? '—' : value}
    </Typography>
  </Box>
);

export const InfoRow = AppListItem;
export default AppListItem;
