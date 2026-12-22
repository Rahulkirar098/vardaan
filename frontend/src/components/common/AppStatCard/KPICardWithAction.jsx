import { isValidElement } from 'react';
import { Box, Button, Stack, Typography } from '@mui/material';
import { colors, radius, shadows } from '../../../theme';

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
        p: 1.5,
        px: 2,
        width: '100%',
        height: '100%',
        minHeight: 88,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        borderRadius: `${radius.lg}px`,
        border: `1px solid ${colors.border}`,
        borderLeft: `3px solid ${colors.primary}`,
        backgroundColor: colors.surface,
        boxShadow: shadows.sm,
        boxSizing: 'border-box',
        transition: 'all 150ms ease',
        '&:hover': {
          borderColor: colors.primary,
          boxShadow: shadows.md,
        },
        ...sx,
      }}
    >
      <Stack spacing={0.5} sx={{ height: '100%', justifyContent: 'space-between' }}>
        {/* Header: Title at TOP-LEFT, Icon Container at TOP-RIGHT */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Typography
            sx={{
              fontSize: '0.875rem',
              fontWeight: 600,
              color: colors.textSecondary,
              textTransform: 'none',
              lineHeight: 1.25,
              pr: 1,
            }}
          >
            {cardTitle}
          </Typography>
          {IconProp && (
            <Box
              sx={{
                width: 34,
                height: 34,
                borderRadius: `${radius.md}px`,
                backgroundColor: colors.surfaceGreen,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              {renderIcon()}
            </Box>
          )}
        </Box>

        {/* Body: Large Bold Value */}
        <Typography
          sx={{
            fontSize: '1.625rem',
            fontWeight: 700,
            color: colors.textPrimary,
            letterSpacing: '-0.02em',
            lineHeight: 1.15,
            my: 0.25,
          }}
        >
          {value !== undefined && value !== null ? value : '-'}
        </Typography>

        {/* Bottom Container (Description + Action) */}
        <Stack spacing={0.5} sx={{ pt: 0.1, mt: 'auto' }}>
          {cardFooter && (
            typeof cardFooter === 'string' ? (
              <Typography
                variant="body2"
                sx={{ fontSize: '0.75rem', color: colors.textDisabled, fontWeight: 500 }}
              >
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
                  sx={{
                    borderRadius: `${radius.sm}px`,
                    textTransform: 'none',
                    fontWeight: 600,
                    fontSize: '0.75rem',
                    borderColor: colors.border,
                    color: colors.primary,
                    py: 0.5,
                    '&:hover': {
                      borderColor: colors.primary,
                      backgroundColor: colors.primaryLight,
                    },
                  }}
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

