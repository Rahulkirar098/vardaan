import { PERMISSIONS } from '../../../../utils';

export interface PermissionOption {
  key: string;
  label: string;
  description: string;
}

export interface PermissionSubsection {
  title: string;
  subtitle: string;
  isDefaultGroup?: boolean;
  permissions: readonly PermissionOption[];
}

export interface PermissionGroupConfig {
  title: string;
  description: string;
  permissions?: readonly PermissionOption[];
  subsections?: readonly PermissionSubsection[];
}

export interface ModuleOption {
  key: string;
  label: string;
  description: string;
}

export const PERMISSION_GROUPS: readonly PermissionGroupConfig[] = [
  {
    title: 'Hospital Structure',
    description: 'Manage floors, rooms, wards, and facility hierarchy.',
    permissions: [
      {
        key: PERMISSIONS.STRUCTURE_VIEW,
        label: 'View Structure',
        description: 'Can view floors and rooms across the hospital',
      },
      {
        key: PERMISSIONS.STRUCTURE_CREATE,
        label: 'Create Floors & Rooms',
        description: 'Can add new floors, wards, and rooms',
      },
      {
        key: PERMISSIONS.STRUCTURE_UPDATE,
        label: 'Update Structure',
        description: 'Can modify floor names and room details',
      },
      {
        key: PERMISSIONS.STRUCTURE_DELETE,
        label: 'Delete Structure',
        description: 'Can remove rooms or floors',
      },
    ],
  },
  {
    title: 'Workforce & Employees',
    description: 'Manage employee profiles, onboarding, and status.',
    permissions: [
      {
        key: PERMISSIONS.EMPLOYEE_VIEW,
        label: 'View Workforce',
        description: 'Can browse the hospital employee directory',
      },
      {
        key: PERMISSIONS.EMPLOYEE_CREATE,
        label: 'Invite Employees',
        description: 'Can send onboarding invitations to new staff',
      },
      {
        key: PERMISSIONS.EMPLOYEE_UPDATE,
        label: 'Edit Employees',
        description: 'Can edit basic employee profiles and contact info',
      },
      {
        key: PERMISSIONS.EMPLOYEE_POSITION_UPDATE,
        label: 'Update Positions',
        description: 'Can reassign employee positions and roles',
      },
      {
        key: PERMISSIONS.EMPLOYEE_DEACTIVATE,
        label: 'Deactivate Employees',
        description: 'Can deactivate or suspend employee accounts',
      },
    ],
  },
  {
    title: 'Hospital Information',
    description: 'Access and edit core hospital configuration.',
    permissions: [
      {
        key: PERMISSIONS.HOSPITAL_VIEW,
        label: 'View Hospital Info',
        description: 'Can view hospital identity, settings, and address',
      },
      {
        key: PERMISSIONS.HOSPITAL_UPDATE,
        label: 'Edit Hospital Info',
        description: 'Can update hospital metadata and contact info',
      },
    ],
  },
  {
    title: 'Positions',
    description: 'Define workforce job designations and shift schedules.',
    permissions: [
      {
        key: PERMISSIONS.POSITION_VIEW,
        label: 'View Positions',
        description: 'Can view hospital positions and default modules',
      },
      {
        key: PERMISSIONS.POSITION_CREATE,
        label: 'Create Positions',
        description: 'Can define new positions in the hospital',
      },
      {
        key: PERMISSIONS.POSITION_UPDATE,
        label: 'Edit Positions',
        description: 'Can modify existing position attributes',
      },
      {
        key: PERMISSIONS.POSITION_SCHEDULE_MANAGE,
        label: 'Manage Shift Schedules',
        description: 'Can configure working days and shifts for positions',
      },
    ],
  },
  {
    title: 'Leave Management',
    description: 'Self-service requests vs workforce leave approvals.',
    subsections: [
      {
        title: 'SELF SERVICE',
        subtitle: 'Default capabilities active for all active employees',
        isDefaultGroup: true,
        permissions: [
          {
            key: PERMISSIONS.LEAVE_APPLY,
            label: 'Apply for Leave',
            description: 'Default capability for all active employees',
          },
          {
            key: PERMISSIONS.LEAVE_VIEW_OWN,
            label: 'View Own Leaves',
            description: 'Can view personal leave history and status',
          },
          {
            key: PERMISSIONS.LEAVE_CANCEL_OWN,
            label: 'Cancel Own Leaves',
            description: 'Can cancel pending leave requests',
          },
        ],
      },
      {
        title: 'WORKFORCE',
        subtitle: 'Admin-controlled permissions for workforce leave governance',
        isDefaultGroup: false,
        permissions: [
          {
            key: PERMISSIONS.LEAVE_VIEW_WORKFORCE,
            label: 'View Workforce Leaves',
            description: 'Can view leave requests and calendar across hospital',
          },
          {
            key: PERMISSIONS.LEAVE_APPROVE,
            label: 'Approve Leave Requests',
            description: 'Can approve employee leave requests',
          },
          {
            key: PERMISSIONS.LEAVE_REJECT,
            label: 'Reject Leave Requests',
            description: 'Can decline employee leave requests',
          },
          {
            key: PERMISSIONS.LEAVE_MANAGE,
            label: 'Full Leave Governance',
            description: 'Combined workforce leave management permission',
          },
        ],
      },
    ],
  },
  {
    title: 'Attendance & Regularization',
    description: 'Self-service tracking vs workforce attendance audits.',
    subsections: [
      {
        title: 'SELF SERVICE',
        subtitle: 'Default capabilities active for all active employees',
        isDefaultGroup: true,
        permissions: [
          {
            key: PERMISSIONS.ATTENDANCE_VIEW_OWN,
            label: 'Clock In / Out & View Own Attendance',
            description:
              'Can record check-in/out and manage personal regularizations',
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
            key: PERMISSIONS.ATTENDANCE_VIEW,
            label: 'View Workforce Attendance',
            description: 'Can inspect daily attendance logs for all staff',
          },
          {
            key: PERMISSIONS.REGULARIZATION_VIEW,
            label: 'View Regularization Requests',
            description: 'Can inspect submitted attendance regularizations',
          },
          {
            key: PERMISSIONS.REGULARIZATION_APPROVE,
            label: 'Approve Regularizations',
            description: 'Can approve staff attendance regularization requests',
          },
          {
            key: PERMISSIONS.REGULARIZATION_REJECT,
            label: 'Reject Regularizations',
            description: 'Can decline staff regularization requests',
          },
          {
            key: PERMISSIONS.REGULARIZATION_MANAGE,
            label: 'Manage Regularizations',
            description:
              'Combined permission to view, approve, and reject regularizations',
          },
          {
            key: PERMISSIONS.ATTENDANCE_MANAGE,
            label: 'Full Attendance Governance',
            description:
              'Combined workforce attendance & regularization governance',
          },
        ],
      },
    ],
  },
  {
    title: 'Roster',
    description: 'Shift schedules vs roster publishing and planning.',
    subsections: [
      {
        title: 'SELF SERVICE',
        subtitle: 'Default capabilities active for all active employees',
        isDefaultGroup: true,
        permissions: [
          {
            key: PERMISSIONS.ROSTER_VIEW_OWN,
            label: 'View Own Roster',
            description: 'Can inspect personal assigned shifts in My Roster',
          },
        ],
      },
      {
        title: 'MANAGEMENT',
        subtitle:
          'Admin-controlled permissions for roster planning & duty assignment governance',
        isDefaultGroup: false,
        permissions: [
          {
            key: PERMISSIONS.ROSTER_VIEW,
            label: 'View Workforce Rosters',
            description:
              'Can inspect published hospital rosters & duty matrices',
          },
          {
            key: PERMISSIONS.ROSTER_MANAGE,
            label: 'Manage Rosters',
            description:
              'Can create drafts, assign shifts, and publish rosters',
          },
        ],
      },
    ],
  },
];

export const MODULE_OPTIONS: readonly ModuleOption[] = [
  {
    key: 'hrms',
    label: 'HRMS Suite',
    description: 'Workforce Directory, Attendance, Leaves, and Rosters',
  },
];
