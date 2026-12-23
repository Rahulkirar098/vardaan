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
}

export function OperationalGraphsSection({
  canViewWorkforce,
  canViewAttendance,
  canViewLeave,
  workforceData,
  attendanceData,
  leaveData,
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
        <AttendanceOverviewCard data={attendanceData} />
      ) : null}

      {canViewLeave && leaveData ? (
        <LeaveOverviewCard data={leaveData} />
      ) : null}
    </>
  );
}

export default OperationalGraphsSection;
