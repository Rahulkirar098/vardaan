import {
  CheckCircleOutlineRounded,
  EventAvailableRounded,
  EventBusyRounded,
  HourglassEmptyRounded,
} from '@mui/icons-material';
import { KPICard } from '../../../../components/common';
import KPIGrid from '../../../../wrapper/KPIGrid';

export function MonthlyAttendanceKpis({ stats }) {
  return (
    <KPIGrid sx={{ mb: 3.5 }}>
      <KPICard
        title="Present"
        value={stats.present}
        icon={CheckCircleOutlineRounded}
        color="#16A34A"
        description="Days recorded"
      />
      <KPICard
        title="Half Day"
        value={stats.halfDay}
        icon={HourglassEmptyRounded}
        color="#D97706"
        description="Half day logs"
      />
      <KPICard
        title="Absent"
        value={stats.absent}
        icon={EventBusyRounded}
        color="#DC2626"
        description="Absences"
      />
      <KPICard
        title="Working Days"
        value={stats.workingDays}
        icon={EventAvailableRounded}
        color="#0284C7"
        description="Total attended"
      />
    </KPIGrid>
  );
}

export default MonthlyAttendanceKpis;
