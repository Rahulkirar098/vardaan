import { Box, CircularProgress, Typography } from '@mui/material';
import { colors } from '../../../theme/colors';

export const AppLoader = ({
  label = 'Loading...',
  height = '100%',
  size = 40,
  py = 4,
  sx = {},
}) => (
  <Box
    sx={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 1.5,
      py,
      height,
      ...sx,
    }}
  >
    <CircularProgress size={size} sx={{ color: colors.primary }} />
    {label && (
      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>
    )}
  </Box>
);

export const MainContentLoader = ({ label = 'Loading...' }) => (
  <Box
    sx={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '400px',
      height: '100%',
      width: '100%',
      py: 8,
      gap: 2,
    }}
  >
    <CircularProgress
      size={40}
      thickness={4}
      sx={{
        color: colors.primary,
      }}
    />
    {label && (
      <Typography
        variant="body2"
        sx={{
          color: 'text.secondary',
          fontWeight: 500,
          letterSpacing: '0.01em',
        }}
      >
        {label}
      </Typography>
    )}
  </Box>
);

export const Loading = AppLoader;
export default AppLoader;
