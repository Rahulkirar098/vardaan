import {
  CheckCircleOutlineRounded,
  GroupsRounded,
  MarkEmailReadRounded,
  PersonOffRounded,
} from '@mui/icons-material';
import { KPICard } from '../../../../components/common';
import KPIGrid from '../../../../wrapper/KPIGrid';
import { colors } from '../../../../theme/tokens';

export function EmployeeKpis({ stats, pendingInvitationsCount }) {
  return (
    <KPIGrid>
      <KPICard
        title="Total Employees"
        value={stats.total}
        icon={GroupsRounded}
        color={colors.primary}
      />
      <KPICard
        title="Active"
        value={stats.active}
        icon={CheckCircleOutlineRounded}
        color={colors.status.success.main}
      />
      <KPICard
        title="Inactive"
        value={stats.inactive}
        icon={PersonOffRounded}
        color={colors.status.danger.main}
      />
      <KPICard
        title="Pending Invitations"
        value={stats.pendingInvitations ?? pendingInvitationsCount}
        icon={MarkEmailReadRounded}
        color={colors.status.warning.main}
      />
    </KPIGrid>
  );
}
