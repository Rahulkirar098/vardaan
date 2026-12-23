import {
  CheckCircleOutlineRounded,
  HighlightOffRounded,
  HourglassEmptyRounded,
  PersonOutlineRounded,
} from '@mui/icons-material';
import { KPICard } from '../../../../components/common';
import { KPIGrid } from '../../../../layout';
import { colors } from '../../../../theme/tokens';

export function LeaveKpis({ stats }) {
  const cancelledCount = Number(stats?.cancelled) || 0;

  return (
    <KPIGrid>
      <KPICard
        title="Pending Requests"
        value={stats.pending}
        icon={HourglassEmptyRounded}
        color={colors.status.warning.main}
      />
      <KPICard
        title="Approved Leaves"
        value={stats.approved}
        icon={CheckCircleOutlineRounded}
        color={colors.status.success.main}
      />
      <KPICard
        title="Rejected Leaves"
        value={stats.rejected}
        description={cancelledCount > 0 ? `${cancelledCount} cancelled` : undefined}
        icon={HighlightOffRounded}
        color={colors.status.danger.main}
      />
      <KPICard
        title="Currently On Leave"
        value={stats.currentlyOnLeave}
        icon={PersonOutlineRounded}
        color={colors.strongBlue}
      />
    </KPIGrid>
  );
}
