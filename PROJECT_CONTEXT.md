# Vardaan — Project Context

Status: Standardized Target Architecture  
Updated: 2026-12-23  
Purpose: Single source of truth for developers and coding agents (`backend/`, `frontend/`, and `mobile/`).

---

## 1. PRIMARY ARCHITECTURE

```
VARDAAN SaaS
│
├── CORE PLATFORM
│   ├── Authentication (JWT with token revocation, secure password hashing, reset & confirmation)
│   ├── Hospital / Tenant (Strict tenant isolation & IANA Hospital Timezone support)
│   ├── Users (Authentication & Identity)
│   ├── Roles (super_admin, admin, employee)
│   ├── Permissions (Generic granular capability registry)
│   ├── Module Access (core, hrms, hospital_structure)
│   ├── Access Management (Generic workforce permissions & module configuration)
│   ├── Hospital Structure
│   │   ├── Floor
│   │   └── Room
│   └── Positions (Hospital designation master, rosterEligible toggle, per-day structured work schedule & shift timing)
│
└── MODULES
    └── HRMS
        ├── Employees (Workforce staff records reciprocal to User, LWD boundary enforcement, cross-tenant email uniqueness checks)
        ├── Invitations (Centralized invitation flow with SHA-256 token hashing, 48h expiration, resend & cancel actions)
        ├── Leave Management (Apply with Full/Half-Day server calculation, My Leave, Who's On Leave Calendar, Workforce Leave, Approval, Rejection, Cancellation, Stats)
        ├── Attendance & Regularization (Check-in/out, My Attendance, Workforce Attendance with date-wise grouping, search & filtering, Hospital Timezone Aware Background Automatic Absence Scheduler, Dual-Model Expectations, Regularizations & Atomic Approval Transactions)
        └── Roster Module (Roster Templates & Reusable Matrix Templates, Multiple Active Rosters with Roster Switcher, Direct Architecture, Shifts, Duty Areas, Draft/Published/History Lifecycle, Delete Draft Roster, Populated Staff Contact Info & Phone Display, Single-Page PDF Summary Exporter, UnifiedCalendar)
```

---

## 2. CORE DATA MODEL & CONCEPTS

### User (`models/user.model.js`)
- **Purpose:** Represents an authentication login identity.
- **Fields:** `name`, `email`, `password`, `role`, `status`, `hospitalId`, `employeeId`, `modules[]`, `permissions[]`, `createdBy`, timestamps.
- **Roles:** `super_admin`, `admin`, `employee`. (HR is an Employee Position with `role = employee` and granted permissions).
- **Validation:** Enforces password confirmation during registration and password reset; stateless JWT with token revocation (`RevokedToken` model) upon logout.
- **Note:** `permissions[]` stores explicit user-level permissions granted on top of role defaults. `effectivePermissions` are dynamically computed at runtime and NEVER persisted in DB.

### Employee (`models/employee.model.js`) & Invitation (`models/invitation.model.js`)
- **Purpose:** Represents workforce staff records and onboarding invitations for a hospital tenant.
- **Employee Fields:** `employeeId`, `firstName`, `lastName`, `email`, `phone`, `dateOfJoining`, `lastWorkingDay`, `positionId`, `employmentStatus` (ACTIVE/INACTIVE), `hospitalId`, `userId`, `createdBy`, `updatedBy`, timestamps.
- **Invitation Flow (`models/invitation.model.js`):**
  - **Fields:** `hospitalId`, `email`, `firstName`, `lastName`, `phone`, `positionId`, `tokenHash`, `expiresAt`, `status` (`PENDING`, `ACCEPTED`, `CANCELLED`, `EXPIRED`), `createdBy`, `updatedBy`.
  - **Token Security:** SHA-256 hashed token with 48-hour expiration. Public endpoints `/api/v1/hrms/employee-invitations/:token` and `/:token/accept`.
  - **Invitation Actions:**
    - `POST /api/v1/hrms/employees/invitations/:id/resend`: Regenerates token hash, resets status to `PENDING`, and extends validity by 48 hours for pending and expired invitations.
    - `PATCH /api/v1/hrms/employees/invitations/:id/cancel`: Marks invitation as `CANCELLED`, invalidating acceptance attempts.
  - **Cross-Tenant Email Uniqueness:** Prevents inviting an email that is already registered or actively employed across any tenant (`TC-EMAIL-001` through `TC-EMAIL-010`).
- **Last Working Day (LWD) Rules:**
  - `lastWorkingDay` (Date, default `null`) represents the inclusive last day of employment.
  - Evaluated in local Hospital Timezone via `utils/employment.utils.js` (`isEmployeeEmployedOnDate`).
  - LWD is inclusive: an employee is employed through LWD, and employment ends starting the day after LWD.
  - Post-LWD operational access is strictly blocked across Login, JWT middleware (`auth.middleware.js` returning HTTP 403 `EMPLOYMENT_ENDED`), Roster assignments (`EMPLOYMENT_ENDED`), Leaves, and Attendance automatic absence.
  - Historical records (attendance, leaves, rosters) are preserved immutably when LWD is set.
- **Relationship:** Every invited employee receives a Vardaan login account. `Employee.userId` <-> `User.employeeId` form a reciprocal link.

### Position (`models/position.model.js`)
- **Purpose:** Hospital-specific designation master (e.g. HR Manager, Staff Nurse, Medical Officer).
- **Fields:** `hospitalId`, `name`, `defaultModules[]`, `status` (active/inactive), `rosterEligible` (Boolean), `workSchedule` (Mixed), timestamps.
- **Scheduling Dual-Model System:**
  - **`rosterEligible = true` (Roster Model):** Expected work schedules and shifts are driven strictly by `RosterAssignment`. `workSchedule` is ignored/cleared. Position UI hides/disables normal schedule configuration.
  - **`rosterEligible = false` (Normal Employment Model):** Expected work schedules are defined directly on the Position via `workSchedule`.
- **Structured `workSchedule` Schema:**
  - Per-day key-value object (`monday` through `sunday`).
  - Day structure: `{ workingDay: Boolean, startTime: "HH:mm" | null, endTime: "HH:mm" | null }`. Non-working days have `startTime` and `endTime` set to `null`.
  - Supports backward compatibility with legacy boolean schedule maps (`{ monday: true, tuesday: true, ... }`).
  - Model utilizes `Schema.Types.Mixed` and explicit `position.markModified('workSchedule')` in services to ensure full MongoDB object persistence.

### Hospital (`models/hospital.model.js`)
- **Purpose:** Multi-tenant boundary. Every hospital-scoped resource is filtered by `hospitalId`.
- **Fields:** `name`, `code`, `address`, `phone`, `email`, `timezone` (IANA string, default `"Asia/Kolkata"`), status flags, timestamps.
- **Timezone Rules:** Hospital `timezone` dictates local working hours, shift start/end times, and automatic absence evaluation cutoffs. Evaluated via `utils/timezone.utils.js`.

### Hospital Structure (`models/floor.model.js`, `models/room.model.js`)
- **Hierarchy:** `Hospital` -> `Floor` -> `Room`.
- Part of Core Platform, independent of Roster Duty Areas.

### Roster Models (`models/roster.model.js`, `models/rosterTemplate.model.js`, `models/rosterMatrixTemplate.model.js`, `models/rosterAssignment.model.js`)
- **Roster & Template Architecture:**
  - `RosterTemplate`: Operational duty layout master (`title`, `description`, `status` [ACTIVE / INACTIVE], `columns[]`, `dutyAreas[]`). Deactivation toggles `status: INACTIVE` and retains the template visible in Template Management with an `Activate` action.
  - `RosterMatrixTemplate`: Reusable matrix template storing layout configuration along with pre-populated matrix slot assignments so coordinators can instantiate recurring roster matrices without recreating them manually.
  - `Roster`: Duty roster instance (`title`, `startDate`, `endDate`, `status` [DRAFT / PUBLISHED], `columns[]`, `dutyAreas[]`, `sharedWith[]`, `comments[]`).
- **Multi-Shift per Employee per Date Architecture (Phase 1 & Phase 2):**
  - **Single-Date Multi-Shift (Phase 1):** The roster allows the same nurse/employee to be assigned to multiple non-overlapping shifts on the same date (e.g. Morning 07:00–13:00, Evening 14:00–20:00, Night 21:00–07:00).
  - **Bulk Multi-Shift Range Assignment (Phase 2):** HR can select an employee, a date range (or the entire roster), and multiple shifts to create bulk assignments simultaneously.
  - **Database Index & Constraint:** Replaced the legacy unique index `{ hospitalId: 1, employeeId: 1, date: 1 }` with a non-unique index on `RosterAssignment`. An automated migration helper (`ensureRosterAssignmentIndexes()` in `backend/index.js`) auto-detects and drops the legacy unique constraint across local and production environments on server startup.
  - **Strict Validation Rules:**
    1. Same nurse + same date + different non-overlapping shifts = ALLOWED.
    2. Same nurse + same date + overlapping shifts = BLOCKED (HTTP 409 `code: "SHIFT_OVERLAP"`).
    3. Same nurse + same date + duplicate shift = BLOCKED (HTTP 409 `code: "DUPLICATE_ASSIGNMENT"`).
    4. Overlap checking across midnight/overnight shifts and adjacent dates is strictly enforced.
    5. No daily maximum shift or hour limits, and no minimum rest-period constraint.
    6. Individual shift deletion leaves other shifts for that employee on the same date intact.
    7. All-or-nothing transactional semantics for bulk multi-shift assignments (zero partial records created if any conflict exists).
- **Multiple Active Rosters & Roster Switcher:** Multiple published rosters can coexist simultaneously in the same date range. The Current Roster UI provides a dropdown roster switcher enabling users to select and view any active roster.
- **Populated Staff Contact Details:** Assignments populate staff name, email, and phone number (`phone`), providing direct contact visibility in roster duty cells and mobile-responsive views.
- **My Roster (Current vs History):** Computes two independent datasets: Current/Upcoming (`assignment.date >= TODAY`) and Past Duty History (`assignment.date < TODAY`). Past history state does not restrict viewing current/upcoming duties.
- **Delete Draft Roster:** Draft rosters can be permanently deleted by authorized managers (`roster.manage`) via `DELETE /api/v1/hrms/rosters/:id`.
- **Roster History:** Published rosters past their end date move to **Roster History** (`GET /api/v1/hrms/rosters/history`). Historical rosters are strictly **read-only** (API rejects updates, deletion, or re-publishing with HTTP `409 Conflict`).
- **Single-Page Roster PDF Export:** Downloads an exact single-page summary PDF regardless of roster date range. Employees are deduplicated per Shift + Duty Area cell (no repeating daily entries), and unassigned cells remain empty without printing "No Staff Assigned".
- **RosterAssignment:** Staff duty record (`rosterId`, `hospitalId`, `employeeId`, `date`, `columnId`, `shiftTitle`, `startTime`, `endTime`, `dutyArea`, `notes`). Identity links to `Employee` via `employeeId` without duplicating personal info.
- **Duty Area:** Dynamic operational duty area rows (e.g. "General Ward Female + Male + Day Care", "NICU 2nd Floor", "PICU", "ICU 3rd Floor", "OT"). Does NOT depend on Floor/Room structure.

### Leave (`models/leave.model.js`)
- **Purpose:** Employee leave request lifecycle scoped strictly per hospital (`hospitalId`) and evaluated in hospital timezone (`Hospital.timezone`, default `"Asia/Kolkata"`). Leave operations remain decoupled from Attendance and Roster assignments.
- **Fields & Enums:**
  - `leaveType`: `CASUAL`, `SICK`, `ANNUAL`, `EMERGENCY`, `UNPAID`
  - `status`: `pending`, `approved`, `rejected`, `cancelled` (`pending` transitions only; terminal states reject subsequent transitions)
  - `isHalfDay` (`Boolean`) + `halfDaySession` (`FIRST_HALF`, `SECOND_HALF`, or `null` when `isHalfDay = false`)
- **Validation & Business Rules (`validators/leave.validator.js`, `services/leave.service.js`):**
  - Strict calendar parsing (rejects impossible dates like Feb 30), `endDate >= startDate`, past `startDate < hospitalToday` blocked (`400`), inactive employees blocked (`403`), and DOJ–LWD employment window checked (`400 EMPLOYMENT_ENDED`).
  - `totalDays` is computed strictly server-side from canonical calendar dates and `isHalfDay` (`0.5` single half-day, `N - 0.5` multi-day partial). Any client `totalDays` override is ignored.
  - Overlapping active (`pending` / `approved`) leaves for the same employee return `409 Conflict`.
  - **Self-Protection:** Users cannot approve or reject their own leave (`403 FORBIDDEN`). Rejections require a non-empty `rejectionReason`.
- **Who's On Leave Calendar (`GET /api/v1/hrms/leaves/calendar`):**
  - Accessible to every authenticated hospital user with `hrms` module access (`hospitalId`-isolated).
  - **Regular employees:** See hospital **approved** leaves only (with coworker `email`, `userId`, `reason`, `rejectionReason`, and actor fields stripped).
  - **Admins & workforce-permitted users (`leave.view_workforce`, `leave.view`, `leave.manage`):** See hospital **approved + pending** leaves (`rejected` and `cancelled` are excluded).
  - Supports `month`/`year` and `startDate`/`endDate` overlap filtering (`maxLimit: 500`, `defaultLimit: 200`).
- **Permissions:** `leave.apply`, `leave.view_own`, `leave.cancel_own` (default self-service), plus `leave.view_workforce`, `leave.view`, `leave.approve`, `leave.reject`, `leave.manage` (workforce management).
- **Deferred (Phase 7B):** Leave balance / allocation quotas, Paid vs Unpaid policies, Reporting Manager hierarchy (`reportingManagerId`), and configurable Hospital Leave Settings.

### Attendance & Background Automatic Absence (`models/attendance.model.js`, `models/attendanceRegularization.model.js`)
- **Purpose:** Real-time clock-in/out tracking, atomic regularization approval transactions, date-wise workforce attendance table, and automated background absence scheduler.
- **Workforce Attendance Table & Month Lookup:**
  - Server-paginated attendance logs displaying check-ins, check-outs, working duration, notes, and `ON_LEAVE` status badges, paired with scoped hospital KPI aggregates (`GET /stats?scope=hospital`).
  - Server-backed `search` (employee name, ID, email, or position) and `month`/`year` (including Year-only) filtering (plus exact `dateStr` and `status`).
  - Self-service `My Attendance` Month/Year filtering synced cleanly with KPI stats, attendance calendar, selected-day card, and quick regularization requests (`isOvernightShift` supported in hospital timezone).
- **Dual-Model Attendance Expectation Logic:**
  - **Roster-Eligible Employees (`rosterEligible = true`):** Evaluated against active published roster assignments. If shift end time has passed in hospital timezone without clock-in and no approved leave exists, marked `ABSENT`.
  - **Normal Employment Employees (`rosterEligible = false`):** Evaluated against Position `workSchedule`. If today is marked `workingDay = true` and scheduled shift end time (or calendar day end) has passed in hospital timezone without clock-in and no approved leave exists, marked `ABSENT`. Non-working days (`workingDay = false`) produce zero absence records.
- **Regularization Workflow:** Employee submits clock-in/out regularization (including overnight shifts parsed in `Hospital.timezone`); managers review (`ALL`/`PENDING`/`APPROVED`/`REJECTED`/`CANCELLED` server filters) with self-approval/rejection guards and atomic database rollback guarantees.
- **Scheduler Robustness:** Empty or missing arguments (`processAutomaticAbsence()`) normalize `hospitalId` gracefully without casting empty objects to Mongoose `ObjectId`.

---

## 3. ACCESS MANAGEMENT & PERMISSION MODEL

- **Canonical Roles:** `super_admin`, `admin`, `employee`.
- **Default Employee Self-Service Permissions:**
  - `hospital.view` (Read-only view of own hospital details)
  - `leave.apply`, `leave.view_own`, `leave.cancel_own`
  - `attendance.view_own`
  - `roster.view` (View active workforce hospital duty roster matrix, My Roster, and roster history)
- **Workforce Management Permissions:**
  - `roster.view`: View workforce published hospital duty rosters & roster history
  - `roster.manage`: Create draft rosters, edit draft layout, share drafts for review, assign staff, delete draft rosters, publish rosters, edit active published rosters, manage roster templates
  - `leave.view_workforce`, `leave.view`, `leave.approve`, `leave.reject`, `leave.manage`
  - `attendance.view`, `attendance.regularization.view`, `attendance.regularization.approve`, `attendance.regularization.reject`, `attendance.regularization.manage`, `attendance.manage`
- **Generic Access Management:** Admin manages permissions and module access for workforce users from `/access-management`.
- **Authorization Pipeline:**
  `Authentication` -> `User` -> `Hospital Scope` -> `Role` -> `Module Access` -> `Permission` -> `Controller` -> `Service` -> `Database`

---

## 4. CANONICAL API ROUTES

- **Auth & Profile:**
  - `POST /api/v1/auth/register` (Admin registration)
  - `POST /api/v1/auth/login` (Authentication)
  - `POST /api/v1/auth/logout` (Revokes JWT token)
  - `GET /api/v1/auth/me` (Profile resolution)
  - `PATCH /api/v1/auth/profile` (Update profile)
  - `POST /api/v1/auth/change-password` (Password update)
  - `POST /api/v1/auth/forgot-password` & `POST /api/v1/auth/reset-password`
- **Hospitals & Timezone:**
  - `/api/v1/hospitals/*` (Hospital Details, Administration & IANA Timezone Configuration)
- **Positions Master:**
  - `/api/v1/positions/*` (Position Master CRUD, rosterEligible toggle & structured work schedule)
- **Access Management:**
  - `/api/v1/access-management/*` (Workforce access listing, get & update access)
- **Hospital Structure:**
  - `/api/v1/structure/*` and `/api/v1/hospitals/:id/floors/*` (Hospital Structure, Floors, Rooms)
- **Employees & Invitations:**
  - `GET /api/v1/hrms/employees/stats` (Workforce summary stats)
  - `GET /api/v1/hrms/employees` (List employees with search, status, role, rosterEligible & positionId filters)
  - `POST /api/v1/hrms/employees/invite` (Send staff invitation)
  - `GET /api/v1/hrms/employees/invitations` (List pending hospital invitations)
  - `PATCH /api/v1/hrms/employees/invitations/:id/cancel` (Cancel pending invitation)
  - `POST /api/v1/hrms/employees/invitations/:id/resend` (Resend pending invitation)
  - `GET /api/v1/hrms/employee-invitations/:token` (Public token verification)
  - `POST /api/v1/hrms/employee-invitations/:token/accept` (Public invitation onboarding)
  - `GET /api/v1/hrms/employees/:id` (Employee record)
  - `PATCH /api/v1/hrms/employees/:id` (Update profile details)
  - `PATCH /api/v1/hrms/employees/:id/status` (Activate/Deactivate employee)
- **Leave Management:**
  - `POST /api/v1/hrms/leaves` (Submit leave application with server-side duration calculation, negative-UTC DOJ/LWD boundary enforcement & same-day split half-day support)
  - `GET /api/v1/hrms/leaves/my` (Self-service leave history with status, type, month, year & reason search)
  - `GET /api/v1/hrms/leaves/calendar` (Who's On Leave calendar with month/year, date-range overlap filtering & coworker privacy stripping)
  - `GET /api/v1/hrms/leaves/stats` (Workforce leave KPI metrics incl. `cancelled` in hospital timezone)
  - `GET /api/v1/hrms/leaves` (Workforce leave applications with status, type, month, year, employee & search filters)
  - `GET /api/v1/hrms/leaves/:id` (Single leave detail with ownership/workforce auth)
  - `PATCH /api/v1/hrms/leaves/:id/approve` & `PATCH /api/v1/hrms/leaves/:id/reject` (Atomic transitions & live employment/LWD re-check on approve)
  - `PATCH /api/v1/hrms/leaves/:id/cancel` (Cancel pending or future `approved` leave by owner w/ `LEAVE_CANCEL_OWN` or HR/Admin w/ `LEAVE_MANAGE`)
- **Attendance & Regularization:**
  - `POST /api/v1/hrms/attendance/check-in` & `POST /api/v1/hrms/attendance/check-out`
  - `GET /api/v1/hrms/attendance/today` & `GET /api/v1/hrms/attendance/my` (`month`, `year`, `startDate`, `endDate`, `status`)
  - `GET /api/v1/hrms/attendance` (Workforce attendance records with `month`, `year`, `search`, `dateStr`, `startDate`, `endDate`, `employeeId`, `status`, pagination up to `limit=500`)
  - `GET /api/v1/hrms/attendance/stats` (Attendance statistics)
  - `POST /api/v1/hrms/attendance/regularization` (Submit regularization)
  - `GET /api/v1/hrms/attendance/regularization/my` & `PATCH /api/v1/hrms/attendance/regularization/:id/cancel`
  - `GET /api/v1/hrms/attendance/regularization` (Workforce regularization requests with `status`, `month`, `year`, `search`, `startDate`, `endDate`, `employeeId`, pagination up to `limit=500`)
  - `PATCH /api/v1/hrms/attendance/regularization/:id/approve` & `PATCH /api/v1/hrms/attendance/regularization/:id/reject`
- **Rosters & Templates:**
  - `/api/v1/hrms/rosters/*` (List w/ `assignmentCount`, Get, History, Create, Duplicate/Clone, Update Draft, Delete Draft, Publish, Share Review w/ `ROSTER_VIEW`+`ROSTER_MANAGE`, Review Comments, Assignments & Move Edits, Bulk Range Assignments, My Roster)
  - `/api/v1/hrms/roster-templates/*` (List, Get, Create, Update, Duplicate, Activate/Deactivate, Delete)
  - `/api/v1/hrms/roster-matrix-templates/*` (List, Create, Update, Delete reusable matrix templates)
- **Platform Modules & Super Admin:**
  - `/api/v1/modules/*` (Module Catalog & Access)
  - `/api/v1/super-admin/*` (Super admin platform administration, hospitals with optional pagination)
- **Centralized Pagination & Filtering Contract (`utils/pagination.util.js`):**
  - Standardized request parameter parsing and clamping: `page` (default `1`), `limit` (default `10`–`20`, max `100`; Leave Calendar supports up to `500`), and `skip`.
  - Consistent pagination metadata object: `pagination: { total, page, limit, totalPages, hasNextPage, hasPrevPage }`. Leave list endpoints return `{ leaves, pagination }` cleanly without duplicate `data` or flat meta fields; Employee, Attendance, and Super Admin endpoints retain `{ <resource>, data, ...meta, pagination }` for backwards compatibility.

---

## 5. FRONTEND STRUCTURE & DESIGN SYSTEM

- **Unified Design System (`theme/`):**
  - Modular token files aligned 1:1 with `mobile/src/theme/`: `colors.js`, `typography.js`, `spacing.js`, `radius.js`, `shadows.js`, `animations.js`, `icons.js`, `tokens.js`, `themeProvider.js`.
  - Brand Palette: Primary Navy (`#20263D`), Soft Ice (`#E8EAF0`), Primary Bright (`#343B56`), Primary Dark (`#171C30`), Background (`#F4F5F9`), Surface (`#FFFFFF`), Border (`#C7CCDA`), `@fontsource/inter`.
  - Semantic Status Colors: Success (`#16845B`), Warning (`#D99027`), Error (`#D64545`), Info (`#426B9B`).
  - Global Notifications: `SnackbarProvider` (`SnackbarProvider.jsx`) + `useSnackbar` (`useSnackbar.js`) + `AppToast`.
- **Layout Layer (`layout/`):**
  - `AppLayout/`: Responsive authenticated shell with mobile drawer, collapsible sidebar, and user session handling.
  - `AuthLayout/`: Dedicated wrapper for authentication, invitation onboarding, and legal pages.
  - `KPIGrid/`: Standardized responsive CSS Grid wrapper for metric summary cards.
- **Navigation Layer (`navigation/`):**
  - Aligned with `mobile/src/navigation/`: `routes.js`, `menuConfig.js` (acyclic sidebar/navbar metadata), `navigationConfig.js`, `guards.jsx`, `drawer.jsx`, `stack.jsx`, `index.jsx`.
- **Redux & Services Layer (`redux/`, `services/`):**
  - `redux/`: Store (`index.js`), `rootReducer.js`, slices (`reducer/auth/`, `reducer/common/`), `types/`.
  - `services/api/`: Unified provider (`apiConfig.js`, `apiError.js`, `apiInterceptor.js`, `axios.js`, `endpoints.js`) plus feature directories (`accessManagement/`, `attendance/`, `auth/`, `employee/`, `hospital/`, `leave/`, `position/`, `roster/`, `structure/`, `superAdmin/`) and `services/storage/authTokenStorage.js`.
- **Common UI Primitives (`components/common/`):**
  - `32` modular `App*` folders matching `mobile/src/components/common/`, each following `{ index.jsx, styles.js }`, exported via `components/common/index.js`:
    `AppAlert`, `AppAvatar` (`InitialsAvatar`), `AppBadge` (`StatusBadge`), `AppButton`, `AppCalendar` (`UnifiedCalendar`), `AppCard` (`GlassCard`, `SectionCard`), `AppCheckbox`, `AppConfirmDialog` (`ConfirmDialog`), `AppContainer`, `AppDataTable` (`DataTable`), `AppDatePicker`, `AppDivider`, `AppEmptyState` (`EmptyState`), `AppErrorState` (`ErrorState`), `AppHeader` (`PageHeader`), `AppIcon`, `AppIconButton`, `AppInput`, `AppListItem` (`InfoRow`), `AppLoader` (`Loading`, `MainContentLoader`), `AppModal` (`Modal`, `StyledDialog`, `StyledPanel`), `AppPagination`, `AppRadio` (`AppRadioGroup`), `AppSearchInput`, `AppSelect`, `AppSkeleton`, `AppStatCard` (`KPICard`, `KPICardWithAction`), `AppSwitch`, `AppTabs` (`AppTab`), `AppText`, `AppTimePicker`, `AppToast` (`AppSnackbar`).
  - `AppDataTable` renders uniform left alignment (`serialNumberAlign = 'left'`, data columns left, `Actions` header/body left) alongside client-side and server-side pagination anchored inside `<TableWrapper>`.
- **Feature Components (`components/features/`):** Domain cards grouped into `attendance/`, `leave/`, `roster/`, and `shared/` (`TodayAttendanceCard.jsx`, `LeaveOverviewCard.jsx`, `RosterEmployeeDropdown.jsx`, `FeatureCardHeader.jsx`, `FeatureStatTile.jsx`).
- **Pages (`pages/`, aligned with `mobile/src/screen/`):**
  - `pages/auth/` (`aboutUs/`, `acceptInvitation/`, `deleteAccount/`, `forgotPassword/`, `landing/`, `login/`, `notFound/`, `privacyPolicy/`, `register/`, `resetPassword/`, `termsPolicy/`, `index.js`)
  - `pages/main/` (`accessManagement/`, `attendance/`, `employees/`, `hospital/`, `leave/`, `overview/`, `positions/`, `profile/`, `roster/`, `structure/`, `superAdmin/`)
  - **Actionable Overview Parity:** Both Web and Mobile Admin dashboards separate live Today's Pulse KPIs & actionable queues (`QueueListCard` for pending approvals, who's on leave today, today's roster coverage) from month/year-scoped Monthly Analytics (`workforceByPosition`, attendance & leave breakdown), while Employee views highlight Today's/Next Scheduled Duty alongside month-scoped attendance and personal request status lists.
  - **Loading & Refresh Lifecycle Parity:** All 10 matching feature pages share Mobile's `useFocusRefetch` + `hasLoadedRef` initial-only loader + silent background refresh + header `Refresh` button (`refreshing` state) with `latestQueryRef` pagination/filter synchronization.
  - **Mobile App (`mobile/`):** React Native TypeScript client documented in [`MOBILE.md`](./MOBILE.md) and [`ARCHITECTURE.md`](./ARCHITECTURE.md).

---

## 6. VERIFICATION & TESTING

- **Backend Integration & Unit Tests (`backend/tests/`, 23 files):**
  - `pagination.test.js` (Unit tests for backend query parsing, parameter sanitization, limit clamping, and pagination metadata generation)
  - `schema.test.js` (Database schema validation and constraints)
  - `auth-foundation.test.js` (JWT issuance, password hashing, and token revocation)
  - `structure.test.js` (Hospital floor and room hierarchy isolation)
  - `permission.test.js` (Capability enforcement and authorization middleware)
  - `core-platform.test.js` (Auth, profile, passwords, module catalog)
  - `unified-employees.test.js` & `invitation-resend.test.js` (82 lifecycle/auth checks incl. `positionId` filter, invitation creation, resend, cancel, cross-tenant email uniqueness, and self-protection rules)
  - `employee-lwd.test.js` (Employee Last Working Day [LWD] inclusive boundaries, post-LWD auth/JWT blocking, roster assignment blocking, leave suppression, automatic absence suppression, and multi-hospital timezone isolation)
  - `datetime-policy.test.js` (Hospital IANA timezone validation, UTC instant resolution, shift timing boundary cutoffs, and timezone policy enforcement)
  - `access-management.test.js` (Workforce access management, tenant isolation, and privilege escalation protection)
  - `leave-management.test.js` (47 scenarios: leave lifecycle, server-side day calculation, self-service applications with month/year filtering, Who's On Leave visibility & coworker privacy, hospital TZ & negative-UTC LWD/DOJ validation, same-day split half-days, future approved cancellation, `user.employeeId` fallback & workforce manager approvals)
  - `attendance.test.js` (Clock-in/out, workforce attendance & regularization `month`/`year`/`search` filtering, tenant isolation)
  - `attendance-regularization.test.js` (Atomic regularization approval transactions & rollbacks)
  - `attendance-leave-integration.test.js` (9 regression cases verifying leave pagination envelope, hospital isolation, date ranges, status filtering, and `ON_LEAVE` check-in block vs decoupled leave approval)
  - `attendance-normal-schedule.test.js` (Normal employment working-day scheduling, per-day shift timing persistence, position `workSchedule` regression checks, and automatic absence evaluation)
  - `roster.test.js`, `roster-r2.test.js`, & `roster-dropdown-pagination.test.js` (Roster creation, draft updates, review comments, paginated employee dropdown search, shift assignments, single-assignment date rules, delete draft roster scenarios, roster history & read-only immutability, roster templates lifecycle, bulk-range assignment, dedicated Leave ↔ Roster assignment blocking)
  - `roster-history.test.js` (Hospital-timezone roster history & `my-roster` cutoff regression checks)
  - `roster-multishift.test.js` (Phase 1 Multi-Shift: same nurse multiple non-overlapping shifts on one date, shift overlap detection, duplicate prevention, independent shift deletion, attendance protection, and concurrent assignment safety)
  - `roster-bulk-multishift.test.js` (Phase 2 Bulk Multi-Shift: multi-shift assignment across date ranges or entire roster, atomic all-or-nothing conflict checking, overnight shifts across adjacent dates, leave conflict blocking, and concurrent safety)
  - `full-qa-audit.test.js` (Complete Access Management permissions matrix audit across all system modules)
- **Backend Architecture (`backend/src/`):** Domain-modular Option 1 layout matching frontend/mobile (`index.js` -> `app.js` + `config/db.js`, central `routes/index.js` mounting `src/modules/<domain>/` for all 11 domains [`accessManagement`, `attendance`, `auth`, `employee`, `hospital`, `leave`, `module`, `position`, `roster`, `structure`, `superAdmin`] with HTTP-only controllers, domain services/sub-modules, Mongoose models, validators & constants, plus shared `services/`, `middleware/`, `templates/`, and `utils/`).
- **Frontend Verification (`frontend/`):** `npm run lint` (`oxlint`, `0` warnings / `0` errors across `246` files, `0` import cycles) and `npm run build` (`vite build`).
- **Mobile Verification (`mobile/`):** `npx tsc --noEmit`, `npm run lint` (`eslint .`), and `npm test` (`30` Jest test suites / `162` tests in `mobile/__tests__/`).
