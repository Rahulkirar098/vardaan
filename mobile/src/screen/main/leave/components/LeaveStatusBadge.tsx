import React from 'react';
import { AppBadge, type AppBadgeVariant } from '../../../../components/common';
import type { LeaveRecord, LeaveType } from '../../../../services/api';
import { getCalendarDateKey, getLocalDateKey } from '../../../../utils';

export interface LeaveTypeMeta {
  value: LeaveType;
  label: string;
  badgeVariant: AppBadgeVariant;
}

export const LEAVE_TYPE_OPTIONS: readonly LeaveTypeMeta[] = [
  { value: 'CASUAL', label: 'Casual Leave', badgeVariant: 'info' },
  { value: 'SICK', label: 'Sick Leave', badgeVariant: 'warning' },
  { value: 'ANNUAL', label: 'Annual Leave', badgeVariant: 'success' },
  { value: 'EMERGENCY', label: 'Emergency Leave', badgeVariant: 'error' },
  { value: 'UNPAID', label: 'Unpaid Leave', badgeVariant: 'neutral' },
];

export function getLeaveTypeMeta(type?: string | null): LeaveTypeMeta {
  const match = LEAVE_TYPE_OPTIONS.find(item => item.value === type);
  if (match) {
    return match;
  }
  return {
    value: type || 'OTHER',
    label: type || 'Leave',
    badgeVariant: 'neutral',
  };
}

function getLeaveStatusVariant(status?: string | null): AppBadgeVariant {
  const upper = String(status || '').toUpperCase();
  if (upper === 'APPROVED') return 'success';
  if (upper === 'PENDING') return 'warning';
  if (upper === 'REJECTED') return 'error';
  return 'neutral';
}

function formatStatusLabel(status?: string | null): string {
  const lower = String(status || 'pending').trim().toLowerCase();
  return lower ? lower.charAt(0).toUpperCase() + lower.slice(1) : 'Pending';
}

export function getLeaveEmployeeName(record?: LeaveRecord | null): string {
  if (!record) return 'Staff Employee';
  if (record.employeeId && typeof record.employeeId === 'object') {
    const full = `${record.employeeId.firstName ?? ''} ${record.employeeId.lastName ?? ''}`.trim();
    if (full) return full;
    if (record.employeeId.email) return record.employeeId.email;
  }
  if (record.appliedBy && typeof record.appliedBy === 'object') {
    if (record.appliedBy.name) return record.appliedBy.name;
    if (record.appliedBy.email) return record.appliedBy.email;
  }
  return 'Staff Employee';
}

export function getLeaveEmployeeMeta(record?: LeaveRecord | null): string {
  if (!record) return 'Hospital Staff';
  if (record.employeeId && typeof record.employeeId === 'object') {
    const code = record.employeeId.employeeId;
    const position = record.employeeId.positionId?.name;
    if (code && position) return `${code} • ${position}`;
    if (code) return code;
    if (position) return position;
    if (record.employeeId.email) return record.employeeId.email;
  }
  if (record.appliedBy && typeof record.appliedBy === 'object' && record.appliedBy.email) {
    return record.appliedBy.email;
  }
  return 'Hospital Staff';
}

export function getLeaveRequesterId(record?: LeaveRecord | null): string {
  if (!record?.appliedBy) return '';
  if (typeof record.appliedBy === 'object') {
    return String(record.appliedBy._id || record.appliedBy.id || '');
  }
  return String(record.appliedBy);
}

export function isLeaveRecordOwner(
  record?: LeaveRecord | null,
  currentUserId?: string,
  currentEmployeeId?: string,
): boolean {
  if (!record) return false;
  const requesterId = getLeaveRequesterId(record);
  const empId =
    record.employeeId && typeof record.employeeId === 'object'
      ? String(record.employeeId._id || record.employeeId.id || '')
      : record.employeeId
        ? String(record.employeeId)
        : '';
  const empUserId =
    record.employeeId && typeof record.employeeId === 'object'
      ? String(record.employeeId.userId || '')
      : '';

  return Boolean(
    (currentEmployeeId && empId && empId === currentEmployeeId) ||
      (currentUserId && empUserId && empUserId === currentUserId) ||
      (currentUserId && requesterId && requesterId === currentUserId),
  );
}

export function getLeaveRecordId(record?: LeaveRecord | null): string {
  return String(record?._id || record?.id || '');
}

export interface LeaveActionCapabilityInput {
  currentUserId?: string;
  currentEmployeeId?: string;
  canApprove?: boolean;
  canReject?: boolean;
  canCancelOwn?: boolean;
  canManage?: boolean;
  todayKey?: string;
}

export function getLeaveActionCapabilities(
  record: LeaveRecord | null | undefined,
  {
    currentUserId,
    currentEmployeeId,
    canApprove = false,
    canReject = false,
    canCancelOwn = false,
    canManage = false,
    todayKey = getLocalDateKey(new Date()),
  }: LeaveActionCapabilityInput,
) {
  if (!record) {
    return {
      isOwn: false,
      canApproveRecord: false,
      canRejectRecord: false,
      canCancelRecord: false,
    };
  }
  const isOwn = isLeaveRecordOwner(record, currentUserId, currentEmployeeId);
  const statusLower = String(record.status || '').toLowerCase();
  const isPending = statusLower === 'pending';
  const isFutureApproved =
    statusLower === 'approved' &&
    getCalendarDateKey(record.startDate) >= todayKey;

  return {
    isOwn,
    canApproveRecord: isPending && canApprove && !isOwn,
    canRejectRecord: isPending && canReject && !isOwn,
    canCancelRecord:
      (isPending || isFutureApproved) &&
      ((isOwn && canCancelOwn) || canManage),
  };
}

export function LeaveStatusBadge({
  status,
  testID,
}: {
  status?: string | null;
  testID?: string;
}) {
  return (
    <AppBadge
      label={formatStatusLabel(status)}
      testID={testID}
      variant={getLeaveStatusVariant(status)}
    />
  );
}

export function LeaveTypeBadge({
  leaveType,
  testID,
}: {
  leaveType?: string | null;
  testID?: string;
}) {
  const meta = getLeaveTypeMeta(leaveType);
  return (
    <AppBadge
      label={meta.label}
      testID={testID}
      variant={meta.badgeVariant}
    />
  );
}
