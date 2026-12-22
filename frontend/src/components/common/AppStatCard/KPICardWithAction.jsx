import { isValidElement } from 'react';
import { Box, Button, Stack, Typography } from '@mui/material';
import { colors } from '../../../theme';
import { actionCardStyles } from './styles';

export const KPICardWithAction = ({
  title,
  label,
  value,
  icon: IconProp,
  subtitle,
  description,
  hint,
  footer,
  actionLabel,
  onAction,
  actionButton,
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
    return <IconComponent sx={{ fontSize: 18, color: color || colors.primary }} />;
  };

  return (
    <Box
      sx={{
        ...actionCardStyles.card,
        ...sx,
      }}
    >
      <Stack spacing={0.5} sx={{ height: '100%', justifyContent: 'space-between' }}>
        {/* Header: Title at TOP-LEFT, Icon Container at TOP-RIGHT */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Typography sx={actionCardStyles.title}>
            {cardTitle}
          </Typography>
          {IconProp && (
            <Box sx={actionCardStyles.iconContainer}>
              {renderIcon()}
            </Box>
          )}
        </Box>

        {/* Body: Large Bold Value */}
        <Typography sx={actionCardStyles.value}>
          {value !== undefined && value !== null ? value : '-'}
        </Typography>

        {/* Bottom Container (Description + Action) */}
        <Stack spacing={0.5} sx={{ pt: 0.1, mt: 'auto' }}>
          {cardFooter && (
            typeof cardFooter === 'string' ? (
              <Typography variant="body2" sx={actionCardStyles.footer}>
                {cardFooter}
              </Typography>
            ) : (
              cardFooter
            )
          )}

          {(actionButton || actionLabel || onAction) && (
            <Box>
              {actionButton ? (
                actionButton
              ) : (
                <Button
                  variant="outlined"
                  size="small"
                  fullWidth
                  onClick={onAction}
                  sx={actionCardStyles.actionBtn}
                >
                  {actionLabel || 'Action'}
                </Button>
              )}
            </Box>
          )}
        </Stack>
      </Stack>
    </Box>
  );
};

