import { Box } from '@mui/material';
import { AppText } from '../../common';
import { featureStyles } from './styles';

export function FeatureStatTile({ label, value }) {
  return (
    <Box sx={featureStyles.statTile}>
      <AppText variant="caption" sx={featureStyles.statTileLabel}>
        {label}
      </AppText>
      <AppText variant="body1" sx={featureStyles.statTileValue}>
        {value}
      </AppText>
    </Box>
  );
}

export default FeatureStatTile;
