import { Box } from '@mui/material';
import {
  CheckCircleOutlineRounded,
  EventAvailableRounded,
  EventBusyRounded,
  HourglassEmptyRounded,
} from '@mui/icons-material';
import { AppText, KPICard } from '../../../../components/common';
import { KPIGrid } from '../../../../layout';
import { colors } from '../../../../theme';

export function MonthlyAttendanceKpis({ stats, monthLabel }) {
  return (
    <Box>
      {monthLabel ? (
        <AppText
          variant="caption"
          sx={{
            display: 'block',
            color: colors.secondaryText,
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.04em',
            mb: 1,
          }}
        >
          {monthLabel} Summary
        </AppText>
      ) : null}
      <KPIGrid>
        <KPICard
          title="Present"
          value={stats.present}
          icon={CheckCircleOutlineRounded}
          color={colors.success}
          description="Days recorded"
        />
        <KPICard
          title="Half Day"
          value={stats.halfDay}
          icon={HourglassEmptyRounded}
          color={colors.warning}
          description="Half day logs"
        />
        <KPICard
          title="Absent"
          value={stats.absent}
          icon={EventBusyRounded}
          color={colors.error}
          description="Absences"
        />
        <KPICard
          title="Working Days"
          value={stats.workingDays}
          icon={EventAvailableRounded}
          color={colors.info}
          description="Total attended"
        />
      </KPIGrid>
    </Box>
  );
}

export default MonthlyAttendanceKpis;
