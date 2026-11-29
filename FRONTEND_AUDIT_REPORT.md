# VARDAAN Frontend Audit Report

**Audit date:** 29 November 2026
**Scope:** Static review of the current frontend after strict API versioning, plus configured frontend build and lint.
**Audit change policy:** The initial audit changed no application code. The three frontend defects listed below were subsequently fixed in a narrow follow-up, preserving the existing working-tree changes. This follow-up did not change backend files, API paths, schemas, database data or dependencies.

## Executive summary

The frontend API layer is aligned with the canonical API prefix: the shared Axios base URL ends at `/api`, and service methods append `/v1/...`; all HRMS service calls inspected use `/v1/hrms/...`. No legacy endpoint strings, duplicate API path segments, direct `fetch`/XHR calls, or API transport calls outside the shared Axios client were found in `frontend/src`.

The frontend production build succeeds. Lint exits successfully with **55 warnings** after fixing the prior undefined `Button` reference. The completed-attendance rendering branch now has the MUI `Button` import it requires. Calendar empty-state copy is neutral, and malformed/expired JWTs now use one session cleanup helper. Interactive browser verification was not available, so these state branches were reviewed statically rather than exercised against a live app.

The source shows role and permission gates, token storage and a 401 logout path. No refresh-token flow is implemented in the frontend. Runtime behavior, actual API response contracts, responsive appearance, and authorization enforcement by the server cannot be established by source inspection and were not manually exercised. There are no frontend test scripts, frontend test/spec files, TypeScript source files, or TypeScript config in the inspected frontend.

### Finding classification

- **PASS**: confirmed by source/static checks.
- **BUG**: concrete defect visible from source or static check.
- **NEEDS MANUAL TESTING**: requires running application/API and interactive validation.
- **NOT IMPLEMENTED**: no implementation found in the audited frontend.
- **NOT VERIFIED**: unavailable to this frontend-only static/build audit.

## Audit coverage

Audited authentication pages, shared Axios/services, route guards, admin and super-admin pages, dashboard, shared calendar, layout/sidebar, common tables/dialogs/loaders, permission helpers, theme and snackbar provider. Main source areas are `frontend/src/services/`, `frontend/src/pages/`, `frontend/src/routes/`, `frontend/src/components/`, `frontend/src/wrapper/`, `frontend/src/theme/`, and `frontend/src/utils/`.

## Technology and frontend architecture

| Area | Finding |
|---|---|
| UI stack | **PASS** — React 19, Vite 8 and Material UI 9 are declared in `frontend/package.json`. |
| API client | **PASS** — one Axios instance at `frontend/src/services/api/client.js:4-11`, configured from `VITE_API_URL` with fallback `http://localhost:3000/api`. The local frontend env value was inspected without printing its contents; it ends in `/api` and does not include `/v1`. |
| API auth/error interceptors | **PASS** — `frontend/src/services/api/interceptors.js:1-45` attaches the stored bearer token and clears client session values/redirects on 401 for non-exempt endpoints. |
| State | **PASS** — state is primarily page/component React state; shared snackbar state uses React context in `frontend/src/theme/SnackbarProvider.jsx`. Redux Toolkit and React Redux are installed, but no frontend store/provider or usage was found in the inspected source. |
| TypeScript | **NOT IMPLEMENTED** — inspected frontend has no `.ts`/`.tsx` source or `tsconfig`. |
| Tests | **NOT IMPLEMENTED** — `frontend/package.json` defines only `dev`, `build`, `lint`, and `preview`; no frontend test script or test/spec files were found. |

## API integration audit

### Client configuration and transport

- **PASS** — Axios base URL ends at `/api`: `frontend/src/services/api/client.js:4-8`.
- **PASS** — API paths append `/v1/...` rather than `/api/...` or `/v1/v1/...`.
- **PASS** — all HRMS service paths use `/v1/hrms/...`.
- **PASS** — no calls to removed legacy paths such as `/api/auth`, `/v1/leaves`, `/v1/rosters`, or `/v1/attendance` were found in frontend source.
- **PASS** — no direct `fetch`, `XMLHttpRequest`, or independent Axios API client/calls were found outside the shared client and its interceptor. Service modules import `frontend/src/services/api/client.js`.
- **NEEDS MANUAL TESTING** — no live requests were executed, so successful responses, payload compatibility and server-side permissions are not proven by static path inspection.

### Service-to-endpoint mapping

| Service file | Canonical paths referenced |
|---|---|
| `frontend/src/services/auth.service.js` | `/v1/auth/login`, `/register`, `/logout`, `/me`, `/forgot-password`, `/reset-password`, `/change-password`, `/profile` |
| `frontend/src/services/hospital.service.js` | `/v1/hospitals/me`, `/overview`, hospital create/update under `/v1/hospitals` |
| `frontend/src/services/superAdmin.service.js` | `/v1/super-admin/hospitals`, `/v1/super-admin/hospitals/:id` |
| `frontend/src/services/structure.service.js` | `/v1/hospitals/:hospitalId/floors/...` and nested room endpoints |
| `frontend/src/services/module.service.js` | `/v1/modules` and `/v1/modules/:moduleKey` |
| `frontend/src/services/position.service.js` | `/v1/positions` and position update/status endpoints |
| `frontend/src/services/employee.service.js` | `/v1/hrms/employees/...`, `/v1/hrms/employee-invitations/...` |
| `frontend/src/services/accessManagement.service.js` | `/v1/access-management/...` |
| `frontend/src/services/roster.service.js` | `/v1/hrms/rosters/...`, `/v1/hrms/roster-templates/...` including history, assignment, bulk-range, publish, share and comments |
| `frontend/src/services/leave.service.js` | `/v1/hrms/leaves`, `/my`, `/stats`, `/balance`, and leave action endpoints |
| `frontend/src/services/attendance.service.js` | `/v1/hrms/attendance/...` including check-in/out, history, stats and regularization |

The above is the service inventory. The API service layer is centralized; pages generally call services rather than constructing URLs themselves.

## Authentication and route protection

| Check | Result and evidence |
|---|---|
| Login | **PASS (static)** — `frontend/src/pages/auth/Login.jsx:27-72` submits through auth service and persists the token and decoded session fields. **NEEDS MANUAL TESTING** for credentials, response contract and redirect behavior. |
| Registration | **PASS (static)** — `frontend/src/pages/auth/Register.jsx:33-63` performs client-side required/password-match checks and calls the service. **NEEDS MANUAL TESTING** against API and email flow. |
| Forgot/reset password | **PASS (static)** — pages call the corresponding service methods and expose loading/error/success paths (`ForgotPassword.jsx`, `ResetPassword.jsx`). **NEEDS MANUAL TESTING** for email/token lifecycle. |
| Invitation acceptance | **PASS (static)** — `frontend/src/pages/auth/AcceptInvitation.jsx` fetches invitation details and submits password acceptance through employee service. **NEEDS MANUAL TESTING** for token expiration and end-to-end invitation. |
| Profile | **PASS (static)** — `frontend/src/pages/shared/Profile.jsx:200-252` has profile update and password change calls; profile route is protected. **NEEDS MANUAL TESTING** for server response and persisted profile state. |
| Logout | **PASS (client-side)** — Profile sends `/v1/auth/logout` and removes local session fields in its logout path (`Profile.jsx:265-280`). Super-admin/admin dashboard logout flows also call the endpoint and clear local storage. Server-side token invalidation is **NOT VERIFIED** here. |
| Token persistence | **PASS (static)** — token and role/session data are stored in localStorage and read after route changes/page initialization. Refresh persistence is **NEEDS MANUAL TESTING** in a browser. |
| Refresh behavior | **NOT IMPLEMENTED** — no refresh-token service or refresh interceptor was found. The 401 interceptor clears session and sends the browser to `/login` (`frontend/src/services/api/interceptors.js:22-36`). |
| Route guards | **PASS (static)** — `frontend/src/routes/index.jsx:25-51,76-110` checks JWT payload/expiry, role, employee module and permission; route declarations apply role and permission gates from line 150 onward. Backend authorization remains authoritative and is **NOT VERIFIED** by this frontend audit. |
| Invalid token cleanup | **PASS (static)** — expired and malformed JWTs both use `clearSession` to remove authentication/session keys (`frontend/src/routes/index.jsx:25-62`). |

## Module inventory

| Module | Status | Source-based assessment |
|---|---|---|
| Authentication & User Management | **PASS / NEEDS MANUAL TESTING** | Login, registration, password reset, invitation acceptance, profile/password update and logout service calls exist. Session/redirect and email/token flows require runtime verification. No token refresh is implemented. |
| Super Admin | **PASS / NEEDS MANUAL TESTING** | Dashboard, hospital listing and hospital details use super-admin service and routes restricted to `super_admin` in `routes/index.jsx`. Listing/dashboard loading and errors are represented in pages. Read-only role behavior beyond rendered controls needs manual testing. |
| Hospital Management | **PASS / NEEDS MANUAL TESTING** | `pages/admin/Hospital.jsx` uses hospital service for own hospital/overview and create/update forms. Form submission/validation and empty/error states exist. API response shape and responsive behavior need manual checks. |
| Hospital Structure | **PASS / NEEDS MANUAL TESTING** | `StructurePage.jsx`/`FloorDetails.jsx` use nested hospital/floor/room service operations; routes apply structure view permission. CRUD, navigation and data ownership require live checks. |
| Position Management | **PASS / NEEDS MANUAL TESTING** | `PositionsPage.jsx` uses position service and permission helper. Create/update/status UI exists; validation, role visibility and API outcomes require runtime checks. |
| Employee Management | **PASS / NEEDS MANUAL TESTING** | `EmployeesPage.jsx` and `employee.service.js` cover employee listing, invitation, updates/status, stats, invitation management and acceptance. API response normalization has several fallback shapes; live contract behavior is not verified. |
| Access Management | **PASS / NEEDS MANUAL TESTING** | `AccessManagementPage.jsx` reads/updates user permission/module settings through access-management service and gates UI using permission helpers. Confirm backend access policy and employee-specific visibility manually. |
| Roster Management | **PASS / NEEDS MANUAL TESTING** | `RosterManagementPage.jsx` and `roster.service.js` cover templates, roster lifecycle, assignment CRUD/bulk, history, publish, share/comments and employee roster view. No leave-status/conflict prompt string was found in this page/source search. Interactive validation, publish and history require manual testing. |
| Leave Management | **PASS / NEEDS MANUAL TESTING** | `LeaveManagementPage.jsx` and `leave.service.js` cover application, personal/management listing, stats, balance and approve/reject/cancel actions. Search found no roster conflict warning in leave UI. API outcomes and leave balance calculations need live checks. |
| Attendance Management | **PASS / NEEDS MANUAL TESTING** | `AttendancePage.jsx` calls attendance-only endpoints for manual check-in/out, records, stats and regularization; its calendar events are constructed only from `myHistory` (`:183-206`). No roster or leave service is imported. MUI `Button` is now imported for the completed check-in/out state (`:4,742`). The incomplete/completed branches were inspected statically; runtime validation remains manual. |
| Attendance Regularization | **PASS / NEEDS MANUAL TESTING** | Attendance service supplies own/hospital regularization list, create, cancel, approve and reject; modal and review UI are present. API state transitions and permissions need runtime testing. |
| Dashboard & Shared UI | **PASS / NEEDS MANUAL TESTING** | Dashboard loads attendance, roster and leave separately using `Promise.allSettled` (`AdminDashboard.jsx:564-597`) and uses attendance stats endpoint separately (`:623-635`). Shared layout/sidebar, MUI theme, snackbar, DataTable, dialogs, loaders and empty states exist. Calendar empty-state copy is now neutral. Responsive behavior and console output need browser testing. |

## Leave, roster and attendance independence

- **PASS (static)** — Attendance page imports `attendanceService` but not leave or roster service. Calendar events are built from attendance history only (`frontend/src/pages/admin/AttendancePage.jsx:183-206`).
- **PASS (static)** — dashboard retrieves attendance, roster and leave in distinct promises and updates independent state (`frontend/src/pages/admin/AdminDashboard.jsx:564-597`). Attendance graph uses attendance stats endpoint (`:623-635`). Roster card is a separate dashboard display, not an input to attendance status.
- **PASS (static)** — the employee attendance status is derived from the attendance response (`AdminDashboard.jsx:728-735`); roster duty is separately stored/displayed (`:576-585`). No source evidence found that leave or roster writes are initiated from the attendance UI.
- **PASS (search)** — no frontend source usage of roster-driven absent generation, roster-based attendance generation, leave-based attendance suppression, or biometric machine integration was found. **Biometric integration remains NOT IMPLEMENTED / out of scope.**
- **PASS (static)** — shared calendar fallback text is now neutral (“Records for this date will appear here when available”) (`frontend/src/components/calendar/DayView.jsx:74-75`), so it does not imply leave, roster or attendance data are combined.
- **NEEDS MANUAL TESTING** — UI behavior for leave approval, roster assignment on leave dates, attendance history and dashboard metrics cannot be proven without the running API and representative data. Backend side-effect behavior is outside this frontend audit.

## UI/UX and static-quality findings

### FIXED — Medium: undefined attendance `Button`

The completed-attendance branch at `frontend/src/pages/admin/AttendancePage.jsx:742` renders MUI `<Button>`. The import was added at line 4, matching the existing MUI component styling without changing attendance state logic. The incomplete check-in/out branches still use their existing `AppButton` implementation. Static review confirms both branches resolve to imported components; no browser interaction test was run.

### FIXED — Low: stale calendar empty-state copy

`frontend/src/components/calendar/DayView.jsx:74-75` now uses neutral wording that accurately applies to each UnifiedCalendar consumer: attendance (`AttendancePage.jsx:988`), leave (`LeaveManagementPage.jsx:694`), and roster (`RosterManagementPage.jsx:2398`). No calendar data sources were connected or changed.

### FIXED — Low: malformed JWT leaves stale local session data

`frontend/src/routes/index.jsx:25-38` defines `clearSession` for only authentication/session keys. Both expiration (`:48-51`) and malformed token decode (`:54-56`) paths now call it and return `null`, preserving the existing protected-route redirect behavior. Public routes are not newly gated; the helper is only invoked when role decoding runs.

### Lint warnings

`npm run lint` exits **0**, with **55 warnings and no lint errors**. The prior undefined `Button` warning is gone. Remaining warnings include:

- Hook dependency/closure warnings in `pages/admin/AttendancePage.jsx:138,146` and `RosterManagementPage.jsx:285,303`.
- A roster callback references `handleOpenRosterDetails` during its declaration and omits it and `showToast` from dependencies (`RosterManagementPage.jsx:285`); verify behavior under rerenders and active-roster changes.
- React ref access during render and effect-driven state updates in `components/RosterEmployeeDropdown.jsx:70-78,161-168,357-370`.
- Effect-driven state updates in `components/DataTable.jsx:166`, `pages/admin/LeaveManagementPage.jsx:85,335,1018,1107`, `EmployeesPage.jsx:88,272`, `PositionsPage.jsx:346`, `Hospital.jsx:56,160,309`, `StructurePage.jsx:55,338,396`, `Profile.jsx:174`, `FloorDetails.jsx:55,338`, `AccessManagementPage.jsx:335,874`, and several other files listed in lint output.
- Unused declarations/parameters in `StatusBadge.jsx:31`, `rosterPdfGenerator.js:3,369`, `AuthLayout.styles.js:47,83,90,110`, `AccessManagementPage.jsx:854`, `EmployeesPage.jsx:638`, `LeaveManagementPage.jsx:644`, `AdminDashboard.jsx:533-534`, and `RosterManagementPage.jsx:84`.
- Fast-refresh and error-boundary guidance warnings in `SnackbarProvider.jsx:65` and `routes/index.jsx:54,100`.
- Impure `Date.now()` call during render in `AdminDashboard.jsx:737` and memoization warnings in `RosterManagementPage.jsx:1139`.

Most listed warnings are maintainability/performance leads, not independently reproduced user-visible defects. They should be triaged separately and not all require changes.

### Responsive UI, errors, forms and notifications

- **PASS (source presence)** — shared MUI theme, AppLayout/sidebar, DataTable, ConfirmDialog, loading/skeleton components, EmptyState/ErrorState and snackbar components are present and reused.
- **PASS (source presence)** — major create/update/approval forms generally have local validation, loading state and toast/error handling.
- **NEEDS MANUAL TESTING** — responsive layout at mobile/tablet/desktop, keyboard/accessibility behavior, actual empty/loading/error rendering, console errors and all form/API flows require browser/API checks. No browser interaction test was run.
- **NOT VERIFIED** — no screenshot/browser visual audit or real console capture was performed.

## Build and static verification results

| Check | Result |
|---|---|
| Frontend production build | **PASS** — `npm run build -- --outDir /tmp/vardaan-frontend-audit-dist` completed successfully. Build output was directed outside the repository. Vite emitted its standard large-chunk warning for a generated JS bundle above 500 kB. |
| Oxlint | **PASS with warnings** — `npm run lint` exit code 0; 55 warnings, no errors. |
| TypeScript | **NOT IMPLEMENTED / N/A** — no TS source/config or check script found. |
| Frontend automated tests | **NOT IMPLEMENTED / N/A** — no test script or test/spec files found. |
| Legacy path search | **PASS** — no removed legacy endpoint paths found in frontend source. |
| Duplicate `/api/api` or `/v1/v1` search | **PASS** — none found. |
| Direct API transport search | **PASS** — no direct `fetch`/XHR/API Axios usage outside the shared API client layer. |
| Runtime/API/browser checks | **NOT VERIFIED** — not executed; therefore no claim is made about live endpoint success or visual/runtime behavior beyond static source findings. |

## Findings by severity and priority

| Priority | Severity | Classification | Finding | Location |
|---|---|---|---|---|
| P1 | Medium | PASS (fixed) | Imported MUI `Button` for completed attendance render; state logic unchanged. | `frontend/src/pages/admin/AttendancePage.jsx:4,742` |
| P2 | Low | PASS (fixed) | Replaced cross-module calendar copy with neutral wording. | `frontend/src/components/calendar/DayView.jsx:74-75` |
| P2 | Low | PASS (fixed) | Shared cleanup now clears relevant session keys for malformed and expired JWTs. | `frontend/src/routes/index.jsx:25-62` |
| P2 | Medium | NEEDS MANUAL TESTING | Roster callback captures `handleOpenRosterDetails`/`showToast` without dependencies; verify active roster selection and error notifications after state changes. | `frontend/src/pages/admin/RosterManagementPage.jsx:285,303` |
| P3 | Low | NEEDS MANUAL TESTING | 56 lint warnings include hook dependency, render purity, unused declaration, and effect state warnings; user-visible impact is unverified. | Locations enumerated in lint warnings above. |
| P3 | — | NOT IMPLEMENTED | Token refresh is not implemented in the frontend. | `frontend/src/services/api/interceptors.js:22-36` |
| P3 | — | NOT IMPLEMENTED | Frontend automated test suite is not configured. | `frontend/package.json` |
| P3 | — | NOT VERIFIED | Actual role enforcement, API payload compatibility, responsive behavior and browser console state were not manually tested. | Runtime verification required. |

No Critical or High severity issue was confirmed by this frontend audit.

## Follow-up and remaining recommendations

1. **P2:** Review roster callback hook dependencies and validate active roster auto-selection and error notifications under state/data changes.
2. **P3:** Add frontend component/service tests around auth/session, canonical path construction, leave/roster/attendance isolation, payload mapping and permission gates.
3. **P3:** Manually verify live API requests, authorization behavior, mobile/tablet/desktop layouts, console output, error/loading/empty states, and incomplete/completed attendance UI states. Keep biometric integration out of scope.

## Limitations

This report is a frontend source/static/build audit, not an end-to-end validation. No backend database/API tests, authentication server invalidation test, browser session replay, responsive screenshot review, or production consumer check was performed. Static path correctness does not establish server response compatibility. Pre-existing uncommitted workspace changes were preserved; this follow-up changed only the three requested frontend files plus this report.
