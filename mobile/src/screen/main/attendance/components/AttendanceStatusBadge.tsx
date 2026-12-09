import React from 'react';
import { AppBadge, type AppBadgeVariant } from '../../../../components/common';
import type { PopulatedEmployeeRef } from '../../../../services/api';

const STATUS_META: Record<string, { label: string; variant: AppBadgeVariant }> = {
  PRESENT: { label: 'Present', variant: 'success' },
  CHECKED_OUT: { label: 'Checked Out', variant: 'success' },
  APPROVED: { label: 'Approved', variant: 'success' },
  HALF_DAY: { label: 'Half Day', variant: 'warning' },
  PENDING: { label: 'Pending', variant: 'warning' },
  ABSENT: { label: 'Absent', variant: 'error' },
  REJECTED: { label: 'Rejected', variant: 'error' },
  CANCELLED: { label: 'Cancelled', variant: 'neutral' },
  NOT_CHECKED_IN: { label: 'Not Checked In', variant: 'neutral' },
};

export function formatAttendanceStatusLabel(status?: string | null): string {
  const upper = String(status ?? '').trim().toUpperCase();
  if (STATUS_META[upper]) {
    return STATUS_META[upper].label;
  }
  if (!upper) {
    return 'Unknown';
  }
  return upper
    .toLowerCase()
    .split('_')
    .map(part => (part ? part.charAt(0).toUpperCase() + part.slice(1) : ''))
    .join(' ');
}

export function getPopulatedEmployeeName(
  emp?: PopulatedEmployeeRef | string | null,
): string {
  if (!emp || typeof emp === 'string') {
    return 'Staff Employee';
  }
  const fullName = `${emp.firstName ?? ''} ${emp.lastName ?? ''}`.trim();
  return fullName || 'Staff Employee';
}

export function getPopulatedEmployeeMeta(
  emp?: PopulatedEmployeeRef | string | null,
): string {
  if (!emp || typeof emp === 'string') {
    return 'Staff';
  }
  const code = emp.employeeId?.trim();
  const position = emp.positionId?.name?.trim() || 'Staff';
  return code ? `${code} • ${position}` : position;
}

export interface AttendanceStatusBadgeProps {
  status?: string | null;
  testID?: string;
}

export function AttendanceStatusBadge({
  status,
  testID,
}: AttendanceStatusBadgeProps) {
  const upper = String(status ?? '').trim().toUpperCase();
  const meta = STATUS_META[upper] ?? {
    label: formatAttendanceStatusLabel(status),
    variant: 'neutral' as AppBadgeVariant,
  };

  return (
    <AppBadge
      label={meta.label}
      showDot
      testID={testID}
      variant={meta.variant}
    />
  );
}

export default AttendanceStatusBadge;
