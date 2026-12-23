# Vardaan

A full-stack multi-tenant Hospital Workforce Management SaaS platform built with Node.js, Express, MongoDB, React, Vite, Material UI, and React Native.

---

## 📚 Documentation Index

All project documentation is organized cleanly at the repository root:

| Document | Audience / Scope |
| --- | --- |
| [`PROJECT_CONTEXT.md`](./PROJECT_CONTEXT.md) | System overview, Core & HRMS module workflows, business rules, data models, permissions & test inventory |
| [`ARCHITECTURE.md`](./ARCHITECTURE.md) | Multi-tenant security pipeline, cross-platform structure (`backend/`, `frontend/`, `mobile/`), & shared 32 `App*` UI parity |
| [`BACKEND.md`](./BACKEND.md) | Node/Express/MongoDB API guide, env vars, schemas, routes, pagination contract & integration tests |
| [`WEB.md`](./WEB.md) | React 19 + Vite 8 + MUI 9 web app, design tokens, modular pages & scripts |
| [`MOBILE.md`](./MOBILE.md) | React Native CLI (`0.88.1` TypeScript) Android/iOS setup, Keychain security, navigation & Jest suite |

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-18%2B-339933?logo=node.js&logoColor=white" alt="Node.js 18+" />
  <img src="https://img.shields.io/badge/Express-5.x-000000?logo=express&logoColor=white" alt="Express 5" />
  <img src="https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white" alt="MongoDB" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white" alt="React 19" />
  <img src="https://img.shields.io/badge/Vite-8.x-646CFF?logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/MUI-9.x-007FFF?logo=mui&logoColor=white" alt="MUI" />
</p>

## 🏛️ System Architecture

```
VARDAAN SaaS
│
├── CORE PLATFORM
│   ├── Authentication (JWT with token revocation, password confirmation & reset)
│   ├── Hospital / Tenant (Strict tenant isolation & IANA Hospital Timezone support)
│   ├── Users (Authentication & Identity)
│   ├── Roles (super_admin, admin, employee)
│   ├── Permissions (Centralized granular capability registry)
│   ├── Module Access (core, hrms, hospital_structure)
│   ├── Access Management (Workforce permissions & module configuration)
│   ├── Hospital Structure
│   │   ├── Floor
│   │   └── Room
│   └── Positions (Hospital designation master, rosterEligible flag & per-day work schedule/timing)
│
└── MODULES
    └── HRMS
        ├── Employees (Workforce staff record reciprocal to User, LWD boundary enforcement, cross-tenant email uniqueness checks)
        ├── Invitations (Centralized invitation flow with SHA-256 token hashing, 48h expiration, resend & cancel actions)
        ├── Leave Management (Apply with Full/Half-Day server calculation, My Leave, Who's On Leave Calendar, Approval, Rejection, Cancellation, Stats, Workforce Leave)
        ├── Attendance & Regularization (Clock-In/Out, Regularization Requests & Atomic Approvals, Date-Wise Grouping, Search & Filtering, Dual-Model Expectations & Hospital Timezone-Aware Background Scheduler)
        └── Roster Module (Simplified Direct Architecture, Reusable Roster Templates & Matrix Templates, Multiple Active Rosters with Roster Switcher, Shift Columns, Duty Areas, Draft/Current/History Lifecycle, Delete Draft, Immutability, Populated Staff Contact Info & Phone Display, Single-Page PDF Summary Export)
```

## ✨ Features

### 1. Authentication & Security
- Admin registration and multi-role login (`super_admin`, `admin`, `employee`).
- Password confirmation validation on registration and password reset.
- Stateless JWT-based authentication with `RevokedToken` support for explicit logout.
- In-app profile updates and password changes.
- Password reset via secure email tokens.
- Strict tenant and hospital isolation enforced server-side on all tenant queries.

### 2. Hospital Administration & Multi-Tenancy
- Hospital creation and management (1:1 Admin to Hospital ownership).
- Configurable **Hospital Timezone** using IANA identifiers (`Asia/Kolkata`, `Asia/Dubai`, `Asia/Singapore`, etc.) ensuring shift timings, attendance cutoffs, and automatic absence logic execute in local hospital time.
- Hospital Structure: Floors and generic Rooms with deletion/deactivation safety checks.

### 3. Positions Master & Attendance Expectations
- Hospital-specific position/designation master (e.g. HR Manager, Staff Nurse, Medical Officer, Doctor).
- Configurable default module access assigned during employee onboarding.
- Position active/inactive status lifecycle.
- **Roster Eligibility Toggle (`rosterEligible`):**
  - `rosterEligible = true`: Expected work shifts derived strictly from Roster assignments.
  - `rosterEligible = false`: Expected work schedule derived from Position per-day working days & shift start/end times (`workSchedule`).

### 4. Workforce & Employee Management
- Centralized Employee table with reciprocal references between User and Employee records.
- Status filters (`All`, `Active`, `Inactive`).
- **Invitations Lifecycle:**
  - Secure invitation generation with SHA-256 token hashing and 48-hour expiration.
  - Public invitation onboarding flow creating linked User and Employee accounts.
  - Resend pending invitation with regenerated token and refreshed expiration.
  - Cancel pending invitation to immediately invalidate onboarding links.
  - Cross-tenant email uniqueness validation to prevent duplicated identities across hospitals.
- **Last Working Day (LWD) Operational Rules:**
  - LWD marks the inclusive last active day of employment in hospital local time.
  - Post-LWD operational access is strictly blocked across login, JWT authentication (HTTP 403 `EMPLOYMENT_ENDED`), roster assignments, leaves, and attendance marking.
  - Historical records (attendance, leaves, rosters) are immutably preserved upon employment termination.
- Self-protection and privilege rules preventing unauthorized status changes or self-deactivation.

### 5. Leave Management
- Self-service leave applications (`leave.apply`, `leave.view_own`, `leave.cancel_own`) with Full-Day and Half-Day (`FIRST_HALF`, `SECOND_HALF`) support and server-side day calculation.
- Workforce Leave governance (`leave.view_workforce`, `leave.view`, `leave.approve`, `leave.reject`, `leave.manage`) with self-approval/self-rejection protection (`403 Forbidden`).
- Hospital-isolated **Who's On Leave** calendar (`Approved` leaves for everyone with coworker privacy protection; `Approved + Pending` for Admins and permitted workforce viewers) with month/year & date-range filtering.
- Employment eligibility (DOJ–LWD window), past/invalid calendar date rejection, and hospital timezone validation (`Hospital.timezone`).

### 6. Attendance & Background Automatic Absence
- Employee check-in/out tracking with working duration computation.
- **Workforce Attendance Table & Month Lookup:**
  - Date-wise accordion/grouped attendance logs displaying check-ins and working duration.
  - Server-backed employee `search` (employee name, ID, email, or position), `month` & `year` filtering, exact date filtering, and a Filtered Summary strip (`Present`, `Half Day`, `Absent`, `Total Hours`).
  - `My Attendance` Month/Year selection synced with KPI summary cards and calendar browsing.
- **Dual Expectation Evaluation Model:**
  - Roster assignments for `rosterEligible = true`.
  - Position `workSchedule` for `rosterEligible = false`.
- Attendance regularization submission, cancellation, and atomic approval transactions.
- Automated background scheduler executing periodic absence marking in local **Hospital Timezone** once shift end times pass.

### 7. Roster Module & Template Management
- **Multi-Shift Nurse Assignments (Phase 1 & Phase 2):**
  - **Single-Date Multi-Shift:** Allows the same nurse/employee to be assigned to multiple non-overlapping shifts on the same date (e.g., Morning 07:00–13:00, Evening 14:00–20:00, Night 21:00–07:00).
  - **Bulk Multi-Shift Range Assignment:** HR can assign an employee to multiple shifts across a custom date range or the entire roster period in one action.
  - **Conflict & Overlap Prevention:** Strictly blocks overlapping shifts (HTTP 409 `SHIFT_OVERLAP`) including overnight shift boundaries across adjacent dates and duplicate assignments (`DUPLICATE_ASSIGNMENT`) with all-or-nothing transactional guarantees.
  - **Independent Shift Deletion:** Deleting one shift keeps all other shifts on that date intact.
  - **Automatic Index Migration:** Drops legacy unique index `{ hospitalId: 1, employeeId: 1, date: 1 }` on startup to support multi-shift data.
- **Roster Templates & Matrix Templates:** Full template actions (Edit, Copy/Duplicate, Activate/Deactivate, Delete) plus reusable Matrix Templates (`/api/v1/hrms/roster-matrix-templates/*`) storing matrix layouts and slot assignments. Deactivated templates remain visible with `Status: INACTIVE` and an `Activate` action.
- **Roster Switcher:** Current Roster tab supports multiple coexisting active rosters with a Roster Switcher dropdown selector.
- **Staff Contact Information Display:** Roster duty cells display staff name, initials avatar, email, and phone number (`phone`), providing immediate contact access for shift coordinators.
- **Roster Lifecycle:** `DRAFT` → `PUBLISHED`. Authorized managers (`roster.manage`) can delete draft rosters via modal confirmation dialogs.
- **Roster History & Immutability:** Published rosters past their end date move to **Roster History**. Historical rosters are read-only (API rejects updates, deletion, or re-publishing with HTTP `409 Conflict`).
- **Single-Page PDF Summary Export:** Clean single-page PDF export for any roster date range, deduplicating employee names per shift cell and omitting empty text placeholders.

### 8. Access Management
- Unified Access Management screen for administrators to manage permissions and module access for workforce accounts (`employee` role).
- Grouped capability permissions (Hospital Structure, Workforce, Hospital Info, Positions, Leave, Attendance, Roster).
- Module access toggling (`hrms`, `hospital_structure`).
- Privilege escalation protections preventing ordinary administrators from altering system-level admin accounts or self-modifying access.

### 9. Centralized Pagination & Reusable DataTable
- **Backend Standardized Pagination (`pagination.util.js`):** Unified pagination parameter parsing, limit clamping, and metadata generation (`total`, `page`, `limit`, `totalPages`, `hasNextPage`, `hasPrevPage`) across Employee, Leave, Attendance, Roster Dropdown, and Super Admin listing endpoints.
- **Dual-Mode Frontend DataTable (`components/common/AppDataTable`):**
  - Integrated **Serial Number (`S.No.`)** column with tabular numeric styling, left-aligned alongside data columns and `Actions` (`serialNumberAlign = 'left'`).
  - Built-in automatic client-side pagination (`pagination = true`, rows-per-page options `[10, 20, 25, 50, 100]`) with automatic reset on search or filter updates.
  - Controlled server-side pagination mode for high-volume datasets.
  - Pinned bottom `<StyledPagination>` bar anchored within an outer `<TableWrapper>` card.

## 🧱 Tech Stack

### Backend
- **Runtime & Framework:** Node.js (18+), Express.js (v5)
- **Database & ODM:** MongoDB Atlas, Mongoose (v9)
- **Auth & Cryptography:** JSON Web Tokens (jsonwebtoken), bcryptjs, crypto
- **Mailing:** Nodemailer
- **Environment & Config:** dotenv, cors

### Frontend
- **Framework & Build:** React 19, Vite (v8)
- **UI Library & Styling:** Material UI (v9), Emotion (`@emotion/react`, `@emotion/styled`), Material Icons, `@fontsource/inter`
- **Routing, State & Networking:** React Router DOM (v7), Redux Toolkit, Axios (`services/api/provider/`)
- **Navigation & Layout Architecture:** React Router stack + drawer navigation layer (`src/navigation/`, with `menuConfig.js` keeping menu metadata acyclic), layout shells (`AppLayout`, `AuthLayout`, `KPIGrid`)
- **Document Generation:** jsPDF (`jspdf`, `jspdf-autotable`)
- **Unified Design System (`src/theme/`):**
  - Unified Brand Color Palette (aligned with Mobile): Navy Primary (`#20263D`), Soft Ice (`#E8EAF0`), Primary Bright (`#343B56`), Canvas (`#F4F5F9`), Surface (`#FFFFFF`), Border (`#C7CCDA`).
  - Semantic Status Colors: Success (`#16845B`), Warning (`#D99027`), Error (`#D64545`), Info (`#426B9B`).
  - `32` modular `App*` common primitives matching `mobile/` (`src/components/common/App*/{index.jsx,styles.js}`): `AppAlert`, `AppAvatar`, `AppBadge`, `AppButton`, `AppCalendar`, `AppCard`, `AppCheckbox`, `AppConfirmDialog`, `AppContainer`, `AppDataTable`, `AppDatePicker`, `AppDivider`, `AppEmptyState`, `AppErrorState`, `AppHeader`, `AppIcon`, `AppIconButton`, `AppInput`, `AppListItem`, `AppLoader`, `AppModal`, `AppPagination`, `AppRadio`, `AppSearchInput`, `AppSelect`, `AppSkeleton`, `AppStatCard`, `AppSwitch`, `AppTabs`, `AppText`, `AppTimePicker`, `AppToast`.
  - Global toast notification system (`SnackbarProvider` + `useSnackbar.js` + `AppToast`).
  - Unified loading, focus-refetch (`useFocusRefetch`), and non-flickering `Refresh` controls matching Mobile across all 10 screens (`0` `oxlint` warnings/errors).
- **Public Compliance Routes:** Privacy Policy (`/privacy-policy`) and Account Deletion (`/delete-account`).

### Mobile (`mobile/`)
- **Framework:** React Native CLI (`0.88.1`), React `19.3.0`, TypeScript `^6.0.3` (New Architecture + Hermes)
- **Navigation & State:** React Navigation v7 (Native Stack & Drawer), Redux Toolkit + `redux-persist`, Formik + Yup, `react-native-keychain`
- **Design & Common UI:** Matching Navy tokens (`src/theme/`), responsive scaling (`src/utils/scale.ts`), roster schedule export (`src/utils/rosterPdfGenerator.ts`), shared API provider/feature structure (`src/services/api/`), and `32` modular `App*` common primitives (`src/components/common/App*/{index.tsx,styles.ts,types.ts}`).
- **Implemented Screens:** Overview (role-aware Admin, Super Admin & Employee views with KPIs and operational graphs), Hospital, Hospital Structure, Positions, Employees, Attendance (with month/year & employee search filtering), Leave Management, Roster, Access Management, Super Admin Hospitals, My Profile
- **Architecture Guide:** See [`ARCHITECTURE.md`](./ARCHITECTURE.md) and [`MOBILE.md`](./MOBILE.md).

## ⚙️ Setup & Running Locally

### 1. Backend Setup
Create `backend/.env`:
```env
PORT=3000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=your_email@example.com
SMTP_PASS=your_email_password
SMTP_FROM_NAME=Vardaan
SMTP_FROM_EMAIL=your_email@example.com
FRONTEND_URL=http://localhost:5173
```

Run backend:
```bash
cd backend
npm install
npm run dev
```

### 2. Frontend Setup
Create `frontend/.env`:
```env
VITE_API_URL=http://localhost:3000/api
```

Run frontend:
```bash
cd frontend
npm install
npm run dev
```

### 3. Running Automated Tests & Checks
```bash
# Backend integration tests
cd backend
npm test

# Frontend lint & production build
cd frontend
npm run lint && npm run build

# Mobile static checks & Jest suite (29 test suites)
cd mobile
npx tsc --noEmit && npm run lint && npm test
```

The backend test suite (`backend/tests/`, 23 test files) includes:
- `pagination.test.js`: Unit tests for backend query parsing, parameter sanitization, limit clamping, and pagination metadata generation.
- `schema.test.js`: MongoDB schema definition and constraint validation.
- `auth-foundation.test.js`: JWT lifecycle, password hashing, and token revocation.
- `structure.test.js`: Hospital floor and room hierarchy and multi-tenant isolation.
- `permission.test.js`: Capability authorization middleware and role enforcement.
- `core-platform.test.js`: Auth, user profile, password changes, and module catalog.
- `unified-employees.test.js` & `invitation-resend.test.js`: Complete workforce employee lifecycle, invitations (invite, resend, cancel), cross-tenant email uniqueness, and self-protection rules.
- `employee-lwd.test.js`: Last Working Day (LWD) inclusive boundary rules, post-LWD auth/JWT blocking, roster assignment blocking, leave suppression, and automatic absence suppression.
- `datetime-policy.test.js`: IANA timezone parsing, UTC conversion, shift timing cutoffs, and timezone policy checks.
- `access-management.test.js`: Access management, tenant isolation, and privilege protection.
- `leave-management.test.js`: Leave lifecycle, Who's On Leave rules, coworker privacy, hospital timezone validation, self-service cancellations, and workforce manager approvals (40 scenarios).
- `attendance.test.js`: Clock-in/out, workforce logs, and tenant isolation.
- `attendance-regularization.test.js`: Atomic regularization approval transactions and rollback guarantees.
- `attendance-leave-integration.test.js`: Leave pagination envelope, tenant isolation, date-range boundaries, and status filtering (`TC-ATT-LEAVE-001`–`008`).
- `attendance-normal-schedule.test.js`: Normal employment per-day work schedule timing persistence and automatic absence evaluation.
- `roster.test.js`, `roster-r2.test.js`, & `roster-dropdown-pagination.test.js`: Roster builder, draft updates, review comments, paginated employee dropdown search, double-booking prevention, delete draft roster, roster history immutability, approved leave conflict blocking, and contact details display.
- `roster-history.test.js`: Hospital-timezone roster history & personal roster history cutoff regression tests.
- `roster-multishift.test.js`: Phase 1 multi-shift tests (same nurse assigned to multiple non-overlapping shifts on one date, overlap rejection, duplicate prevention, independent shift deletion, and concurrent safety).
- `roster-bulk-multishift.test.js`: Phase 2 bulk multi-shift tests (date range and whole roster assignment, all-or-nothing conflict checking, overnight shift boundary detection, leave conflicts, and concurrent requests).
- `full-qa-audit.test.js`: Comprehensive permission matrix verification across all modules.

## 📄 License

Internal Vardaan SaaS Platform.