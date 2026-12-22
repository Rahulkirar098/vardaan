import { colors, uiStyles } from '../../../theme/tokens';

export const PERMISSION_GROUPS = [
  {
    title: 'Hospital Structure',
    description: 'Permissions for inspecting and configuring floors and rooms.',
    permissions: [
      {
        key: 'structure.view',
        label: 'View Floors & Rooms',
        description: 'Inspect floors, rooms, and structural layout',
      },
      {
        key: 'structure.create',
        label: 'Create Floors & Rooms',
        description: 'Add new floors and rooms',
      },
      {
        key: 'structure.update',
        label: 'Edit Floors & Rooms',
        description: 'Update room and floor metadata',
      },
      {
        key: 'structure.delete',
        label: 'Delete / Deactivate Floors & Rooms',
        description: 'Deactivate rooms and floors safely',
      },
    ],
  },
  {
    title: 'Workforce & Employees',
    description: 'Permissions for managing employee rosters and invitations.',
    permissions: [
      {
        key: 'employee.view',
        label: 'View Employees',
        description: 'View hospital workforce and employee records',
      },
      {
        key: 'employee.create',
        label: 'Invite Employees',
        description: 'Send onboarding invitations to new staff and HR',
      },
      {
        key: 'employee.update',
        label: 'Edit Employee Details',
        description: 'Edit basic employee profile data',
      },
      {
        key: 'employee.position.update',
        label: 'Change Position',
        description: 'Assign or change an employee’s position',
      },
      {
        key: 'employee.delete',
        label: 'Deactivate / Reactivate Employees',
        description: 'Deactivate or reactivate workforce accounts',
      },
    ],
  },
  {
    title: 'Hospital Information',
    description: 'Permissions for hospital profile management.',
    permissions: [
      {
        key: 'hospital.view',
        label: 'View Hospital Profile',
        description: 'Inspect hospital profile information',
      },
      {
        key: 'hospital.update',
        label: 'Edit Hospital Profile',
        description: 'Update hospital metadata and settings',
      },
    ],
  },
  {
    title: 'Positions',
    description:
      'Permissions for configuring designations and default onboarding modules.',
    permissions: [
      {
        key: 'position.view',
        label: 'View Positions',
        description: 'Inspect position master catalog',
      },
      {
        key: 'position.create',
        label: 'Create Positions',
        description: 'Add new job positions',
      },
      {
        key: 'position.update',
        label: 'Edit / Deactivate Positions',
        description: 'Update position details and status',
      },
      {
        key: 'position.schedule.manage',
        label: 'Manage Position Schedules',
        description: 'Configure working days for normal employment positions',
      },
    ],
  },
  {
    title: 'Leave Management',
    description:
      'Self-service capabilities are default for active employees. Management permissions are Admin-controlled.',
    subsections: [
      {
        title: 'SELF SERVICE',
        subtitle: 'Default capabilities active for all active employees',
        isDefaultGroup: true,
        permissions: [
          {
            key: 'leave.apply',
            label: 'Apply Leave — Default',
            description: 'Submit leave applications for self',
            isDefault: true,
          },
          {
            key: 'leave.view_own',
            label: 'View Own Leaves — Default',
            description: 'View personal leave history and status',
            isDefault: true,
          },
          {
            key: 'leave.cancel_own',
            label: 'Cancel Own Leave — Default',
            description: 'Cancel own pending leave requests',
            isDefault: true,
          },
        ],
      },
      {
        title: 'WORKFORCE',
        subtitle: 'Admin-controlled permissions for workforce leave governance',
        isDefaultGroup: false,
        permissions: [
          {
            key: 'leave.view_workforce',
            label: "View Who's On Leave",
            description: 'View leave requests across hospital workforce',
            isDefault: false,
          },
          {
            key: 'leave.approve',
            label: 'Approve Leave',
            description: 'Approve pending leave requests',
            isDefault: false,
          },
          {
            key: 'leave.reject',
            label: 'Reject Leave',
            description: 'Reject pending leave requests',
            isDefault: false,
          },
          {
            key: 'leave.manage',
            label: 'Manage Leaves',
            description:
              'Broader management and cancellation of hospital leaves',
            isDefault: false,
          },
        ],
      },
    ],
  },
  {
    title: 'Attendance & Regularization',
    description:
      'Self-service capabilities are default for active employees. Management permissions are Admin-controlled.',
    subsections: [
      {
        title: 'SELF SERVICE',
        subtitle: 'Default capabilities active for all active employees',
        isDefaultGroup: true,
        permissions: [
          {
            key: 'attendance.view_own',
            label: 'Mark Attendance & View Own Logs — Default',
            description: 'Check-in/out and view own attendance logs',
            isDefault: true,
          },
        ],
      },
      {
        title: 'MANAGEMENT',
        subtitle:
          'Admin-controlled permissions for workforce attendance & regularization governance',
        isDefaultGroup: false,
        permissions: [
          {
            key: 'attendance.view',
            label: 'View Workforce Attendance',
            description: 'View attendance records across hospital workforce',
            isDefault: false,
          },
          {
            key: 'attendance.regularization.view',
            label: 'View Regularization Requests',
            description: 'View regularization requests across workforce',
            isDefault: false,
          },
          {
            key: 'attendance.regularization.approve',
            label: 'Approve Regularization Requests',
            description: 'Approve workforce regularization requests',
            isDefault: false,
          },
          {
            key: 'attendance.regularization.reject',
            label: 'Reject Regularization Requests',
            description: 'Reject workforce regularization requests',
            isDefault: false,
          },
          {
            key: 'attendance.regularization.manage',
            label: 'Manage Regularizations',
            description:
              'Broader management of hospital regularization requests',
            isDefault: false,
          },
          {
            key: 'attendance.manage',
            label: 'Manage Attendance',
            description:
              'Full management of hospital workforce attendance & regularizations',
            isDefault: false,
          },
        ],
      },
    ],
  },
  {
    title: 'Roster',
    description:
      'Self-service capabilities are default for active employees. Management permissions are Admin-controlled.',
    subsections: [
      {
        title: 'SELF SERVICE',
        subtitle: 'Default capabilities active for all active employees',
        isDefaultGroup: true,
        permissions: [
          {
            key: 'roster.view_own',
            label: 'View Own Roster — Default',
            description: 'View personal published duty assignments',
            isDefault: true,
          },
        ],
      },
      {
        title: 'MANAGEMENT',
        subtitle:
          'Admin-controlled permissions for workforce duty roster governance',
        isDefaultGroup: false,
        permissions: [
          {
            key: 'roster.view',
            label: 'View Workforce Roster',
            description:
              'View duty rosters and templates across hospital workforce',
            isDefault: false,
          },
          {
            key: 'roster.manage',
            label: 'Manage Roster',
            description:
              'Create templates, draft rosters, assign duty shifts, and publish rosters',
            isDefault: false,
          },
        ],
      },
    ],
  },
];

export const MODULE_OPTIONS = [
  {
    key: 'hrms',
    label: 'HRMS Module',
    description: 'Employee management, Roster, Attendance, and Leave tracking',
  },
];

export const accessStyles = {
  sectionHeading: uiStyles.sectionHeading,
  sectionSubheading: uiStyles.sectionSubheading,
  searchInput: {
    width: { xs: '100%', md: 320 },
  },
  emptyCard: {
    p: { xs: 3, sm: 4 },
  },
  roleChip: {
    fontSize: '0.75rem',
    height: 24,
    fontWeight: 600,
    backgroundColor: colors.lightGrayBg,
    borderColor: colors.border,
    color: colors.foreground,
  },
  moduleTagsRow: {
    display: 'flex',
    gap: 0.5,
    flexWrap: 'wrap',
  },
  moduleChip: {
    fontSize: '0.75rem',
    fontWeight: 600,
    height: 24,
  },
  actionsRow: {
    display: 'flex',
    justifyContent: 'flex-start',
    alignItems: 'center',
  },
  userSummaryCard: {
    p: 2,
    borderRadius: '12px',
    bgcolor: colors.background,
    borderColor: colors.border,
  },
  optionCard: (isChecked) => ({
    p: 1.5,
    borderRadius: '10px',
    cursor: 'pointer',
    borderColor: isChecked ? colors.strongBlue : colors.border,
    bgcolor: isChecked ? colors.status.info.light : colors.card,
    transition: 'all 0.15s ease-in-out',
  }),
  groupBox: {
    border: `1px solid ${colors.border}`,
    borderRadius: '12px',
    p: 2,
    bgcolor: colors.background,
  },
  subsectionBox: {
    bgcolor: colors.card,
    p: 1.5,
    borderRadius: '10px',
    border: `1px solid ${colors.border}`,
  },
  subsectionTitle: (isDefaultGroup) => ({
    letterSpacing: 0.5,
    color: isDefaultGroup ? colors.status.success.main : colors.foreground,
    textTransform: 'uppercase',
  }),
  defaultChip: {
    height: 20,
    fontSize: '0.7rem',
    fontWeight: 700,
    bgcolor: colors.status.success.light,
    color: colors.status.success.text,
  },
  defaultPermissionCard: {
    p: 1.25,
    borderRadius: '10px',
    borderColor: colors.status.success.border,
    bgcolor: colors.status.success.light,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 1.5,
  },
};
