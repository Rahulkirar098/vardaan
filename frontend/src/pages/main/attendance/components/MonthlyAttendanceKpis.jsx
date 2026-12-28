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
  const present = Number(stats?.present) || 0;
  const halfDay = Number(stats?.halfDay) || 0;
  const absent = Number(stats?.absent) || 0;
  const onLeave = Number(stats?.onLeave) || 0;
  const workingDays = Number(stats?.workingDays) || 0;
  const totalMinutes = Number(stats?.totalWorkingMinutes) || 0;
  const avgHours = stats?.averageWorkingHoursPerDay ?? '0.0';
  const totalAccounted = present + halfDay + absent + onLeave;
  const attendanceRate =
    stats?.attendanceRate ??
    (totalAccounted > 0
      ? Math.round(((present + halfDay) / totalAccounted) * 100)
      : 0);

  return (
    <Box sx={{ mb: 3 }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        spacing={1}
        sx={{ mb: 1.5 }}
      >
        <AppText
          variant="caption"
          sx={{
            color: colors.secondaryText,
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.04em',
          }}
        >
          {[
            monthLabel || 'Monthly Summary',
            `${attendanceRate}% Rate`,
            `${formatDuration(totalMinutes)}`,
            `${avgHours}h avg`,
          ].join(' • ')}
        </AppText>

        {onLeave > 0 ? (
          <Chip size="small" color="info" variant="outlined" label={`On Leave: ${onLeave}`} />
        ) : null}
      </Stack>

      <KPIGrid>
        <KPICard
          title="Present"
          value={present}
          icon={CheckCircleOutlineRounded}
          color={colors.status.success.main}
        />
        <KPICard
          title="Half Day"
          value={halfDay}
          icon={HourglassEmptyRounded}
          color={colors.status.warning.main}
        />
        <KPICard
          title="Absent"
          value={absent}
          icon={EventBusyRounded}
          color={colors.status.danger.main}
        />
        <KPICard
          title="Working Days"
          value={workingDays}
          icon={EventAvailableRounded}
          color={colors.status.info.main}
        />
      </KPIGrid>
    </Box>
  );
}

export default MonthlyAttendanceKpis;
