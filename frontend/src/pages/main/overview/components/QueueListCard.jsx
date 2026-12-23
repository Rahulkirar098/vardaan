import { Box, Chip, Stack } from '@mui/material';
import { ArrowForwardRounded } from '@mui/icons-material';
import {
  AppButton,
  AppText,
  InitialsAvatar,
  StatusBadge,
  StyledPanel,
} from '../../../../components/common';
import { colors } from '../../../../theme/tokens';

export function QueueListCard({
  title,
  subtitle,
  count,
  items = [],
  emptyMessage = 'Nothing requires attention right now.',
  actionLabel = 'View All',
  onAction,
}) {
  return (
    <StyledPanel
      sx={{
        p: 3,
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      <Box>
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="flex-start"
          spacing={1.5}
          sx={{ mb: 2 }}
        >
          <Box sx={{ minWidth: 0 }}>
            <Stack direction="row" spacing={1} alignItems="center">
              <AppText variant="subtitle1" sx={{ fontWeight: 800, color: colors.foreground }}>
                {title}
              </AppText>
              {typeof count === 'number' ? (
                <Chip
                  label={count}
                  size="small"
                  sx={{
                    height: 20,
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    bgcolor: count > 0 ? colors.warningLight : colors.primaryLight,
                    color: count > 0 ? colors.warning : colors.secondaryText,
                  }}
                />
              ) : null}
            </Stack>
            {subtitle ? (
              <AppText variant="caption" sx={{ color: colors.secondaryText, display: 'block', mt: 0.25 }}>
                {subtitle}
              </AppText>
            ) : null}
          </Box>

          {onAction ? (
            <AppButton
              size="small"
              variant="text"
              endIcon={<ArrowForwardRounded fontSize="small" />}
              onClick={onAction}
              sx={{ flexShrink: 0 }}
            >
              {actionLabel}
            </AppButton>
          ) : null}
        </Stack>

        {items.length === 0 ? (
          <Box
            sx={{
              p: 2.5,
              borderRadius: '10px',
              bgcolor: colors.background,
              border: `1px dashed ${colors.border}`,
              textAlign: 'center',
            }}
          >
            <AppText variant="body2" sx={{ color: colors.secondaryText }}>
              {emptyMessage}
            </AppText>
          </Box>
        ) : (
          <Stack spacing={1.25}>
            {items.map((item) => (
              <Box
                key={item.id}
                onClick={onAction}
                role={onAction ? 'button' : undefined}
                tabIndex={onAction ? 0 : undefined}
                sx={{
                  p: 1.5,
                  borderRadius: '10px',
                  border: `1px solid ${colors.border}`,
                  bgcolor: colors.background,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 1.5,
                  cursor: onAction ? 'pointer' : 'default',
                  '&:hover': onAction
                    ? { borderColor: colors.primary, bgcolor: colors.card }
                    : undefined,
                }}
              >
                <Stack direction="row" spacing={1.25} alignItems="center" sx={{ minWidth: 0, flex: 1 }}>
                  {item.avatarName ? (
                    <InitialsAvatar name={item.avatarName} size={32} />
                  ) : null}
                  <Box sx={{ minWidth: 0, flex: 1 }}>
                    <AppText variant="body2" noWrap sx={{ fontWeight: 700, color: colors.foreground }}>
                      {item.primary}
                    </AppText>
                    {item.secondary ? (
                      <AppText variant="caption" noWrap sx={{ color: colors.secondaryText, display: 'block' }}>
                        {item.secondary}
                      </AppText>
                    ) : null}
                  </Box>
                </Stack>

                <Stack direction="row" spacing={1} alignItems="center" sx={{ flexShrink: 0 }}>
                  {item.tag ? (
                    <Chip
                      label={item.tag}
                      size="small"
                      variant="outlined"
                      sx={{ height: 22, fontSize: '0.7rem', fontWeight: 600 }}
                    />
                  ) : null}
                  {item.status ? <StatusBadge status={item.status} /> : null}
                </Stack>
              </Box>
            ))}
          </Stack>
        )}
      </Box>
    </StyledPanel>
  );
}
