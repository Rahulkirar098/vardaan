import { Box, Stack, Typography } from '@mui/material';
import { uiStyles } from '../../../theme';
import { cardStyles, StyledCard } from './styles';

export const GlassCard = StyledCard;
export const AppCard = GlassCard;

export const SectionCard = ({ title, subtitle, action, children, sx = {}, contentSx = {} }) => (
  <GlassCard sx={{ ...cardStyles.sectionPadding, ...sx }}>
    <Stack spacing={2.5}>
      {(title || action) && (
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1.5}
          sx={cardStyles.headerStack}
        >
          <Box sx={cardStyles.titleBox}>
            {title && (
              <Typography variant="h6" sx={uiStyles.cardTitle}>
                {title}
              </Typography>
            )}
            {subtitle && (
              <Typography variant="body2" sx={cardStyles.subtitle}>
                {subtitle}
              </Typography>
            )}
          </Box>
          {action}
        </Stack>
      )}
      <Box sx={contentSx}>{children}</Box>
    </Stack>
  </GlassCard>
);

export default AppCard;
