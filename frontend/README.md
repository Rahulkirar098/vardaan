# Vardaan — Frontend

The React 19 + Vite + Material UI web application for the Vardaan Hospital SaaS Platform. Engineered to share unified Navy design tokens, Redux state structure, API provider/service conventions, and modular `App*` UI components with `mobile/`.

See the [root README](../README.md) for full project architecture, backend setup, and comprehensive operational guidelines, and [`../PROJECT_CONTEXT.md`](../PROJECT_CONTEXT.md) for canonical API contracts.

---

## 🛠️ Stack

- **Framework:** React 19 (`react`, `react-dom`)
- **Build Tool:** Vite 8.x
- **UI & Component System:** Material UI 9.x (`@mui/material`, `@mui/icons-material`), Emotion (`@emotion/react`, `@emotion/styled`)
- **State Management:** Redux Toolkit (`@reduxjs/toolkit`), React Redux (`react-redux`)
- **Routing:** React Router DOM (v7)
- **HTTP Client:** Axios (shared provider layer with token injection interceptor & automated 401 handling)
- **Document Export:** jsPDF (`jspdf`, `jspdf-autotable`) for single-page client-side roster PDF summaries
- **Typography:** Self-hosted Inter (`@fontsource/inter`)
- **Linter:** `oxlint`

---

## 🚀 Scripts

```bash
npm run dev      # Start Vite development server (HMR enabled)
npm run build    # Production build to dist/
npm run lint     # Fast linter using oxlint
npm run preview  # Local preview of the production build
```

---

## 🎨 Unified Design System & Tokens

The frontend shares the exact Navy brand palette and semantic token structure with `mobile/src/theme/`:
- **Tokens (`src/theme/`):** Modularized into `colors.js`, `typography.js`, `spacing.js`, `radius.js`, `shadows.js`, `animations.js`, `icons.js`, `tokens.js`, `themeProvider.js`, and `SnackbarProvider.jsx`.

### Brand Color Palette
- **Primary Navy (`#20263D`):** Primary branding, key action buttons, and prominent headings (`primaryBright: '#343B56'`, `primaryDark: '#171C30'`).
- **Soft Ice (`#E8EAF0`):** Active sidebar highlights, selected state backgrounds, and subtle surfaces (`surfaceGreen: '#F8F9FC'`).
- **Neutral Canvas (`#F4F5F9` / `#FFFFFF`):** App background canvas (`#F4F5F9`), elevated card surfaces (`#FFFFFF`), borders (`#C7CCDA`), primary text (`#151925`), secondary text (`#555D70`), disabled (`#A0A5B2`).
- **Status Palettes:**
  - **Success:** `#16845B` (Light: `#E8F5E9`, Border: `#B7E1D1`)
  - **Warning:** `#D99027` (Light: `#FFF3E0`, Border: `#F5D29E`)
  - **Error / Danger:** `#D64545` (Light: `#FFEBEE`, Border: `#F3BABA`)
  - **Info:** `#426B9B` (Light: `#E3F2FD`, Border: `#BED6F4`)

### Common UI Primitives (`src/components/common/`)
Every folder in `src/components/common/` follows `{ index.jsx, styles.js }` (exported cleanly via `src/components/common/index.js`):
- **Foundation & Typography:** `AppText`, `AppButton`, `AppIcon`, `AppIconButton`, `AppContainer`, `AppCard` (`GlassCard`, `SectionCard`), `AppHeader` (`PageHeader`), `AppDivider`
- **Inputs & Pickers:** `AppInput`, `AppSearchInput`, `AppSelect`, `AppDatePicker`, `AppTimePicker`, `AppCheckbox`, `AppRadio` (`AppRadioGroup`), `AppSwitch`
- **Data Display:** `AppAvatar` (`InitialsAvatar`), `AppBadge` (`StatusBadge`), `AppCalendar` (`UnifiedCalendar`), `AppDataTable` (`DataTable`, uniform left-aligned `S.No.`, data columns, and `Actions`), `AppListItem` (`InfoRow`), `AppPagination`, `AppStatCard` (`KPICard`, `KPICardWithAction`), `AppTabs` (`AppTab`)
- **Feedback & Overlays:** `AppAlert`, `AppLoader` (`Loading`, `MainContentLoader`), `AppSkeleton`, `AppEmptyState` (`EmptyState`), `AppErrorState` (`ErrorState`), `AppModal` (`Modal`, `StyledDialog`, `StyledPanel`), `AppConfirmDialog` (`ConfirmDialog`), `AppToast` (`AppSnackbar`, powered by `SnackbarProvider` / `useSnackbar`)

Pages, layouts, and feature modules compose exclusively from `components/common/` without raw HTML form tags or un-wrapped MUI controls. All 10 feature pages also share Mobile's loading & refresh lifecycle (`useFocusRefetch` tab/window focus refetching, `hasLoadedRef` non-flickering reload, and `PageHeader` `Refresh` button with `refreshing` state).

---

## 📁 Project Structure

```
frontend/src/
├── App.jsx                    # Provider tree (ThemeProvider, Redux, SnackbarProvider, AppNavigation)
├── main.jsx                   # Vite ReactDOM root mount
├── components/
│   ├── common/                # 32 modular App* UI folders ({ index.jsx, styles.js }) matching mobile + index.js
│   └── features/              # Cross-screen domain components (attendance/, leave/, roster/, shared/) + index.js
├── layout/
│   ├── AppLayout/             # Responsive shell with Navbar & collapsible Sidebar
│   ├── AuthLayout/            # Centered auth & onboarding wrapper
│   ├── KPIGrid/               # Responsive KPI card grid wrapper
│   └── index.js
├── navigation/
│   ├── routes.js              # Canonical route key registry
│   ├── menuConfig.js          # Pure sidebar/navbar menu & route metadata (acyclic)
│   ├── navigationConfig.js    # Route-to-page bindings & role-gated route arrays
│   ├── guards.jsx             # Auth & role/module/permission guards
│   ├── drawer.jsx             # Main authenticated layout + drawer navigation
│   ├── stack.jsx              # Public auth/legal & protected route registration
│   └── index.jsx              # BrowserRouter entry wrapper
├── pages/                     # Aligned with mobile/src/screen/ (auth/ & main/)
│   ├── auth/                  # Folder-per-screen + barrel index.js (acceptInvitation/, deleteAccount/, forgotPassword/, landing/, login/, notFound/, privacyPolicy/, register/, resetPassword/)
│   └── main/                  # Authenticated application screens:
│       ├── accessManagement/  # index.jsx, styles.js, modal.jsx, components/
│       ├── attendance/        # index.jsx, styles.js, modal.jsx, components/
│       ├── employees/         # index.jsx, styles.js, modal.jsx, components/
│       ├── hospital/          # index.jsx, styles.js, modal.jsx
│       ├── leave/             # index.jsx, styles.js, modal.jsx, components/
│       ├── overview/          # index.jsx, styles.js, components/
│       ├── positions/         # index.jsx, styles.js, modal.jsx, components/
│       ├── profile/           # index.jsx, styles.js, modal.jsx
│       ├── roster/            # index.jsx, styles.js, modal.jsx, components/
│       ├── structure/         # index.jsx, styles.js, modal.jsx, components/
│       └── superAdmin/        # SuperAdminDashboard, SuperAdminHospitalDetails, SuperAdminHospitals, styles.js
├── redux/
│   ├── index.js               # Store + useAppDispatch / useAppSelector hooks
│   ├── rootReducer.js
│   ├── reducer/               # auth/, common/, index.js
│   └── types/
├── services/
│   ├── api/
│   │   ├── provider/          # apiConfig.js, apiError.js, apiInterceptor.js, axios.js, endpoints.js
│   │   ├── accessManagement/
│   │   ├── attendance/
│   │   ├── auth/
│   │   ├── employee/
│   │   ├── hospital/
│   │   ├── leave/
│   │   ├── position/
│   │   ├── roster/
│   │   ├── structure/
│   │   ├── superAdmin/
│   │   └── index.js           # Unified named exports matching mobile services
│   └── storage/               # authTokenStorage.js, index.js
├── theme/                     # Unified Navy tokens, MUI themeProvider, SnackbarProvider, useSnackbar
└── utils/                     # date.js, permissions.js, rosterPdfGenerator.js, scale.js, superAdminNavigation.js, useFocusRefetch.js
```

---

## 🔒 Security & Route Protection

Private routes in `src/navigation/` (`guards.jsx`, `stack.jsx`, `drawer.jsx`) enforce:
- **Token Validation & Expiry:** Checks persisted token presence & expiration; auto-clears expired sessions and redirects to `/login`.
- **Role Verification:** Restricts routes to allowed roles (`admin`, `employee`, `super_admin`).
- **Granular Capability Guards:** Enforces required module access (`hrms`, `hospital_structure`) and explicit capabilities (e.g. `attendance.view`, `roster.manage`, `leave.view_workforce`).
- **Public Compliance Routes:** Unauthenticated access to `/`, `/login`, `/register`, `/forgot-password`, `/reset-password`, `/invite/:token`, `/privacy-policy`, and `/delete-account`.

---

## 🌐 Environment Configuration

Create a `.env` file in the `frontend` directory:

```env
VITE_API_URL=http://localhost:3000/api
```

Defaults to `http://localhost:3000/api` if unspecified. The value is the API base through `/api`; `services/api/provider/apiConfig.js` and `endpoints.js` resolve canonical `/api/v1/...` routes (for example `/api/v1/auth/login` and `/api/v1/hrms/*`). Do not include `/v1` in `VITE_API_URL`.
