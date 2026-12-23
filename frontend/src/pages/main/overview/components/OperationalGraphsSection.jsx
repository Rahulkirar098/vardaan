import { Box } from '@mui/material';
import { LeaveOverviewCard } from '../../../../components/features';
import AttendanceDonutGraph from './AttendanceDonutGraph';
import WorkforceOverviewGraph from './WorkforceOverviewGraph';
import { overviewStyles as sx } from '../styles';

const OperationalGraphsSection = ({
  canViewWorkforce,
  canViewAttendance,
  canViewLeave,
  workforceData,
  attendanceData,
  leaveData,
  periodLabel,
}) => {
  const visibleCards = [];

  if (canViewWorkforce) {
    visibleCards.push({
      key: 'workforce',
      component: <WorkforceOverviewGraph data={workforceData} />,
    });
  }

  if (canViewAttendance && attendanceData) {
    visibleCards.push({
      key: 'attendance',
      component: (
        <AttendanceDonutGraph data={attendanceData} periodLabel={periodLabel} />
      ),
    });
  }

  if (canViewLeave) {
    visibleCards.push({
      key: 'leave',
      component: (
        <LeaveOverviewCard data={leaveData} periodLabel={periodLabel} />
      ),
    });
  }

  if (visibleCards.length === 0) return null;

  return (
    <Box sx={sx.graphsGrid(visibleCards.length)}>
      {visibleCards.map((card) => (
        <Box key={card.key} sx={sx.graphCell}>
          {card.component}
        </Box>
      ))}
    </Box>
  );
};

export default OperationalGraphsSection;
