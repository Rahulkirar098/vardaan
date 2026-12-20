import React from 'react';
import { AppBadge, type AppBadgeVariant } from '../../../../components/common';
import type { User } from '../../../../redux';
import type {
  EmployeeRecord,
  EmploymentStatus,
  InvitationRecord,
  InvitationStatus,
} from '../../../../services/api';

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const GENDER_OPTIONS = [
  { label: 'Unspecified', value: '' },
  { label: 'Male', value: 'male' },
  { label: 'Female', value: 'female' },
  { label: 'Other', value: 'other' },
];

export const EMPLOYEE_STATUS_FILTER_OPTIONS = [
  { label: 'All Status', value: '' },
  { label: 'Active', value: 'ACTIVE' },
  { label: 'Inactive', value: 'INACTIVE' },
];

export const INVITATION_STATUS_FILTER_OPTIONS = [
  { label: 'Pending Only', value: 'pending' },
  { label: 'Expired Only', value: 'expired' },
  { label: 'Cancelled Only', value: 'cancelled' },
  { label: 'All Invitations', value: 'all' },
];

export const getEmployeeFullName = (
  emp?: Pick<EmployeeRecord, 'firstName' | 'lastName'> | null,
): string => {
  if (!emp) {
    return 'Employee';
  }
  return `${emp.firstName || ''} ${emp.lastName || ''}`.trim() || 'Employee';
};

export const getEffectiveInvitationStatus = (
  inv?: InvitationRecord | null,
): InvitationStatus => {
  if (!inv) {
    return 'pending';
  }
  const isExpiredByDate =
    inv.status === 'pending' &&
    Boolean(inv.expiresAt) &&
    new Date(inv.expiresAt as string) < new Date();
  return isExpiredByDate ? 'expired' : inv.status;
};

export const isSelfEmployee = (
  emp?: EmployeeRecord | null,
  currentUser?: User | null,
): boolean =>
  Boolean(
    emp &&
      currentUser &&
      ((currentUser.employeeId &&
        String(currentUser.employeeId) === String(emp._id)) ||
        (currentUser.id &&
          emp.userId &&
          String(currentUser.id) ===
            String(
              typeof emp.userId === 'object'
                ? emp.userId._id || emp.userId.id
                : emp.userId,
            )) ||
        (currentUser.email &&
          emp.email &&
          currentUser.email.toLowerCase() === emp.email.toLowerCase())),
  );

export function EmployeeStatusBadge({
  status,
  testID,
}: {
  status?: EmploymentStatus | string | null;
  testID?: string;
}) {
  const isActive = status === 'ACTIVE';
  return (
    <AppBadge
      label={isActive ? 'Active' : 'Inactive'}
      showDot
      testID={testID}
      variant={isActive ? 'success' : 'error'}
    />
  );
}

const INVITATION_STATUS_META: Record<
  InvitationStatus,
  { label: string; variant: AppBadgeVariant }
> = {
  pending: { label: 'Pending', variant: 'warning' },
  accepted: { label: 'Accepted', variant: 'success' },
  expired: { label: 'Expired', variant: 'error' },
  cancelled: { label: 'Cancelled', variant: 'neutral' },
};

export function InvitationStatusBadge({
  status,
  testID,
}: {
  status: InvitationStatus;
  testID?: string;
}) {
  const meta = INVITATION_STATUS_META[status] ?? INVITATION_STATUS_META.pending;
  return <AppBadge label={meta.label} showDot testID={testID} variant={meta.variant} />;
}
