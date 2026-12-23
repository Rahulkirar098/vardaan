import React from 'react';
import {
  AttendanceOverviewCard,
  type AttendanceOverviewData,
} from './AttendanceOverviewCard';
import { LeaveOverviewCard, type LeaveOverviewData } from './LeaveOverviewCard';
import {
  WorkforceOverviewCard,
  type WorkforcePositionCount,
} from './WorkforceOverviewCard';

export interface OperationalGraphsSectionProps {
  canViewWorkforce: boolean;
  canViewAttendance: boolean;
  canViewLeave: boolean;
  workforceData: readonly WorkforcePositionCount[];
  attendanceData: AttendanceOverviewData | null;
  leaveData: LeaveOverviewData | null;
  periodLabel?: string;
}

export function OperationalGraphsSection({
  canViewWorkforce,
  canViewAttendance,
  canViewLeave,
  workforceData,
  attendanceData,
  leaveData,
  periodLabel,
}: OperationalGraphsSectionProps) {
  if (!canViewWorkforce && !canViewAttendance && !canViewLeave) {
    return null;
  }

  return (
    <>
      {canViewWorkforce ? (
        <WorkforceOverviewCard data={workforceData} />
      ) : null}

      {canViewAttendance && attendanceData ? (
        <AttendanceOverviewCard
          data={attendanceData}
          periodLabel={periodLabel}
        />
      ) : null}

      {canViewLeave && leaveData ? (
        <LeaveOverviewCard data={leaveData} periodLabel={periodLabel} />
      ) : null}
    </>
  );
}

export default OperationalGraphsSection;
