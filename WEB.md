# Vardaan — Web Frontend (`frontend/`)

React 19 + Vite 8 + Material UI 9 web client for the Vardaan Hospital Workforce Management platform, aligned across theme tokens, Redux state, API services, navigation layout, and modular `App*` components with `mobile/`.

---

## 🛠️ Stack & Scripts

- **Framework & Build:** React 19, Vite 8.x
- **UI & Styling:** Material UI 9.x (`@mui/material`, `@mui/icons-material`), Emotion, self-hosted Inter (`@fontsource/inter`)
- **Routing, State & HTTP:** React Router DOM v7, Redux Toolkit, Axios (`services/api/provider/`)
- **PDF Export:** `jspdf` + `jspdf-autotable` (`utils/rosterPdfGenerator.js`)
- **Linter:** `oxlint` (`0` warnings / `0` errors across `240` files, `0` import cycles)

```bash
cd frontend
npm install
npm run dev      # Start Vite dev server
npm run lint     # Run oxlint across src/
npm run build    # Production bundle to dist/
npm run preview  # Preview production bundle
```

---

## 🌐 Environment (`frontend/.env`)

```env
VITE_API_URL=http://localhost:3000/api
```

Defaults to `http://localhost:3000/api` if omitted. Do **not** include `/v1` — `endpoints.js` appends `/api/v1/*` paths cleanly.

---

## 🎨 Unified Design System & 32 Shared Primitives

- **Theme (`src/theme/`):** `colors.js`, `typography.js`, `spacing.js`, `radius.js`, `shadows.js`, `animations.js`, `icons.js`, `tokens.js`, `themeProvider.js`, `SnackbarProvider.jsx`, `useSnackbar.js`.
- **Brand Colors:** Navy Primary (`#20263D`), Soft Ice (`#E8EAF0`), Primary Bright (`#343B56`), Primary Dark (`#171C30`), Canvas (`#F4F5F9`), Surface (`#FFFFFF`), Border (`#C7CCDA`), Success (`#16845B`), Warning (`#D99027`), Error (`#D64545`), Info (`#426B9B`).
- **Common Primitives (`src/components/common/`):** `32` modular folders (`{ index.jsx, styles.js }`) matching `mobile/` 1:1:
  - **Foundation:** `AppText`, `AppButton`, `AppIcon`, `AppIconButton`, `AppContainer`, `AppCard` (`GlassCard`, `SectionCard`), `AppHeader` (`PageHeader`), `AppDivider`
  - **Inputs & Pickers:** `AppInput`, `AppSearchInput`, `AppSelect`, `AppDatePicker`, `AppTimePicker`, `AppCheckbox`, `AppRadio` (`AppRadioGroup`), `AppSwitch`
  - **Data Display:** `AppAvatar` (`InitialsAvatar`), `AppBadge` (`StatusBadge`), `AppCalendar` (`UnifiedCalendar`), `AppDataTable` (`DataTable`, uniform left alignment + client/server pagination), `AppListItem` (`InfoRow`), `AppPagination`, `AppStatCard` (`KPICard`, `KPICardWithAction`), `AppTabs` (`AppTab`)
  - **Feedback & Overlays:** `AppAlert`, `AppLoader` (`Loading`, `MainContentLoader`), `AppSkeleton`, `AppEmptyState` (`EmptyState`), `AppErrorState` (`ErrorState`), `AppModal` (`Modal`, `StyledDialog`, `StyledPanel`), `AppConfirmDialog` (`ConfirmDialog`), `AppToast` (`AppSnackbar`)

---

## 📁 Directory Structure (`frontend/src/`)

```text
frontend/src/
├── App.jsx                    # ThemeProvider, Redux, SnackbarProvider, RootNavigator
├── main.jsx                   # ReactDOM entry
├── components/
│   ├── common/                # 32 modular App* folders + index.js
│   ├── features/              # attendance/, leave/, roster/, shared/ + index.js
│   └── index.js
├── layout/                    # AppLayout/ (Navbar + Sidebar), AuthLayout/, KPIGrid/, index.js
├── navigation/
│   ├── routes.js              # Canonical route constants
│   ├── menuConfig.js          # Acyclic sidebar/navbar menu & header metadata
│   ├── navigationConfig.js    # Route-to-page component bindings & guards
│   ├── guards.jsx             # Auth, role, module & permission guards + DashboardRoute
│   ├── drawer.jsx             # Authenticated shell wrapper
│   ├── stack.jsx              # Route registration
│   └── index.jsx
├── pages/                     # Aligned with mobile/src/screen/ (auth/ & main/)
│   ├── auth/                  # aboutUs/, acceptInvitation/, deleteAccount/, forgotPassword/, landing/, login/, notFound/, privacyPolicy/, register/, resetPassword/, termsPolicy/, index.js
│   └── main/
│       ├── accessManagement/  # Permissions/modules table + search, module & status filters
│       ├── attendance/        # Check-in/out notes & checkout confirm, My Attendance (selected-day card + overnight reg), Hospital KPIs, paginated Workforce & Regularization filters
│       ├── employees/         # Employees (search/status/positionId) & invitations search/status filter
│       ├── hospital/          # Hospital overview & edit
│       ├── leave/             # My Leave & Workforce Action (isolated filters, Cancelled tab), UTC-safe Calendar w/ click-to-inspect & quick modal actions, KPIs
│       ├── overview/          # Role-aware Admin (Today's Pulse, actionable queues, Monthly Analytics) & Employee (Shift/Next Duty, Monthly Attendance, requests) views
│       ├── positions/         # Position master + search/status/roster-model filters & ScheduleEditor
│       ├── profile/           # User profile, password modal & snackbar feedback
│       ├── roster/            # Matrix (Find Staff, Jump to Today, leave warnings, clone), drafts/history search+period filters, templates, PDF export
│       ├── structure/         # Floors & rooms hierarchy + search & status filters
│       └── superAdmin/        # SuperAdminDashboard, SuperAdminHospitals (search & status filter), SuperAdminHospitalDetails
├── redux/                     # Store, hooks, rootReducer, auth & common slices, types
├── services/
│   ├── api/                   # provider/ + 10 feature modules (accessManagement, attendance, auth, employee, hospital, leave, position, roster, structure, superAdmin)
│   └── storage/               # authTokenStorage.js, index.js
├── theme/
└── utils/                     # date.js, permissions.js, rosterPdfGenerator.js, scale.js, superAdminNavigation.js, useFocusRefetch.js
```

---

## 🔒 Route Protection & Public Compliance

- **Guards (`src/navigation/guards.jsx`):** Enforces token expiry checks, allowed roles (`admin`, `employee`, `super_admin`), required modules (`hrms`, `hospital_structure`), and granular capabilities (`attendance.view`, `roster.manage`, etc.).
- **Public & Compliance Routes:** `/`, `/about`, `/login`, `/register`, `/forgot-password`, `/reset-password/:token`, `/invite/:token`, `/privacy`, `/terms`, `/delete-account`.
