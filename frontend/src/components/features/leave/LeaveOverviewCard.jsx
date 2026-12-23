import { Box, Stack } from '@mui/material';
import { MoreHorizRounded } from '@mui/icons-material';
import { useTheme } from '@mui/material/styles';
import { colors } from '../../../theme/tokens';
import { AppIconButton, AppText, StyledPanel } from '../../common';

export function LeaveOverviewCard({ data, periodLabel }) {
  const theme = useTheme();
  const pending = data?.pending || 0;
  const approved = data?.approved || 0;
  const rejected = data?.rejected || 0;

  const items = [
    {
      label: 'Pending requests',
      tag: 'Pending',
      count: pending,
      bg: colors.warningLight,
      color: colors.warning,
    },
    {
      label: 'Approved requests',
      tag: 'Approved',
      count: approved,
      bg: colors.successLight,
      color: colors.success,
    },
    {
      label: 'Rejected requests',
      tag: 'Rejected',
      count: rejected,
      bg: colors.errorLight,
      color: colors.error,
    },
  ];

  const currentMonthYear = new Date().toLocaleString('en-US', {
    month: 'long',
    year: 'numeric',
  });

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
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            mb: 2,
          }}
        >
          <Box>
            <AppText
              sx={{
                fontSize: '0.95rem',
                fontWeight: 800,
                color: theme.palette.text.primary,
                letterSpacing: '0.02em',
              }}
            >
              LEAVE OVERVIEW
            </AppText>
            <AppText
              sx={{
                fontSize: '0.8125rem',
                color: theme.palette.text.secondary,
                mt: 0.3,
                fontWeight: 500,
              }}
            >
              {periodLabel || currentMonthYear}
            </AppText>
          </Box>
          <AppIconButton
            size="small"
            sx={{ color: theme.palette.text.secondary, p: 0.5 }}
          >
            <MoreHorizRounded />
          </AppIconButton>
        </Box>

        <Stack spacing={1.5} sx={{ mt: 1 }}>
          {items.map((item) => (
            <Box
              key={item.label}
              sx={{
                p: 1.5,
                px: 2,
                borderRadius: '12px',
                backgroundColor: colors.surfaceGreen,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <AppText
                sx={{
                  fontSize: '0.875rem',
                  fontWeight: 600,
                  color: colors.textPrimary,
                }}
              >
                {item.label}
              </AppText>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Box
                  sx={{
                    px: 1.5,
                    py: 0.35,
                    borderRadius: '12px',
                    backgroundColor: item.bg,
                    color: item.color,
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {item.tag}
                </Box>
                <AppText
                  sx={{
                    fontSize: '1rem',
                    fontWeight: 700,
                    color: colors.textPrimary,
                    minWidth: 16,
                    textAlign: 'right',
                  }}
                >
                  {item.count}
                </AppText>
              </Box>
            </Box>
          ))}
        </Stack>
      </Box>
    </StyledPanel>
  );
}

export default LeaveOverviewCard;
