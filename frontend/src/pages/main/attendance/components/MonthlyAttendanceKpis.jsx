import {
  CheckCircleOutlineRounded,
  EventAvailableRounded,
  EventBusyRounded,
  HourglassEmptyRounded,
} from '@mui/icons-material';
import { KPICard } from '../../../../components/common';
import { KPIGrid } from '../../../../layout';
import { colors } from '../../../../theme';

export function MonthlyAttendanceKpis({ stats }) {
  return (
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
  );
}

export default MonthlyAttendanceKpis;
