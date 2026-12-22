import { isValidElement } from 'react';
import { Box, Stack, Typography } from '@mui/material';
import { styled } from '@mui/material/styles';
import { colors as themeColors, radius, shadows } from '../../../theme';

const StyledKpiContainer = styled(Box)(({ theme }) => {
  const colors = theme.custom?.colors || themeColors;
  return {
    padding: '16px 20px',
    width: '100%',
    height: '100%',
    minHeight: 90,
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    borderRadius: `${radius.lg}px`,
    border: `1px solid ${colors.border || themeColors.border}`,
    borderLeft: `3px solid ${colors.primary || themeColors.primary}`,
    backgroundColor: colors.surface || themeColors.surface,
    boxShadow: shadows.sm,
    boxSizing: 'border-box',
    transition: 'all 150ms cubic-bezier(0.4, 0, 0.2, 1)',
    '&:hover': {
      borderColor: colors.primary || themeColors.primary,
      boxShadow: shadows.md,
    },
  };
});

const StyledKpiTitle = styled(Typography)(({ theme }) => ({
  fontSize: '0.875rem', // 14px (mobile bodySmall)
  fontWeight: 600,
  color: theme.palette.text.secondary || themeColors.textSecondary,
  lineHeight: 1.25,
}));

const StyledKpiValue = styled(Typography)(({ theme }) => ({
  fontSize: '1.625rem', // 26px (mobile h2)
  fontWeight: 700,
  color: theme.palette.text.primary || themeColors.textPrimary,
  letterSpacing: '-0.02em',
  lineHeight: 1.2,
  margin: '4px 0',
}));

const StyledKpiIconContainer = styled(Box)(({ theme }) => {
  const colors = theme.custom?.colors || themeColors;
  return {
    width: 34,
    height: 34,
    borderRadius: `${radius.md}px`,
    backgroundColor: colors.surfaceGreen || themeColors.surfaceGreen,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  };
});

export const KPICard = ({
  title,
  label,
  value,
  icon: IconProp,
  subtitle,
  description,
  hint,
  footer,
  color,
  sx = {},
}) => {
  const cardTitle = title || label;
  const cardFooter = footer || subtitle || description || hint;

  const renderIcon = () => {
    if (!IconProp) return null;
    if (isValidElement(IconProp)) {
      return IconProp;
    }
    const IconComponent = IconProp;
    return <IconComponent sx={{ fontSize: 18, color: color || 'primary.main' }} />;
  };

  return (
    <StyledKpiContainer sx={sx}>
      <Stack spacing={0.5} sx={{ height: '100%', justifyContent: 'space-between' }}>
        {/* Header: Title at TOP-LEFT, Icon Container at TOP-RIGHT */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <StyledKpiTitle>
            {cardTitle}
          </StyledKpiTitle>
          {IconProp && (
            <StyledKpiIconContainer>
              {renderIcon()}
            </StyledKpiIconContainer>
          )}
        </Box>

        {/* Body: Large Bold 24px Value */}
        <StyledKpiValue>
          {value !== undefined && value !== null ? value : '-'}
        </StyledKpiValue>

        {/* Footer / Description */}
        {cardFooter && (
          <Box sx={{ pt: 0.1, mt: 'auto' }}>
            {typeof cardFooter === 'string' ? (
              <Typography
                variant="body2"
                sx={{ fontSize: '0.75rem', color: 'text.secondary', fontWeight: 500 }}
              >
                {cardFooter}
              </Typography>
            ) : (
              cardFooter
            )}
          </Box>
        )}
      </Stack>
    </StyledKpiContainer>
  );
};

export const AppStatCard = KPICard;
export default KPICard;


export { KPICardWithAction } from './KPICardWithAction';
