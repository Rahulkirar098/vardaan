import { Box, Chip, Stack } from '@mui/material';
import {
  CheckCircleOutlineRounded,
  EventAvailableRounded,
  EventBusyRounded,
  HourglassEmptyRounded,
} from '@mui/icons-material';
import { AppText, KPICard } from '../../../../components/common';
import { KPIGrid } from '../../../../layout';
import { colors } from '../../../../theme';
import { formatDuration } from '../../../../utils/date';

export function MonthlyAttendanceKpis({ stats, monthLabel }) {
  const totalMinutes = Number(stats?.totalWorkingMinutes) || 0;
  const avgHours = stats?.averageWorkingHoursPerDay ?? '0.0';
  const onLeave = Number(stats?.onLeave) || 0;
  const totalAccounted =
    (Number(stats?.present) || 0) +
    (Number(stats?.halfDay) || 0) +
    (Number(stats?.absent) || 0) +
    onLeave;
  const attendanceRate =
    stats?.attendanceRate ??
    (totalAccounted > 0
      ? Math.round((((Number(stats?.present) || 0) + (Number(stats?.halfDay) || 0)) / totalAccounted) * 100)
      : 0);

  return (
    <Box sx={{ mb: 2.5 }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        spacing={1}
        sx={{ mb: 1.25 }}
      >
        {monthLabel ? (
          <AppText
            variant="caption"
            sx={{
              display: 'block',
              color: colors.secondaryText,
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
            }}
          >
            {monthLabel} Summary
          </AppText>
        ) : <Box />}

        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          <Chip
            size="small"
            variant="outlined"
            color={attendanceRate >= 75 ? 'success' : 'default'}
            label={`Attendance Rate: ${attendanceRate}%`}
          />
          <Chip
            size="small"
            variant="outlined"
            label={`Total Hours: ${formatDuration(totalMinutes)}`}
          />
          <Chip
            size="small"
            variant="outlined"
            label={`Avg: ${avgHours}h / day`}
          />
          {onLeave > 0 ? (
            <Chip
              size="small"
              color="info"
              variant="outlined"
              label={`On Leave: ${onLeave}`}
            />
          ) : null}
        </Stack>
      </Stack>

      <KPIGrid>
        <KPICard
          title="Present"
          value={stats?.present ?? 0}
          icon={CheckCircleOutlineRounded}
          color={colors.success}
          description="Days recorded"
        />
        <KPICard
          title="Half Day"
          value={stats?.halfDay ?? 0}
          icon={HourglassEmptyRounded}
          color={colors.warning}
          description="Half day logs"
        />
        <KPICard
          title="Absent"
          value={stats?.absent ?? 0}
          icon={EventBusyRounded}
          color={colors.error}
          description="Absences"
        />
        <KPICard
          title="Working Days"
          value={stats?.workingDays ?? 0}
          icon={EventAvailableRounded}
          color={colors.info}
          description={`Total attended (${avgHours}h avg)`}
        />
      </KPIGrid>
    </Box>
  );
}

export default MonthlyAttendanceKpis;
