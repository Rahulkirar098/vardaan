import { Box, Stack } from '@mui/material';
import { AppIcon, AppText } from '../../common';
import { featureStyles } from './styles';

export function FeatureCardHeader({
  icon: Icon,
  title,
  subtitle,
  rightContent = null,
}) {
  return (
    <Box sx={featureStyles.headerRow}>
      <Stack direction="row" spacing={1.25} alignItems="center">
        {Icon && (
          <Box sx={featureStyles.iconBox}>
            <AppIcon icon={Icon} size="md" color="primary" />
          </Box>
        )}
        <Box sx={featureStyles.headerTitleGroup}>
          <AppText variant="h6" sx={featureStyles.titleText}>
            {title}
          </AppText>
          {subtitle && (
            <AppText variant="caption" sx={featureStyles.subtitleText}>
              {subtitle}
            </AppText>
          )}
        </Box>
      </Stack>

      {rightContent}
    </Box>
  );
}

export default FeatureCardHeader;
