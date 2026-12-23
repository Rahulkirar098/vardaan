# Vardaan — System & Cross-Platform Architecture

High-level architectural design and parity standard across `backend/`, `frontend/`, and `mobile/`.

---

## 1. Platform Overview

```text
vardaan/
├── backend/              # Express 5 REST API (/api/v1/*) + Mongoose 9 + MongoDB Atlas
├── frontend/             # React 19 + Vite 8 + Material UI 9 web app
├── mobile/               # React Native 0.88.1 CLI + TypeScript iOS/Android app
├── README.md             # Main entry & quickstart
├── PROJECT_CONTEXT.md    # Business rules, modules, workflows & test coverage
├── ARCHITECTURE.md       # Cross-platform system & client parity architecture (this file)
├── BACKEND.md            # Backend API, schemas, routes & integration tests
├── WEB.md                # Web frontend conventions, components & scripts
└── MOBILE.md             # Mobile setup, navigation, Keychain security & Jest tests
```

---

## 2. Multi-Tenancy, Security & Authorization Pipeline

Every authenticated tenant request passes sequentially through:

```text
JWT Verification (auth.middleware.js + RevokedToken check)
  -> User & LWD Employment Check (403 EMPLOYMENT_ENDED post-LWD)
  -> Hospital Scope Isolation (hospitalId from authenticated user)
  -> Role Check (super_admin | admin | employee)
  -> Module Access Gate (core | hrms | hospital_structure)
  -> Granular Permission Gate (rolePermissions + explicit user permissions)
  -> Controller -> Service (transactional where needed) -> MongoDB
```

- **Hospital Timezone Policy:** Hospitals store an IANA `timezone` (e.g., `Asia/Kolkata`, `Asia/Dubai`) via `utils/timezone.utils.js` so LWD cutoffs, roster history boundaries, leave dates, and attendance logs operate in local hospital time.
- **LWD Inclusivity:** Employees remain active through `lastWorkingDay` inclusive in hospital local time and are blocked starting the next calendar day across login, API auth, leave, and roster assignments, while historical logs remain preserved.

---

## 3. Shared Web ↔ Mobile Client Architecture

`frontend/src/` and `mobile/src/` follow an aligned layered layout:

| Layer | `frontend/src/` (JS/JSX) | `mobile/src/` (TS/TSX) | Notes |
| --- | --- | --- | --- |
| **Common UI** | `components/common/` (32 folders) | `components/common/` (32 folders) | Identical 32 `App*` primitives exported via barrel `index` |
| **Feature UI** | `components/features/` (`attendance/`, `leave/`, `roster/`, `shared/`) | `components/features/` (`attendance/`, `leave/`, `roster/`, `shared/`) | Cross-screen cards (e.g., `TodayAttendanceCard`, `FeatureCardHeader`, `FeatureStatTile`) |
| **Layouts** | `layout/` (`AppLayout/`, `AuthLayout/`, `KPIGrid/`) | `layout/` (`AuthLayout/`) | Consistent shells and responsive gutters |
| **Navigation** | `navigation/` (`routes.js`, `menuConfig.js`, `navigationConfig.js`, `guards.jsx`, `drawer.jsx`, `stack.jsx`) | `navigation/` (`routes.ts`, `navigationConfig.ts`, `guards.tsx`, `drawer.tsx`, `stack.tsx`, `navigationRef.ts`) | Acyclic route/menu split + identical `canAccessRule` guards |
| **Screens / Pages** | `pages/{auth, main}/` | `screen/{auth, main}/` | Folder-per-feature (`index`, `styles`, optional `modal` & `components/`) across 11 `main/` modules + folder-per-page `auth/` |
| **State (`redux/`)** | `index.js`, `rootReducer.js`, `reducer/{auth, common}`, `types/` | `index.ts`, `rootReducer.ts`, `reducer/{auth, common}`, `types/` | Shared slice structure; mobile persists only `common` (`AsyncStorage`) and keeps tokens in Keychain |
| **API Services** | `services/api/{provider, 10 feature modules}` | `services/api/{provider, 10 feature modules}` | Identical Axios interceptors, error normalization, and `API_ENDPOINTS` |
| **Theme Tokens** | `theme/` (`colors`, `typography`, `spacing`, `radius`, `shadows`, `animations`, `icons`) | `theme/` (exact same token modules) | Unified Navy brand palette (`#20263D`) & semantic status tokens |
| **Utils** | `utils/` (`date`, `permissions`, `scale`, `useFocusRefetch`, `rosterPdfGenerator`, `superAdminNavigation`) | `utils/` (`date`, `permissions`, `scale`, `useFocusRefetch`, `rosterPdfGenerator`) | Focus-refetch lifecycle (`hasLoadedRef` + `refreshing` state) shared across all 10 feature modules |

---

## 4. Standardized Error, Pagination & Refresh Contracts

- **API Envelope:** All endpoints emit `{ success, message, data }` (plus `pagination` or `meta` on list endpoints). Both clients normalize errors via `normalizeApiError(error)` (`statusCode`, `code`, `isUnauthorized`, `isNetworkError`, `message`).
- **401 Handling:** Coalesced `onUnauthorized` interceptor clears tokens and resets Redux auth state once even under parallel requests.
- **Loading & Refresh Parity:** Every screen maintains an initial-load ref (`hasLoadedRef`) so focus refetches (`useFocusRefetch`) and manual header/pull refreshes refresh cleanly without flickering full-screen loaders.
