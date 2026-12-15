import { LayersRounded, MeetingRoomRounded } from '@mui/icons-material';
import { KPICard } from '../../../../components/common';
import KPIGrid from '../../../../wrapper/KPIGrid';
import { colors } from '../../../../theme/tokens';

export function StructureKpis({ stats }) {
  return (
    <KPIGrid>
      <KPICard
        title="Total Floors"
        value={stats.totalFloors}
        hint="Active hospital levels"
        icon={LayersRounded}
        color={colors.primary}
      />
      <KPICard
        title="Total Rooms"
        value={stats.totalRooms}
        hint="Generic spaces across floors"
        icon={MeetingRoomRounded}
        color={colors.strongBlue}
      />
      <KPICard
        title="Active Rooms"
        value={stats.activeRooms}
        hint="Currently operational rooms"
        icon={MeetingRoomRounded}
        color={colors.status.success.main}
      />
    </KPIGrid>
  );
}
