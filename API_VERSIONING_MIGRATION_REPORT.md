# VARDAAN API Versioning Migration Report

## Outcome

The backend now mounts only the 12 canonical API routers under `/api/v1/`. Frontend services and internal API tests use the canonical paths. The backend integration suite includes checks that canonical mounts resolve and that removed aliases return 404.

The Axios base URL remains `http://localhost:3000/api`; frontend service paths append `/v1/...`. No controller behavior, service logic, data model, schema, or database data was changed for versioning.

## Final canonical route mounts

`backend/index.js` mounts exactly:

```js
app.use("/api/v1/auth", authUserRoute);
app.use("/api/v1/hospitals", hospitalRoute);
app.use("/api/v1/hospitals/:hospitalId", structureRoute);
app.use("/api/v1/super-admin", superAdminRoute);
app.use("/api/v1/modules", moduleRoute);
app.use("/api/v1/hrms/leaves", leaveRoute);
app.use("/api/v1/hrms/attendance", attendanceRoute);
app.use("/api/v1/hrms/rosters", rosterRoute);
app.use("/api/v1/hrms/roster-templates", rosterTemplateRoute);
app.use("/api/v1/hrms", employeeRoute);
app.use("/api/v1/positions", positionRoute);
app.use("/api/v1/access-management", accessManagementRoute);
```

The root health/info handler at `/` remains outside the API route mounts.

## Removed route mounts

All legacy and alternate mounts were removed from `backend/index.js`:

- `/api/auth`
- `/api/hospitals`
- `/api/super-admin`
- `/api/modules`
- `/api/hrms/leaves`
- `/api/v1/leaves`
- `/api/leaves`
- `/api/hrms/attendance`
- `/api/v1/attendance`
- `/api/attendance`
- `/api/v1/rosters`
- `/api/rosters`
- `/api/hrms/rosters`
- `/api/v1/roster-templates`
- `/api/roster-templates`
- `/api/hrms/roster-templates`
- `/api/hrms`
- `/api/positions`
- `/api/access-management`

## Frontend and repository reference migration

Frontend service calls use canonical paths:

- `frontend/src/services/auth.service.js` → `/v1/auth/...`
- `frontend/src/services/hospital.service.js` → `/v1/hospitals/...`
- `frontend/src/services/superAdmin.service.js` → `/v1/super-admin/...`
- `frontend/src/services/roster.service.js` → `/v1/hrms/rosters/...` and `/v1/hrms/roster-templates/...`
- Attendance, leave, employee, structure, module, position, and access-management services already used canonical paths.

Internal test and documentation references were updated in:

- `backend/tests/attendance-normal-schedule.test.js`
- `backend/tests/attendance-regularization.test.js`
- `backend/tests/core-platform.test.js`
- `backend/tests/permission.test.js`
- `backend/tests/structure.test.js`
- `backend/tests/unified-employees.test.js`
- `backend/tests/roster.test.js`
- `backend/tests/roster-bulk-multishift.test.js`
- `backend/tests/roster-multishift.test.js`
- `backend/tests/roster-dropdown-pagination.test.js`
- `backend/src/controllers/attendance.controller.js` (endpoint documentation comments only)
- `PROJECT_CONTEXT.md`
- `frontend/README.md`

`backend/tests/core-platform.test.js` now verifies that each canonical mount responds through its auth middleware and representative removed aliases return 404. The removed URL strings in that test are intentional negative assertions; no internal consumer calls them expecting a functional endpoint.

## Security and behavior

- Route handlers and router middleware remain unchanged; only mount prefixes changed.
- Auth, role, HRMS-module, permission, validation, hospital-isolation, and invitation middleware remain attached to their original routers.
- Public invitation lookup/acceptance and protected employee endpoints retain their existing router ordering.
- Axios base URL remains `/api`, without `/v1`; service paths append `/v1/...`.
- No database schema or data migration was performed. Test execution targeted only the isolated QA database.
- No biometric integration was added.

## External consumer limitation

The repository scan found no remaining functional frontend, backend script, or internal-test dependencies on removed API mounts. Removed URLs appear only in this report and in negative 404 assertions. Repository access cannot reveal external mobile/web clients, deployed integrations, API gateways, or scripts in other repositories. Those consumers could not be verified. They must be updated to canonical paths; after this change, old paths will return 404.

## Verification results

| Check | Result |
|---|---|
| Backend full test suite (`npm test`) | Passed (exit code 0) against `vardaan_api_versioning_test`. Schema, auth foundation, structure, permission, core platform, employee lifecycle, access management, leave, attendance, regularization, attendance-leave, roster, multi-shift, and bulk multi-shift suites completed. |
| Additional attendance/position regression (`node tests/attendance-normal-schedule.test.js`) | Passed against `vardaan_api_versioning_test`. |
| Additional roster pagination regression (`node tests/roster-dropdown-pagination.test.js`) | Passed against `vardaan_api_versioning_test`. |
| Frontend production build (`npm run build`) | Passed. Vite emitted a large-chunk warning for the existing 1.47 MB main JavaScript chunk. |
| Canonical and removed mount integration checks | Passed in core-platform tests: all 12 canonical mounts reached auth middleware; representative removed mount paths returned 404. |
| Repository legacy-reference scan | Passed for functional code and consumers. Removed URL strings remain only in this report and intentional 404 assertions in `backend/tests/core-platform.test.js`. |
| Static checks | Passed: `git diff --check` and `node --check` for changed backend JavaScript files. |

Tests used a runtime `MONGODB_URI` override pointing to the isolated `vardaan_api_versioning_test` database. A database connection check previously verified the target database name; no tests ran against `nuvince_dev` or production. The MongoDB Atlas SRV connection required DNS/network permission outside the restricted command sandbox. No saved URI, credentials, or database configuration was modified.
