import { Box, Stack } from '@mui/material';
import { MoreHorizRounded } from '@mui/icons-material';
import { useTheme } from '@mui/material/styles';
import { AppIconButton, AppText, StyledPanel } from '../../../../components/common';
import { colors } from '../../../../theme/tokens';
import { overviewStyles as sx } from '../styles';

const LeaveOverviewGraph = ({ data }) => {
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
    <StyledPanel sx={sx.panelCard}>
      <Box>
        <Box sx={sx.leaveHeader}>
          <Box>
            <AppText sx={sx.leaveTitle(theme)}>LEAVE OVERVIEW</AppText>
            <AppText sx={sx.leaveMonth(theme)}>{currentMonthYear}</AppText>
          </Box>
          <AppIconButton size="small" sx={sx.leaveMoreButton(theme)}>
            <MoreHorizRounded />
          </AppIconButton>
        </Box>

        <Stack spacing={1.5} sx={{ mt: 1 }}>
          {items.map((item) => (
            <Box key={item.label} sx={sx.leaveRow}>
              <AppText sx={sx.leaveLabel}>{item.label}</AppText>
              <Box sx={sx.leaveRight}>
                <Box sx={sx.leaveBadge(item.bg, item.color)}>{item.tag}</Box>
                <AppText sx={sx.leaveCount}>{item.count}</AppText>
              </Box>
            </Box>
          ))}
        </Stack>
      </Box>
    </StyledPanel>
  );
};

export default LeaveOverviewGraph;
