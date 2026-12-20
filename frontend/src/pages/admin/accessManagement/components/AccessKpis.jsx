import {
  CheckCircleOutlineRounded,
  PeopleOutlineRounded,
  SecurityRounded,
} from '@mui/icons-material';
import { KPICard } from '../../../../components/common';
import KPIGrid from '../../../../wrapper/KPIGrid';

export function AccessKpis({ stats }) {
  return (
    <KPIGrid>
      <KPICard
        title="Total Workforce Users"
        value={stats.total}
        icon={PeopleOutlineRounded}
      />
      <KPICard
        title="HRMS Module Enabled"
        value={stats.hrms}
        icon={SecurityRounded}
      />
      <KPICard
        title="Active Accounts"
        value={stats.active}
        icon={CheckCircleOutlineRounded}
      />
    </KPIGrid>
  );
}
