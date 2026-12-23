# Vardaan Mobile — Architecture & Development Guide

Reference guide for developers and coding agents working in `mobile/`. All conventions, folder boundaries, and patterns documented here reflect the current codebase in this directory.

---

## 1. Tech Stack & Runtime Configuration

- **Framework:** React Native CLI `0.88.1` (`@react-native-community/cli` `20.2.0`)
- **Language & React:** TypeScript `^6.0.3` (`@react-native/typescript-config`), React `19.3.0`
- **Native Architecture:** New Architecture enabled (`newArchEnabled=true`), Hermes enabled (`hermesEnabled=true`)
- **Navigation:** `@react-navigation/native` (`^7.5.3`), `@react-navigation/native-stack` (`^7.21.1`), `@react-navigation/drawer` (`^7.14.6`), `@react-navigation/elements` (`^2.9.46`), `react-native-gesture-handler` (`^3.5.1`), `react-native-reanimated` (`^4.8.1`), `react-native-worklets` (`^0.14.1` with `react-native-worklets/plugin` in `babel.config.js`), `react-native-screens` (`^4.30.1`), `react-native-safe-area-context` (`^5.5.2`)
- **State Management:** `@reduxjs/toolkit` (`^2.16.0`), `react-redux` (`^9.3.1`), `redux-persist` (`^6.0.0`), `@react-native-async-storage/async-storage` (`^3.1.1`)
- **Secure Storage:** `react-native-keychain` (`^11.0.0`) — installed and natively linked for Android & iOS
- **Forms & Validation:** `formik` (`^2.4.9`), `yup` (`^1.7.1`)
- **Networking:** `axios` (`^1.21.1`)
- **Icons & Vector Graphics:** `lucide-react-native`, `react-native-svg`
- **Native Platform Baseline:**
  - **Android (`android/build.gradle`, `AndroidManifest.xml`):** `minSdkVersion = 24`, `compileSdkVersion = 37`, `targetSdkVersion = 36`, `kotlinVersion = "2.2.0"`, `android:allowBackup="false"` (must be preserved)
  - **iOS (`ios/Podfile`):** `platform :ios, min_ios_version_supported` (`RNKeychain` requires iOS `>= 15.1`), `use_native_modules!` autolinking

---

## 2. Entry Point & Provider Tree

1. [index.js](file:///Users/rahulkirar/Documents/project/krince/vardaan/mobile/index.js) registers the root component (`App`) with `AppRegistry`.
2. [App.tsx](file:///Users/rahulkirar/Documents/project/krince/vardaan/mobile/App.tsx) registers API auth handlers (`configureApiAuthHandlers`) in `useLayoutEffect` and wraps the application in this exact provider hierarchy:

```tsx
<GestureHandlerRootView style={styles.root}>
  <Provider store={store}>
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" />
      <PersistGate loading={null} persistor={persistor}>
        <AppToastProvider>
          <RootNavigator />
        </AppToastProvider>
      </PersistGate>
    </SafeAreaProvider>
  </Provider>
</GestureHandlerRootView>
```

Keep global providers inside `App.tsx` so screens stay focused on UI and feature logic.

---

## 3. Folder Structure

```text
mobile/
├── App.tsx                       # Root providers + RootNavigator
├── index.js                      # AppRegistry entry point
├── package.json                  # Dependencies & npm scripts
├── babel.config.js               # Metro preset + react-native-worklets/plugin
├── tsconfig.json                 # Extends @react-native/typescript-config
├── jest.config.js                # Jest preset & module mappings
├── .eslintrc.js                  # ESLint (@react-native)
├── .prettierrc.js                # Prettier rules
├── android/                      # Android native project
├── ios/                          # iOS native project + Podfile
├── __tests__/                    # Jest unit & component tests (*.test.ts / *.test.tsx)
└── src/
    ├── components/
    │   ├── common/               # 32 reusable App* UI primitives (incl. AppConfirmDialog, AppDataTable, AppLoader) + barrel index.ts
    │   └── features/             # Shared cross-screen domain cards (attendance/, roster/, leave/, shared/)
    ├── layout/                   # Shared screen layouts (e.g. AuthLayout) + barrel index.ts
    ├── navigation/               # NavigationContainer, stack, drawer, config, routes, guards, navigationRef
    ├── redux/                    # Store, redux-persist, rootReducer, typed hooks, slices, types
    ├── screen/                   # Feature screens grouped by flow (auth, main)
    │   ├── auth/
    │   │   ├── splash/
    │   │   ├── login/
    │   │   └── forgotPassword/
    │   └── main/
    │       ├── accessManagement/     # index.tsx, styles.ts, modal.tsx, components/ (Workforce KPIs, search, module/permission grants)
    │       ├── attendance/           # index.tsx, styles.ts, modal.tsx, components/ (role/permission-gated tabs)
    │       ├── employees/            # index.tsx, styles.ts, modal.tsx, components/ (KPIs, Employees list/search/filter, Invitations tab)
    │       ├── hospital/             # index.tsx, styles.ts, modal.tsx (admin overview + edit/create, read-only view for employees)
    │       ├── leave/                # index.tsx, styles.ts, modal.tsx, components/ (KPIs, My/Workforce Requests, month-filtered Who's On Leave Calendar)
    │       ├── overview/             # index.tsx, styles.ts, components/ (Role-aware Admin/SuperAdmin/Employee views, KPIs, Operational Graphs)
    │       ├── positions/            # index.tsx, styles.ts, modal.tsx, components/ (Position Master KPIs, ScheduleEditor, Roster Eligible toggle, Create/Edit/Status Modals)
    │       ├── profile/              # index.tsx, styles.ts, modal.tsx
    │       ├── roster/               # index.tsx, styles.ts, modal.tsx, components/ (Roster Matrix, Drafts, History, Layout & Matrix Templates, My Roster Calendar, Schedule Export)
    │       ├── structure/            # index.tsx, styles.ts, modal.tsx, components/ (Hospital Structure Floors & Room Spaces hierarchy + CRUD)
    │       └── superAdmin/           # index.tsx, styles.ts (Platform hospitals directory & hospital details)
    ├── services/
    │   ├── api/                  # Shared Axios provider + feature API service modules
    │   │   ├── provider/         # axios instance, apiConfig, endpoints, interceptors, errors, base types
    │   │   ├── accessManagement/ # Access Management workforce accounts & permission/module updates
    │   │   ├── auth/             # Auth API service & backend contract types
    │   │   ├── hospital/         # Hospital profile, overview KPIs, create & update service & types
    │   │   ├── position/         # Positions list, create, update & status service & types
    │   │   ├── structure/        # Hospital structure floors & rooms CRUD service & types
    │   │   ├── employee/         # HRMS employee & invitation service & types
    │   │   ├── attendance/       # HRMS attendance (month/year/search filtering) & regularization service & types
    │   │   ├── roster/           # HRMS rosters, history, assignments, layout/matrix templates & my-roster service & types
    │   │   ├── leave/            # HRMS leave service & types (`{ leaves, pagination }` envelopes: apply, my, calendar, workforce list/stats, approve/reject/cancel)
    │   │   └── superAdmin/       # Super Admin hospitals directory & details service & types
    │   └── storage/              # Keychain-backed auth token storage (authTokenStorage.ts)
    ├── theme/                    # Design tokens (colors, typography, spacing, radius, shadows, animations, icons)
    └── utils/                    # Responsive scaling (scale.ts), date helpers (date.ts), roster export (rosterPdfGenerator.ts), access/permissions (permissions.ts), useFocusRefetch.ts, barrel index.ts
```

---

## 4. File & Coding Conventions

### 4.1 Folder-Level File Patterns

| Layer | Files per Folder | Notes |
| --- | --- | --- |
| **Common Components** (`src/components/common/App*/`) | `index.tsx`, `styles.ts`, `types.ts` | Always export component & public types from `src/components/common/index.ts`. |
| **Layouts** (`src/layout/<LayoutName>/`) | `index.tsx`, `styles.ts`, `types.ts` | Export from `src/layout/index.ts`. |
| **Screens** (`src/screen/<group>/<name>/`) | `index.tsx`, `styles.ts`, optional `modal.tsx` & `components/` | **Do NOT create a `types.ts` file inside screen folders.** Split complex multi-section screens into co-located sub-components inside `components/` (with `index.ts`). If a screen uses modals, keep **all** modal components and logic inside a single `modal.tsx` file. |
| **API Feature Modules** (`src/services/api/<feature>/`) | `<feature>.service.ts`, `<feature>.types.ts`, `index.ts` | Re-export from `src/services/api/index.ts`. |
| **Redux Feature Slices** (`src/redux/reducer/<feature>/`) | `<feature>Slice.ts`, `index.ts` | Re-export reducer in `src/redux/reducer/index.ts` and register in `rootReducer.ts`. |

### 4.2 Type Placement Rules
- Keep screen-specific interfaces/types (such as `*FormValues`) directly inside the screen's `index.tsx` or `modal.tsx`.
- Only place types in dedicated type modules (`src/redux/types/index.ts`, `src/services/api/provider/api.types.ts`, `src/services/api/<feature>/<feature>.types.ts`, `src/components/common/<Name>/types.ts`, `src/layout/<Name>/types.ts`) when they are shared across modules or part of a reusable component/service contract.

### 4.3 Export & Import Conventions
- Screens use default exports (`export default LoginScreen;`), consumed by `src/navigation/stack.tsx`.
- Reusable components, layouts, theme tokens, utilities, Redux hooks, and API services export named symbols through their barrel `index.ts` files (`import { AppButton, AppInput } from '../../../components/common';`, `import { colors, spacing } from '../../../theme';`).
- Prettier formatting (`.prettierrc.js`):
  - `singleQuote: true`
  - `trailingComma: 'all'`
  - `arrowParens: 'avoid'`
- ESLint extends `@react-native`; TypeScript extends `@react-native/typescript-config`.

### 4.4 Code Quality & Modularity Guidelines
- Reuse existing `src/components/common`, `src/layout`, and `src/theme` primitives before building new UI.
- Keep `StyleSheet.create(...)` definitions inside `styles.ts` rather than inline style objects in JSX (except dynamic/conditional compositions).
- Do not hardcode raw hex colors or ad-hoc spacing values inside screens or components when a theme token applies.
- Keep API calls, Redux actions, and navigation strictly separated by layer (API services must not mutate Redux state or navigate directly).

---

## 5. Theme System & Responsive Scaling

### 5.1 Responsive Scaling (`src/utils/scale.ts`)
All responsive helpers calculate against a **`414 x 736` dp** portrait reference baseline (`shortSide = Math.min(width, height)` vs `414`, `longSide = Math.max(width, height)` vs `736`) and round via `PixelRatio.roundToNearestPixel`:
- `horizontalScale(size)` / `scale(size)` / `responsiveScale(size)` — scales linearly by short side vs `414` (orientation-safe).
- `verticalScale(size)` — scales linearly by long side vs `736` (orientation-safe).
- `moderateScale(size, factor = 0.5)` — dampened scaling against short side to prevent oversized UI on tablets.
- `clamp(value, min, max)` — bounds scaled dimensions within accessible min/max limits.
- `width`, `height`, `platform` — module-load window dimensions and `Platform.OS`. Use React Native's `useWindowDimensions()` inside components when live rotation/resize reactivity is needed (for example, drawer width in `src/navigation/drawer.tsx`).

### 5.2 Theme Tokens (`src/theme/`)
Exported from `src/theme/index.ts`:
- **`colors.ts`:**
  - Primary navy brand palette: `primary: '#20263D'`, `primaryLight: '#E8EAF0'`, `primaryBright: '#343B56'`, `primaryDark: '#171C30'`
  - Surfaces & backgrounds: `background: '#F4F5F9'`, `surface: '#FFFFFF'`, `gradientTop: '#F8F9FC'`, `gradientBottom: '#E9EBF2'`
  - Text & borders: `textPrimary: '#151925'`, `textSecondary: '#555D70'`, `textDisabled: '#A0A5B2'`, `border: '#C7CCDA'`
  - Status tokens: `success: '#16845B'`, `successLight: '#E8F5E9'`, `warning: '#D99027'`, `warningLight: '#FFF3E0'`, `error: '#D64545'`, `errorLight: '#FFEBEE'`, `info: '#426B9B'`, `infoLight: '#E3F2FD'`
- **`typography.ts`:** Uses `fontFamily.primary: 'Inter'` with clamped `scaleFont` (`moderateScale(size, 0.25)`). Variants: `display`, `h1`, `h2`, `h3`, `body`, `bodySmall`, `caption`.
- **`spacing.ts`:**
  - `spacing`: fixed `xs: 4`, `sm: 8`, plus clamped scaled `md`, `lg`, `xl`, `'2xl'`, `'3xl'`.
  - `screenPadding.horizontal`
  - `sizing`: bounded touch-target heights (`buttonSm`, `buttonMd`, `buttonLg`, `inputHeight`) and avatar sizes (`avatarSm`, `avatarMd`, `avatarLg`).
- **`radius.ts`:** `none` (`0`), clamped scaled `xs`–`xl`, `full` (`9999`).
- **`shadows.ts`:** `none`, `sm`, `md`, `lg` (cross-platform iOS `shadow*` + Android `elevation`).
- **`animations.ts`:** `animationDuration`, `animationDelay`, `animationEasing`, and `animations` presets (`buttonPress`, `transition`, `modalEnter`, `modalExit`, `brandLetter`, `taglineReveal`).
- **`icons.ts`:** `iconSize` (`xs`, `sm`, `md`, `lg`, `xl`, `'2xl'`) and `iconDefaults` (`size: iconSize.lg`, `strokeWidth: 2`).

---

## 6. Reusable UI Components & Layouts

### 6.1 Common Component Library (`src/components/common/`)
Always compose screens using these 29 modular primitives (`App*/{index.tsx,styles.ts,types.ts}` exported via `src/components/common/index.ts`):
- **Foundation & Layout:** `AppText`, `AppIcon`, `AppButton`, `AppIconButton`, `AppContainer`, `AppCard`, `AppHeader`, `AppDivider`
- **Form Inputs & Pickers:** `AppInput`, `AppSearchInput`, `AppSelect`, `AppDatePicker`, `AppTimePicker`, `AppCheckbox`, `AppRadio` (`AppRadioGroup`), `AppSwitch`
- **Data Display:** `AppAvatar`, `AppBadge`, `AppCalendar`, `AppListItem`, `AppStatCard`, `AppTabs`, `AppPagination`
- **Feedback & Overlays:** `AppAlert`, `AppLoader`, `AppSkeleton`, `AppEmptyState`, `AppErrorState`, `AppToast` (`AppToastProvider`, `useToast`), `AppModal`

Unused boilerplate wrappers were removed and `AppCalendar` (standardized with `frontend/src/components/common/AppCalendar`) is exported cleanly through `src/components/common/index.ts`.

### 6.2 Layouts (`src/layout/`)
- **`AuthLayout`:** Provides the white/background SVG wave backdrop, `StatusBar`, `KeyboardAvoidingView`, scrollable `AppContainer`, centered width-clamped `AppCard`, optional `showBackButton`/`onBackPress`, `title`, `subtitle`, and optional `footer`.
- Do not duplicate auth layout wrappers inside individual auth screens (`LoginScreen`, `ForgotPasswordScreen`, etc.) — reuse `AuthLayout`.

---

## 7. Screen & Form Implementation Pattern

Follow the pattern established in `src/screen/auth/login/index.tsx` and `src/screen/auth/forgotPassword/index.tsx`:

1. **Form Types in `index.tsx`:** Define screen-specific interfaces (such as `*FormValues`) locally in `index.tsx`.
2. **Formik + Yup Validation:**
   - Trim string inputs in the Yup schema (`.trim()`) and normalize submitted values before invoking callbacks.
   - Reveal field errors only after interaction or submission:
     ```tsx
     const emailError =
       touched.email || submitCount > 0 ? errors.email : undefined;
     ```
3. **Duplicate-Submit Protection & Loading State:**
   - Pass `disabled={isSubmitting}` to `AppInput` and `AppButton`.
   - Pass `loading={isSubmitting}` to `AppButton` and guard `onPress` / `onSubmitEditing` with `if (!isSubmitting)`.
   - Reset `helpers.setSubmitting(false)` inside a `finally` block in `handleFormSubmit`.
4. **Accessibility & Testing Attributes:**
   - Provide `accessibilityLabel` and `testID` on interactive inputs, buttons, and screens.
   - Use `hitSlop` on compact text links (`Pressable`) to maintain comfortable tap targets.
   - Chain multi-field keyboard focus using `AppInputRef` (`returnKeyType="next"` + `onSubmitEditing`).

---

## 8. Navigation & Route Guards (`src/navigation/`)

- **`routes.ts`:** Single source of truth for route keys (`routes.authentication.*`, `routes.main.*`), `RootStackParamList` / `RootRouteName`, and `MainDrawerParamList` / `MainDrawerRouteName`. Never hardcode route name strings in screens.
- **`navigationConfig.ts`:** Route-only configuration (`startupNavigation`, `authNavigation`, `drawerNavigation`) built from `routes` and screen barrel exports (`src/screen/auth`, `src/screen/main`). Keep drawer section definitions and filtering logic in `drawer.tsx`, not in `navigationConfig.ts`.
- **`guards.tsx`:** Exports `selectCanAccessMainRoutes(state)` which returns `state.auth.status === 'authenticated'`.
- **`drawer.tsx`:** Defines `MainDrawer`, drawer section/menu definitions (`SECTION_ORDER`, `DRAWER_MENU_ITEMS`, `SUPER_ADMIN_DRAWER_ITEMS`), and `getDrawerSectionsForRole` (filtering via `canAccessRule` from `src/utils/permissions.ts`), using `createDrawerNavigator<MainDrawerParamList>()` with `initialRouteName={routes.main.overview}`, left-side drawer (`drawerPosition: 'left'`, `drawerType: 'front'`), responsive width via `useWindowDimensions()` (`76%` portrait / `42%` landscape, clamped `240`–`320`), rounded outer right corners, and shared `AppHeader` (`edges={['top', 'left', 'right']}`) with left-side hamburger `AppIconButton` (`leftElement`, `testID="drawer-hamburger-button"`).
  - `MainDrawerContent` applies `SafeAreaInsetsContext` padding (`insets.top`, `insets.bottom`, `insets.left`), renders a top brand header (`AppAvatar` + `hospitalName` / `Super Admin` / `Hospital Workspace` + `VARDAAN`), a scrollable grouped section list computed via `getDrawerSectionsForRole(user?.role, user?.permissions, user?.modules)` (`MAIN`, `HOSPITAL`, `WORKFORCE`, `ACCESS`, `ACCOUNT`, where all drawer items navigate to their registered `routes.main.*` screens: `overview`, `hospital`, `structure`, `positions`, `employees`, `attendance`, `leave`, `roster`, `access-management`, and `profile`), and a fixed bottom `UserCard` (`AppAvatar`, name, position/role, and `drawer-logout-item` calling `logout()`, `clearAuthToken()`, and `dispatch(setUnauthenticated())`).
- **`stack.tsx`:** Uses `createNativeStackNavigator<RootStackParamList>()` with `screenOptions={{ headerShown: false }}`, tracking `hasCompletedStartup` so startup (`SplashScreen`) completes once and auth/main transitions reset cleanly via `resetNavigation`.
  - Authenticated state registers `MainDrawer` at `routes.main.root` (landing on `OverviewScreen`); unauthenticated/loading state registers `authNavigation` (`LoginScreen`, `ForgotPasswordScreen`) alongside `startupNavigation` until startup finishes.
- **`navigationRef.ts`:** Exports `navigationRef`, `isNavigationReady()`, `navigate(routeName)`, and `resetNavigation(routeName)`. Both `navigate` and `resetNavigation` check `navigationRef.isReady()` and confirm the route is currently registered in root state before navigating.

---

## 9. Redux Store & Security Boundary (`src/redux/`)

- **Store Setup (`src/redux/index.ts`):**
  - Uses `configureStore` with `redux-persist` (`AsyncStorage`).
  - **Persistence Whitelist:** `persistConfig` sets `whitelist: ['common']`.
  - **Critical Security Rule:** **Never persist `auth` or access tokens in `AsyncStorage`.** `AsyncStorage` is unencrypted. Auth tokens are stored in native Keychain/Keystore via [authTokenStorage.ts](file:///Users/rahulkirar/Documents/project/krince/vardaan/mobile/src/services/storage/authTokenStorage.ts) (`saveAuthToken`, `getAuthToken`, `clearAuthToken`) wrapping `react-native-keychain`, used by `SplashScreen`, `LoginScreen`, `MainDrawer`, and `App.tsx`'s `onUnauthorized` handler.
- **Slices (`src/redux/reducer/`):**
  - `auth/authSlice.ts`: Holds `status: 'loading' | 'authenticated' | 'unauthenticated'`, `user: User | null`, `accessToken: string | null`, with `setAuthenticated` and `setUnauthenticated`.
  - `common/commonSlice.ts`: Holds non-sensitive persisted app preferences.
- **Hooks & Types:**
  - Always import `useAppDispatch` and `useAppSelector` from `src/redux`.
  - Shared Redux state types live in `src/redux/types/index.ts`.

---

## 10. API Layer & Error Handling (`src/services/api/`)

### 10.1 Provider Layer (`src/services/api/provider/`)
- **`apiConfig.ts`:**
  - No `.env` loader (`react-native-config`) is installed.
  - `__DEV__` defaults: `http://10.0.2.2:3000/api/v1` (Android emulator) and `http://localhost:3000/api/v1` (iOS simulator).
  - Non-dev builds use `PRODUCTION_API_BASE_URL_PLACEHOLDER` unless overridden via `setApiBaseUrl(...)`.
  - Default request timeout: `15_000` ms (`DEFAULT_API_TIMEOUT_MS`).
- **`endpoints.ts`:** Centralized path constants relative to `/api/v1` (`API_ENDPOINTS.accessManagement.*`, `API_ENDPOINTS.auth.*`, `API_ENDPOINTS.hospital.*`, `API_ENDPOINTS.structure.*`, `API_ENDPOINTS.positions.*`, `API_ENDPOINTS.superAdmin.*`, `API_ENDPOINTS.hrms.*`) and `PUBLIC_AUTH_ENDPOINTS`. Always add new endpoints here rather than inline strings inside services.
- **`axios.ts`:** Exports the single shared `apiClient` instance with interceptors registered. **Do not create additional Axios instances or use raw `fetch`.**
- **`apiInterceptor.ts`:**
  - Uses `configureApiAuthHandlers({ getAccessToken, onUnauthorized })` so the HTTP provider remains decoupled from Redux, navigation, and Keychain.
  - Automatically attaches `Authorization: Bearer <token>` if not already set and `getAccessToken()` returns a token.
  - On `401` responses for authenticated non-public requests, triggers `onUnauthorized` (coalesced so concurrent `401`s invoke it once) and rejects with a `NormalizedApiError`.
- **`apiError.ts`:** `normalizeApiError` converts Axios/unknown failures into `NormalizedApiError` (`kind`: `'HTTP_ERROR' | 'NETWORK_ERROR' | 'TIMEOUT_ERROR' | 'CANCELLED' | 'UNKNOWN_ERROR'`, plus `statusCode`, `code`, `isNetworkError`, `isUnauthorized`, `message`).
- **`api.types.ts`:** Shared response contracts matching the backend `{ success, message, data }` envelope (`ApiResponse`, `ApiSuccessResponse`, `ApiMessageResponse`, `ApiPaginatedResponse`, `ApiPaginationMeta`). Leave list endpoints return clean `{ leaves, pagination }` objects inside `data`.

### 10.2 Feature Services (`src/services/api/<feature>/`)
Examples (`accessManagement/`, `auth/`, `hospital/`, `structure/`, `position/`, `employee/`, `attendance/`, `roster/`, `leave/`, `superAdmin/`):
- `<feature>.types.ts` defines exact request/response DTOs matching backend controllers.
- `<feature>.service.ts` calls `apiClient` with `API_ENDPOINTS.*`, returns `response.data`, and catches errors with `throw normalizeApiError(error);`.
- Services stay pure transport functions — token storage, Redux dispatch, toast display, and navigation happen in the caller/state layer.

---

## 11. Testing & Verification

### 11.1 Test Structure (`__tests__/`)
- Tests live in `mobile/__tests__/*.test.ts(x)`.
- `jest.config.js` uses `@react-native/jest-preset`, maps `@react-native-async-storage/async-storage` to its Jest mock and `lucide-react-native` to its CJS entry, and configures `transformIgnorePatterns` for React Navigation and Redux packages.

### 11.2 Verification Commands (Run inside `mobile/`)
```sh
# Static checks
npx tsc --noEmit
npm run lint

# Jest test suite
npm test
npx jest --no-cache --runInBand   # Sequential run without cache

# Start Metro & run apps
npm start
npm run android
npm run ios

# Native dependencies / builds
cd ios && pod install        # or: bundle exec pod install
cd android && ./gradlew assembleDebug
```

---

## 12. Checklist for Adding a New Feature

1. **API Contract:** Add endpoint paths in `src/services/api/provider/endpoints.ts`, then create `src/services/api/<feature>/<feature>.types.ts`, `<feature>.service.ts`, and `index.ts`, and re-export from `src/services/api/index.ts`.
2. **State (if global):** Add a slice under `src/redux/reducer/<feature>/`, export from `src/redux/reducer/index.ts`, and add to `rootReducer.ts`. Keep sensitive data out of `persistConfig.whitelist`.
3. **Route:** Add route key and param types to `src/navigation/routes.ts` and register the screen in `src/navigation/navigationConfig.ts` (and `src/navigation/drawer.tsx` for drawer screens, or `src/navigation/stack.tsx` for stack screens) behind the appropriate auth/permission guard.
4. **Screen & Styles:** Create `src/screen/<group>/<screenName>/index.tsx` and `styles.ts` using `src/theme` tokens, `src/components/common`, and `src/layout` (no screen-level `types.ts`).
5. **Tests & Checks:** Add unit/render tests in `__tests__/`, then run `npx tsc --noEmit`, `npm run lint`, and `npm test`.
