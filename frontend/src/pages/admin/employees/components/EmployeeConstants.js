export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const GENDER_OPTIONS = [
  { value: '', label: 'Unspecified' },
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'other', label: 'Other' },
];

export const EMPLOYEE_STATUS_FILTER_OPTIONS = [
  { value: '', label: 'All Status' },
  { value: 'ACTIVE', label: 'Active' },
  { value: 'INACTIVE', label: 'Inactive' },
];

export const INVITATION_STATUS_FILTER_OPTIONS = [
  { value: 'pending', label: 'Pending Only' },
  { value: 'expired', label: 'Expired Only' },
  { value: 'cancelled', label: 'Cancelled Only' },
  { value: 'all', label: 'All Invitations' },
];

export const formatEmployeeDate = (value) => {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

export const getEffectiveInvitationStatus = (inv) => {
  if (!inv) return 'pending';
  const isExpiredByDate =
    inv.status === 'pending' &&
    inv.expiresAt &&
    new Date(inv.expiresAt) < new Date();
  return isExpiredByDate ? 'expired' : inv.status;
};

export const isSelfEmployee = (emp, currentUser) =>
  Boolean(
    emp &&
      currentUser &&
      ((currentUser.employeeId &&
        String(currentUser.employeeId) === String(emp._id)) ||
        (currentUser.id &&
          emp.userId &&
          String(currentUser.id) === String(emp.userId?._id || emp.userId)) ||
        (currentUser.email &&
          emp.email &&
          currentUser.email.toLowerCase() === emp.email.toLowerCase())),
  );
