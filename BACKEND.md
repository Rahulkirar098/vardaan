# Vardaan — Backend API (`backend/`)

Node.js, Express 5, and MongoDB/Mongoose 9 backend powering multi-tenant hospital administration, role/permission authorization, HRMS workflows, and automated scheduling rules.

---

## 🛠️ Tech Stack & Scripts

- **Runtime:** Node.js `18+` (CommonJS)
- **Framework:** Express `^5.2.1`
- **Database:** MongoDB Atlas + Mongoose `^9.10.1`
- **Security & Auth:** `jsonwebtoken`, `bcryptjs`, `crypto` (`RevokedToken` revocation + SHA-256 invitation tokens)
- **Email & Config:** `nodemailer`, `dotenv`, `cors`

```bash
cd backend
npm install
npm run dev    # nodemon index.js
npm start      # node index.js
npm test       # Runs all 23 backend integration & unit test suites
```

---

## 🌐 Environment Variables (`backend/.env`)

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

---

## 📁 Directory Structure

```text
backend/
├── index.js                      # Entry point (loads dotenv, starts HTTP server & index sync)
├── package.json
└── src/
    ├── app.js                    # Express configuration, DB readiness middleware, /api/v1 mount & error middleware
    ├── config/                   # db.js, modules.config.js, permissions.js, rolePermissions.js
    ├── middleware/               # auth, error, module, permission, role enforcement
    ├── modules/                  # Domain-first modules (1:1 parity with frontend & mobile services/api/)
    │   ├── accessManagement/     # route, controller, service
    │   ├── attendance/           # route, controller, service facade + services/*, models/*, constants
    │   ├── auth/                 # route, controller, auth & invitation services, models/*
    │   ├── employee/             # route, controller, service facade + services/*, model
    │   ├── hospital/             # route, controller, service, model
    │   ├── leave/                # route, controller, service facade + services/*, model, validator, constants
    │   ├── module/               # route, controller
    │   ├── position/             # route, controller, service, model
    │   ├── roster/               # routes, controllers, services/* (core/templates/matrix), models/*
    │   ├── structure/            # route, controller, service, models/*, validator
    │   └── superAdmin/           # route, controller, service
    ├── routes/                   # Central router aggregator (index.js) mounting all modules under /api/v1
    ├── services/                 # Cross-cutting shared services (context.service.js, email.service.js)
    ├── templates/email/          # Email HTML templates
    └── utils/                    # appError, asyncHandler, emailTemplate, employment, jwt, mail, pagination, password, timezone, url, validate
```

---

## 🔗 Canonical API Routes (`/api/v1/*`)

| Domain | Base / Routes | Highlights |
| --- | --- | --- |
| **Auth & Account** | `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, `GET /auth/me`, `PATCH /auth/profile`, `POST /auth/change-password`, `POST /auth/forgot-password`, `POST /auth/reset-password`, `POST /auth/delete-account-request` | JWT issuance, `RevokedToken` logout revocation, password confirmation & account deletion requests |
| **Hospital & Timezone** | `/hospitals/*` (`me`, `overview`, `:id`) | Hospital profile, dashboard stats & actionable queues (`getHospitalOverview` w/ `workforceByPosition`, `queues`, `month`/`year`), and IANA `timezone` validation |
| **Hospital Structure** | `/structure/*`, `/hospitals/:id/floors/*` | Floors and room spaces CRUD with active-child deactivation guards |
| **Positions Master** | `/positions/*` | Designation CRUD, `defaultModules[]`, `rosterEligible` dual-model toggle, per-day `workSchedule` |
| **Access Management** | `/access-management/*` | List workforce users, inspect/update permissions & modules with escalation & self-lock guards |
| **Employees & Invites** | `/hrms/employees/*`, `/hrms/employee-invitations/:token` | Reciprocal `User` ↔ `Employee`, `positionId`/`status`/`search` filters, 48h SHA-256 invitations, resend/cancel, LWD boundary rules |
| **Attendance & Reg.** | `/hrms/attendance/*`, `/hrms/attendance/regularization/*` | Hospital-TZ check-in/out (overnight check-out supported, `ON_LEAVE` 409 guard), `my` & scoped `stats` (`scope=hospital` restricted to `ATTENDANCE_VIEW`/`MANAGE`), workforce & regularization server filters (`month`, `year`, `search`, `status`, pagination), atomic approval & self-review guards |
| **Leave Management** | `/hrms/leaves/*` | Server-side day math (full/half-day w/ same-day split `FIRST_HALF`+`SECOND_HALF`), `my`, `calendar` (w/ coworker privacy), hospital list (`month`, `year`, `status`, `leaveType`, `search`), `stats` (`cancelled` tracked), atomic transactions & future approved cancel |
| **Rosters & Templates** | `/hrms/rosters/*`, `/hrms/roster-templates/*`, `/hrms/roster-matrix-templates/*` | Multi-shift & bulk range assignments (409 `SHIFT_OVERLAP`), draft `assignmentCount`, `duplicate` clone, `ROSTER_VIEW` review sharing, move edits, matrix templates |
| **Modules & SuperAdmin** | `/modules/*`, `/super-admin/*` | Platform module registry and cross-tenant Super Admin hospital directory |

---

## 📄 Centralized Pagination (`src/utils/pagination.util.js`)

- **`parsePagination(query, options)`:** Sanitizes `page` (default `1`) and `limit` (default `10`–`20`, standard `maxLimit: 100`; Workforce Attendance & Leave Calendar support up to `500`), computing `skip`.
- **`buildPaginationMeta(total, page, limit)`:** Emits `{ total, page, limit, totalPages, hasNextPage, hasPrevPage }`.
- Leave list endpoints return `{ leaves, pagination }`; Employee, Attendance, and Super Admin endpoints return `{ <resource>, data, ...meta, pagination }`.

---

## 🧪 Test Suite (`backend/tests/`, 23 Files)

- **Core & Security:** `pagination.test.js`, `schema.test.js`, `auth-foundation.test.js`, `structure.test.js`, `permission.test.js`, `core-platform.test.js`, `access-management.test.js`, `full-qa-audit.test.js`.
- **Employees & Policies:** `unified-employees.test.js` (82 cases incl. `positionId` filter), `invitation-resend.test.js`, `employee-lwd.test.js`, `datetime-policy.test.js`.
- **Leave & Attendance:** `leave-management.test.js` (47 scenarios incl. `month`/`year` filtering, negative-UTC LWD bounds, same-day split half-days & future approved cancel), `attendance.test.js` (`month`/`year`/`search` on attendance & regularizations), `attendance-regularization.test.js`, `attendance-leave-integration.test.js` (9 cases), `attendance-normal-schedule.test.js`.
- **Roster & Scheduling:** `roster.test.js`, `roster-r2.test.js`, `roster-dropdown-pagination.test.js`, `roster-history.test.js`, `roster-multishift.test.js`, `roster-bulk-multishift.test.js`.
