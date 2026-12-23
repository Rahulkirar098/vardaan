import { useMemo } from 'react';
import { Box, Stack } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { AppText, StyledPanel } from '../../../../components/common';
import { colors } from '../../../../theme/tokens';
import { overviewStyles as sx } from '../styles';

const WorkforceOverviewGraph = ({ data = [] }) => {
  const theme = useTheme();
  const maxCount = useMemo(() => {
    if (!data.length) return 1;
    return Math.max(...data.map((d) => d.count), 1);
  }, [data]);

  return (
    <StyledPanel sx={sx.panelCard}>
      <Box>
        <AppText sx={sx.sectionTitle(theme)}>WORKFORCE OVERVIEW</AppText>
        <AppText sx={sx.graphSubtitle(theme)}>Employees by position</AppText>

        <Stack spacing={2} sx={{ mt: 3 }}>
          {data.length === 0 ? (
            <AppText sx={sx.graphEmptyText(theme)}>
              No employee workforce data available.
            </AppText>
          ) : (
            data.map((item, idx) => {
              const pct = Math.round((item.count / maxCount) * 100);
              const color = colors.charts[idx % colors.charts.length];

              return (
                <Box key={item.position || idx}>
                  <Stack direction="row" sx={sx.barHeader}>
                    <AppText sx={sx.barLabel(theme)}>{item.position}</AppText>
                    <AppText sx={sx.barCount(theme)}>{item.count}</AppText>
                  </Stack>
                  <Box sx={sx.barTrack(theme)}>
                    <Box sx={sx.barFill(pct, color)} />
                  </Box>
                </Box>
              );
            })
          )}
        </Stack>
      </Box>
    </StyledPanel>
  );
};

export default WorkforceOverviewGraph;
