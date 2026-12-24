# Vardaan — Mobile Client (`mobile/`)

React Native CLI (`0.88.1`, React `19.3.0`, TypeScript `^6.0.3`, New Architecture + Hermes) client for Android and iOS, sharing design tokens, API contracts, Redux state structure, navigation organization, and 32 `App*` UI primitives with `frontend/`.

---

## 🛠️ Setup & Running Locally

```bash
cd mobile
npm install

# Start Metro
npm start

# Run on Android / iOS
npm run android
npm run ios
```

For iOS native dependencies (first clone or after native dep updates):
```bash
cd mobile
bundle install && bundle exec pod install
```

### Verification Commands (`mobile/`)
```bash
npx tsc --noEmit               # TypeScript strict check (0 errors)
npm run lint                   # ESLint (@react-native, 0 warnings)
npm test -- --runInBand        # 29 Jest suites / 143 tests
cd android && ./gradlew assembleDebug
```

---

## 📁 Directory Structure (`mobile/src/`)

```text
mobile/src/
├── components/
│   ├── common/               # 32 modular App* UI primitives ({ index.tsx, styles.ts, types.ts }) + index.ts
│   └── features/             # attendance/, leave/, roster/, shared/ + index.ts
├── layout/                   # AuthLayout/ + index.ts
├── navigation/               # NavigationContainer, stack, drawer, navigationConfig, routes, guards, navigationRef
├── redux/                    # Store, redux-persist (common only), rootReducer, typed hooks, slices, types
├── screen/                   # Feature screens grouped by flow (auth, main)
│   ├── auth/                 # aboutUs/, forgotPassword/, login/, privacyPolicy/, splash/, termsPolicy/, index.ts
│   └── main/
│       ├── accessManagement/ # Permissions/modules cards + search, module, status filters & pagination
│       ├── attendance/       # Check-in/out notes & confirm, My Attendance, Hospital KPIs, server-paginated Workforce & Regularization filters, overnight reg
│       ├── employees/        # KPIs, employee search/status/positionId filter, invitations search & actions
│       ├── hospital/         # Hospital details (admin edit + read-only staff view)
│       ├── leave/            # My Leave & Workforce Action (isolated filters, Cancelled tab), UTC-safe Calendar w/ click-to-inspect & quick modal actions, Formik reset/validation, approvals
│       ├── overview/         # Role-aware Admin (Today's Pulse, actionable queues, Monthly Analytics), SuperAdmin & Employee dashboards
│       ├── positions/        # KPIs, search/status/roster-model filters, ScheduleEditor, pagination
│       ├── profile/          # Profile, password change, native About Us / Privacy Policy / Terms navigation, Account Deletion link
│       ├── roster/           # Matrix (Find Staff, Today jump, leave warnings, clone), drafts/history filters, My Roster schedule list, templates, schedule export
│       ├── structure/        # Floors & rooms hierarchy + search/status filters & confirmation dialog
│       └── superAdmin/       # Platform hospitals directory (search & status filter) & details
├── services/
│   ├── api/                  # provider/ + 10 typed feature modules (accessManagement, attendance, auth, employee, hospital, leave, position, roster, structure, superAdmin)
│   └── storage/              # Keychain-backed token storage (authTokenStorage.ts)
├── theme/                    # colors, typography, spacing, radius, shadows, animations, icons, index
└── utils/                    # date.ts, permissions.ts, rosterPdfGenerator.ts, scale.ts, useFocusRefetch.ts
```

---

## 📏 Engineering & UI Conventions

- **Folder Conventions:**
  - `components/common/App*/`: `{ index.tsx, styles.ts, types.ts }` exported via `components/common/index.ts`.
  - `screen/<group>/<name>/`: `index.tsx`, `styles.ts`, optional `modal.tsx` and `components/` (no separate screen `types.ts` files).
- **Theme Tokens & Styling:** Always use `colors`, `spacing`, `radius`, `shadows`, `sizing`, and `typography` from `src/theme`; keep `StyleSheet.create(...)` in `styles.ts` (avoid inline style objects per ESLint `react-native/no-inline-styles`).
- **Forms & Validation:** Use Formik + Yup with `.trim()`, reveal errors only on `touched || submitCount > 0`, guard `isSubmitting`, and reset `setSubmitting(false)` in `finally`.
- **Safe Drawer Navigation:** Screens tested standalone outside `<NavigationContainer>` read `React.useContext(NavigationContext)` safely instead of calling `useNavigation()` directly.

---

## 🧭 Navigation, Redux Security & API Layer

- **Navigation (`src/navigation/`):**
  - `routes.ts`: Central route keys (`routes.authentication.*`, `routes.main.*`).
  - `stack.tsx`: Registers Startup (`Splash`), Unauthenticated (`Login`, `ForgotPassword`), or `MainDrawer` cleanly via `resetNavigation`.
  - `drawer.tsx`: Role/module/permission-filtered sections via `getDrawerSectionsForRole` (`MAIN`, `HOSPITAL`, `WORKFORCE`, `ACCESS`, `ACCOUNT`).
- **Redux & Keychain Security (`src/redux/`, `src/services/storage/`):**
  - `persistConfig.whitelist` contains strictly `['common']` — **never persist `auth` or tokens in `AsyncStorage`**.
  - Auth tokens are stored in native Keychain/Keystore via `react-native-keychain` ([authTokenStorage.ts](file:///Users/rahulkirar/Documents/project/krince/vardaan/mobile/src/services/storage/authTokenStorage.ts)).
- **API Provider (`src/services/api/provider/`):**
  - Shared Axios `apiClient` (`apiConfig.ts`: `__DEV__` uses `http://10.0.2.2:3000/api/v1` on Android / `http://localhost:3000/api/v1` on iOS; `15s` timeout).
  - Centralized `API_ENDPOINTS` (`endpoints.ts`), coalesced `401` logout interceptor (`apiInterceptor.ts`), and `NormalizedApiError` (`apiError.ts`).
