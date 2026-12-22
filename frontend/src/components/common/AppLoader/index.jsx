import { Box, CircularProgress, Typography } from '@mui/material';
import loaderStyles from './styles';

export const AppLoader = ({
  label = 'Loading...',
  height = '100%',
  size = 40,
  py = 4,
  sx = {},
}) => (
  <Box sx={{ ...loaderStyles.inlineContainer(py, height), ...sx }}>
    <CircularProgress size={size} sx={loaderStyles.spinner} />
    {label && (
      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>
    )}
  </Box>
);

export const MainContentLoader = ({ label = 'Loading...' }) => (
  <Box sx={loaderStyles.mainContainer}>
    <CircularProgress size={40} thickness={4} sx={loaderStyles.spinner} />
    {label && (
      <Typography variant="body2" sx={loaderStyles.mainLabel}>
        {label}
      </Typography>
    )}
  </Box>
);

export const Loading = AppLoader;
export default AppLoader;
