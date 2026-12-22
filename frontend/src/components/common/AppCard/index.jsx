import { Box, Stack, Typography } from '@mui/material';
import { styled } from '@mui/material/styles';
import { colors, radius, shadows, uiStyles } from '../../../theme';

export const GlassCard = styled(Box)(({ theme }) => ({
  backgroundColor: theme.palette.background.paper || colors.surface,
  border: `1px solid ${theme.palette.divider || colors.border}`,
  boxShadow: shadows.sm,
  borderRadius: `${radius.lg}px`,
  transition: 'box-shadow 180ms ease, background-color 180ms ease',
}));

export const AppCard = GlassCard;

export const SectionCard = ({ title, subtitle, action, children, sx = {}, contentSx = {} }) => (
  <GlassCard sx={{ p: { xs: 2.25, sm: 3 }, ...sx }}>
    <Stack spacing={2.5}>
      {(title || action) && (
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1.5}
          sx={{
            alignItems: { xs: 'flex-start', sm: 'center' },
            justifyContent: 'space-between',
          }}
        >
          <Box sx={{ minWidth: 0 }}>
            {title && (
              <Typography variant="h6" sx={uiStyles.cardTitle}>
                {title}
              </Typography>
            )}
            {subtitle && (
              <Typography variant="body2" sx={{ color: colors.textSecondary, mt: 0.25 }}>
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
