import { isValidElement } from 'react';
import { Box, Stack, Typography } from '@mui/material';
import {
  StyledKpiContainer,
  StyledKpiTitle,
  StyledKpiValue,
  StyledKpiIconContainer,
} from './styles';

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
  onClick,
  active = false,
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
    <StyledKpiContainer
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onClick={onClick}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick(e);
              }
            }
          : undefined
      }
      sx={{
        ...(color ? { borderLeftColor: color } : {}),
        ...(onClick ? { cursor: 'pointer' } : {}),
        ...(active && color
          ? {
              borderColor: color,
              boxShadow: `0 0 0 2px ${color}33`,
            }
          : {}),
        ...sx,
      }}
    >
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
