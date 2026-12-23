import { useMemo } from 'react';
import { Box, Grid, Stack } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { AppText, StyledPanel } from '../../../../components/common';
import { colors } from '../../../../theme/tokens';
import { overviewStyles as sx } from '../styles';

const DONUT_RADIUS = 54;
const DONUT_CIRCUMFERENCE = 2 * Math.PI * DONUT_RADIUS;

const AttendanceDonutGraph = ({ data, periodLabel }) => {
  const theme = useTheme();
  const todayDateStr = useMemo(() => {
    return new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }, []);

  const present = data?.present || 0;
  const late = data?.late || 0;
  const absent = data?.absent || 0;
  const total = data?.total || present + late + absent;

  const segments = useMemo(() => {
    if (total === 0) {
      return [
        {
          color: colors.border,
          dasharray: `${DONUT_CIRCUMFERENCE} 0`,
          dashoffset: 0,
        },
      ];
    }

    const items = [
      { count: present, color: colors.success, label: 'Present' },
      { count: late, color: colors.warning, label: 'Half Day' },
      { count: absent, color: colors.error, label: 'Absent' },
    ];
    let currentOffset = 0;
    return items.map((item) => {
      const segmentLen = (item.count / total) * DONUT_CIRCUMFERENCE;
      const result = {
        ...item,
        dasharray: `${segmentLen} ${DONUT_CIRCUMFERENCE - segmentLen}`,
        dashoffset: -currentOffset,
      };
      currentOffset += segmentLen;
      return result;
    });
  }, [present, late, absent, total]);

  const legendItems = [
    { label: 'Present', count: present, color: colors.success },
    { label: 'Half Day', count: late, color: colors.warning },
    { label: 'Absent', count: absent, color: colors.error },
  ];

  return (
    <StyledPanel sx={sx.panelCard}>
      <Box>
        <Stack direction="row" sx={sx.headerRow}>
          <AppText sx={sx.sectionTitle(theme)}>ATTENDANCE</AppText>
          <AppText sx={sx.donutDate(theme)}>
            {periodLabel || `Today · ${todayDateStr}`}
          </AppText>
        </Stack>

        <Box sx={sx.donutWrapper}>
          <svg width="140" height="140" viewBox="0 0 160 160">
            <g transform="rotate(-90 80 80)">
              {segments.map((seg, idx) => (
                <circle
                  key={idx}
                  cx="80"
                  cy="80"
                  r={DONUT_RADIUS}
                  fill="transparent"
                  stroke={seg.color}
                  strokeWidth="18"
                  strokeDasharray={seg.dasharray}
                  strokeDashoffset={seg.dashoffset}
                  strokeLinecap="butt"
                />
              ))}
            </g>
          </svg>
          <Box sx={sx.donutCenter}>
            <AppText sx={sx.donutTotal(theme)}>{total}</AppText>
            <AppText sx={sx.donutCaption(theme)}>Recorded</AppText>
          </Box>
        </Box>

        <Grid container spacing={1.5} sx={sx.legendGrid}>
          {legendItems.map((item) => (
            <Grid key={item.label} xs={6}>
              <Stack direction="row" sx={sx.legendRow} spacing={1}>
                <Box sx={sx.legendDot(item.color)} />
                <AppText sx={sx.legendLabel(theme)}>{item.label}</AppText>
                <AppText sx={sx.legendValue(theme)}>{item.count}</AppText>
              </Stack>
            </Grid>
          ))}
        </Grid>
      </Box>
    </StyledPanel>
  );
};

export default AttendanceDonutGraph;
