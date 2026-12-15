import { BusinessCenterRounded } from '@mui/icons-material';
import { KPICard } from '../../../../components/common';
import KPIGrid from '../../../../wrapper/KPIGrid';
import { colors } from '../../../../theme/tokens';

export function PositionKpis({ stats }) {
  return (
    <KPIGrid>
      <KPICard
        title="Total Positions"
        value={stats.total}
        icon={BusinessCenterRounded}
        color={colors.primary}
      />
      <KPICard
        title="Active"
        value={stats.active}
        icon={BusinessCenterRounded}
        color={colors.status.success.main}
      />
      <KPICard
        title="Inactive"
        value={stats.inactive}
        icon={BusinessCenterRounded}
        color={colors.status.danger.main}
      />
    </KPIGrid>
  );
}
