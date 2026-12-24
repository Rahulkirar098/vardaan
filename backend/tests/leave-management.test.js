const assert = require("assert");
const http = require("http");
const mongoose = require("mongoose");
const path = require("path");

require("dotenv").config({ path: path.join(__dirname, "../.env") });

const app = require("../index");
const User = require("../src/modules/auth/user.model");
const Hospital = require("../src/modules/hospital/hospital.model");
const Position = require("../src/modules/position/position.model");
const Employee = require("../src/modules/employee/employee.model");
const Leave = require("../src/modules/leave/leave.model");
const Roster = require("../src/modules/roster/roster.model");
const RosterAssignment = require("../src/modules/roster/rosterAssignment.model");
const Attendance = require("../src/modules/attendance/attendance.model");
const { generateToken } = require("../src/utils/jwt");
const { hashPassword } = require("../src/utils/password");
const { PERMISSIONS } = require("../src/config/permissions");

let server;
let baseUrl;

const request = (pathUrl, { method = "GET", headers = {}, body = null } = {}) => {
    return new Promise((resolve, reject) => {
        const url = new URL(pathUrl, baseUrl);
        const reqHeaders = { ...headers };

        let reqBody = null;
        if (body) {
            reqBody = JSON.stringify(body);
            reqHeaders["Content-Type"] = "application/json";
            reqHeaders["Content-Length"] = Buffer.byteLength(reqBody);
        }

        const req = http.request(
            url,
            { method, headers: reqHeaders },
            (res) => {
                let data = "";
                res.on("data", (chunk) => {
                    data += chunk;
                });
                res.on("end", () => {
                    let parsed;
                    try {
                        parsed = JSON.parse(data);
                    } catch (e) {
                        parsed = data;
                    }
                    resolve({
                        status: res.statusCode,
                        headers: res.headers,
                        body: parsed,
                    });
                });
            }
        );

        req.on("error", reject);
        if (reqBody) {
            req.write(reqBody);
        }
        req.end();
    });
};

const runTests = async () => {
    console.log("\n=======================================================");
    console.log("=== VARDAAN PHASE 7 LEAVE MANAGEMENT TEST SUITE ===");
    console.log("=======================================================\n");

    const testTimestamp = Date.now();
    const passwordHash = await hashPassword("TestPass@123");

    try {
        if (mongoose.connection.readyState === 0) {
            await mongoose.connect(process.env.MONGODB_URI);
        }

        const testPort = 53100 + Math.floor(Math.random() * 500);
        server = http.createServer(app);
        await new Promise((resolve) => server.listen(testPort, resolve));
        baseUrl = `http://localhost:${testPort}`;
        console.log(`Server started on ${baseUrl}\n`);

        // ─── SETUP SEED DATA ────────────────────────────────────────────────
        const adminAId = new mongoose.Types.ObjectId();
        const hrUserId = new mongoose.Types.ObjectId();
        const staffUserId = new mongoose.Types.ObjectId();
        const inactiveUserId = new mongoose.Types.ObjectId();
        const adminBId = new mongoose.Types.ObjectId();

        // Hospital A
        const hospitalA = await Hospital.create({
            name: `Apex Hospital A ${testTimestamp}`,
            code: `HOSA_${testTimestamp}`,
            contactEmail: `adminA_${testTimestamp}@hospital.com`,
            contactPhone: "9876543210",
            createdBy: adminAId,
        });

        // Admin A User
        const adminA = await User.create({
            _id: adminAId,
            name: `Admin A ${testTimestamp}`,
            email: `adminA_${testTimestamp}@hospital.com`,
            password: passwordHash,
            role: "admin",
            hospitalId: hospitalA._id,
            status: "active",
            modules: ["core", "hrms", "hospital_structure"],
            permissions: [],
        });
        const adminAToken = generateToken({ id: adminA._id.toString(), role: "admin", hospitalId: hospitalA._id });

        // Positions in Hospital A
        const posHR = await Position.create({
            name: `HR Manager ${testTimestamp}`,
            code: `HRM_${testTimestamp}`,
            hospitalId: hospitalA._id,
            status: "active",
            defaultModules: ["core", "hrms"],
        });

        const posNurse = await Position.create({
            name: `Staff Nurse ${testTimestamp}`,
            code: `NRS_${testTimestamp}`,
            hospitalId: hospitalA._id,
            status: "active",
            defaultModules: ["core", "hrms"],
        });

        // HR Manager User & Employee in Hospital A
        const hrUser = await User.create({
            _id: hrUserId,
            name: `HR Manager ${testTimestamp}`,
            email: `hr_${testTimestamp}@hospital.com`,
            password: passwordHash,
            role: "employee",
            hospitalId: hospitalA._id,
            status: "active",
            modules: ["core", "hrms"],
            permissions: [
                PERMISSIONS.EMPLOYEE_VIEW,
                PERMISSIONS.LEAVE_APPLY,
                PERMISSIONS.LEAVE_VIEW_OWN,
                PERMISSIONS.LEAVE_VIEW,
                PERMISSIONS.LEAVE_APPROVE,
            ],
        });

        const hrEmployee = await Employee.create({
            employeeId: `EMP_HR_${testTimestamp}`,
            firstName: "Hannah",
            lastName: "Rostova",
            email: `hr_${testTimestamp}@hospital.com`,
            positionId: posHR._id,
            hospitalId: hospitalA._id,
            userId: hrUser._id,
            employmentStatus: "ACTIVE",
            createdBy: adminA._id,
        });

        hrUser.employeeId = hrEmployee._id;
        await hrUser.save();
        const hrToken = generateToken({ id: hrUser._id.toString(), role: "employee", hospitalId: hospitalA._id });

        // Staff Nurse User & Employee in Hospital A (Fresh normal employee with NO manually granted permissions)
        const staffUser = await User.create({
            _id: staffUserId,
            name: `Staff Nurse ${testTimestamp}`,
            email: `staff_${testTimestamp}@hospital.com`,
            password: passwordHash,
            role: "employee",
            hospitalId: hospitalA._id,
            status: "active",
            modules: ["core", "hrms"],
            permissions: [], // Default self-service only: no manual permissions
        });

        const staffEmployee = await Employee.create({
            employeeId: `EMP_STF_${testTimestamp}`,
            firstName: "Sam",
            lastName: "Fisher",
            email: `staff_${testTimestamp}@hospital.com`,
            positionId: posNurse._id,
            hospitalId: hospitalA._id,
            userId: staffUser._id,
            employmentStatus: "ACTIVE",
            createdBy: adminA._id,
        });

        staffUser.employeeId = staffEmployee._id;
        await staffUser.save();
        const staffToken = generateToken({ id: staffUser._id.toString(), role: "employee", hospitalId: hospitalA._id });

        const independentRoster = await Roster.create({
            hospitalId: hospitalA._id,
            title: `Independent Modules ${testTimestamp}`,
            startDate: new Date("2026-10-10T00:00:00.000Z"),
            endDate: new Date("2026-10-12T23:59:59.999Z"),
            status: "PUBLISHED",
            createdBy: adminA._id,
        });
        const independentAssignment = await RosterAssignment.create({
            hospitalId: hospitalA._id,
            rosterId: independentRoster._id,
            employeeId: staffEmployee._id,
            date: new Date("2026-10-10T00:00:00.000Z"),
            shiftTitle: "Morning",
            startTime: "08:00",
            endTime: "16:00",
            dutyArea: "Ward",
            createdBy: adminA._id,
        });
        const independentAttendance = await Attendance.create({
            hospitalId: hospitalA._id,
            employeeId: staffEmployee._id,
            userId: staffUser._id,
            dateStr: "2026-10-10",
            date: new Date("2026-10-10T00:00:00.000Z"),
            status: "PRESENT",
            checkIn: new Date("2026-10-10T08:00:00.000Z"),
            notes: "Existing punch record",
        });

        // Inactive Employee in Hospital A
        const inactiveUser = await User.create({
            _id: inactiveUserId,
            name: `Inactive Staff ${testTimestamp}`,
            email: `inactive_${testTimestamp}@hospital.com`,
            password: passwordHash,
            role: "employee",
            hospitalId: hospitalA._id,
            status: "active",
            modules: ["core", "hrms"],
            permissions: [],
        });

        const inactiveEmployee = await Employee.create({
            employeeId: `EMP_INA_${testTimestamp}`,
            firstName: "Ian",
            lastName: "Inactive",
            email: `inactive_${testTimestamp}@hospital.com`,
            positionId: posNurse._id,
            hospitalId: hospitalA._id,
            userId: inactiveUser._id,
            employmentStatus: "INACTIVE",
            createdBy: adminA._id,
        });
        inactiveUser.employeeId = inactiveEmployee._id;
        await inactiveUser.save();
        const inactiveToken = generateToken({ id: inactiveUser._id.toString(), role: "employee", hospitalId: hospitalA._id });

        // Hospital B (for Tenant Isolation testing)
        const hospitalB = await Hospital.create({
            name: `Metro Hospital B ${testTimestamp}`,
            code: `HOSB_${testTimestamp}`,
            contactEmail: `adminB_${testTimestamp}@hospital.com`,
            contactPhone: "9876543211",
            createdBy: adminBId,
        });

        const adminB = await User.create({
            _id: adminBId,
            name: `Admin B ${testTimestamp}`,
            email: `adminB_${testTimestamp}@hospital.com`,
            password: passwordHash,
            role: "admin",
            hospitalId: hospitalB._id,
            status: "active",
            modules: ["core", "hrms"],
            permissions: [],
        });
        const adminBToken = generateToken({ id: adminB._id.toString(), role: "admin", hospitalId: hospitalB._id });

        console.log("Setup completed successfully. Running Leave test scenarios...\n");

        const futureDate = (daysOffset = 0) => {
            const d = new Date();
            d.setUTCDate(d.getUTCDate() + daysOffset);
            return d.toISOString().split("T")[0];
        };

        let leave1Id = null;
        let hrLeaveId = null;

        // ─── 1. APPLY LEAVE SCENARIOS ─────────────────────────────────────────
        console.log("--- 1. APPLY LEAVE SCENARIOS ---");

        // Test 1: Staff Employee applies for valid Casual Leave
        {
            const res = await request("/api/v1/hrms/leaves", {
                method: "POST",
                headers: { Authorization: `Bearer ${staffToken}` },
                body: {
                    leaveType: "CASUAL",
                    startDate: futureDate(10),
                    endDate: futureDate(12),
                    reason: "Family gathering",
                },
            });
            assert.strictEqual(res.status, 201, `Expected 201 Created but got ${res.status}: ${JSON.stringify(res.body)}`);
            assert.strictEqual(res.body.success, true);
            assert.strictEqual(res.body.data.leave.totalDays, 3);
            assert.strictEqual(res.body.data.leave.status, "pending");
            assert.strictEqual(res.body.data.leave.leaveType, "CASUAL");
            assert.strictEqual(await RosterAssignment.countDocuments({ _id: independentAssignment._id }), 1);
            const attendanceAfterApply = await Attendance.findById(independentAttendance._id).lean();
            assert.strictEqual(attendanceAfterApply.notes, "Existing punch record");
            leave1Id = res.body.data.leave._id;
            console.log("  ✓ 1. Leave application preserves overlapping roster assignment and attendance record");
        }

        // Test 2: Employee cannot apply for leave on behalf of another employee
        {
            const res = await request("/api/v1/hrms/leaves", {
                method: "POST",
                headers: { Authorization: `Bearer ${staffToken}` },
                body: {
                    employeeId: hrEmployee._id.toString(),
                    leaveType: "SICK",
                    startDate: futureDate(20),
                    endDate: futureDate(21),
                    reason: "Unauthorized attempt",
                },
            });
            assert.strictEqual(res.status, 403, `Expected 403 Forbidden but got ${res.status}`);
            assert.strictEqual(res.body.success, false);
            console.log("  ✓ 2. Employee cannot apply for leave for another employee (403 Forbidden)");
        }

        // Test 3: Overlapping active leave is rejected with 409 Conflict
        {
            const res = await request("/api/v1/hrms/leaves", {
                method: "POST",
                headers: { Authorization: `Bearer ${staffToken}` },
                body: {
                    leaveType: "SICK",
                    startDate: futureDate(11), // overlaps with +10 to +12
                    endDate: futureDate(14),
                    reason: "Overlapping sick leave",
                },
            });
            assert.strictEqual(res.status, 409, `Expected 409 Conflict but got ${res.status}`);
            assert.strictEqual(res.body.success, false);
            console.log("  ✓ 3. Overlapping active leave request rejected with 409 Conflict");
        }

        // Test 4: End date before start date is rejected with 400 Bad Request
        {
            const res = await request("/api/v1/hrms/leaves", {
                method: "POST",
                headers: { Authorization: `Bearer ${staffToken}` },
                body: {
                    leaveType: "ANNUAL",
                    startDate: futureDate(30),
                    endDate: futureDate(25),
                    reason: "Invalid dates",
                },
            });
            assert.strictEqual(res.status, 400, `Expected 400 Bad Request but got ${res.status}`);
            assert.strictEqual(res.body.success, false);
            console.log("  ✓ 4. End date before start date rejected with 400 Bad Request");
        }

        // Test 5: Inactive employee cannot apply for leave
        {
            const res = await request("/api/v1/hrms/leaves", {
                method: "POST",
                headers: { Authorization: `Bearer ${inactiveToken}` },
                body: {
                    leaveType: "CASUAL",
                    startDate: futureDate(15),
                    endDate: futureDate(16),
                    reason: "Inactive application",
                },
            });
            assert.strictEqual(res.status, 403, `Expected 403 Forbidden for inactive employee but got ${res.status}`);
            console.log("  ✓ 5. Inactive employee cannot apply for leave (403 Forbidden)");
        }

        // ─── 2. VIEWING LEAVES ────────────────────────────────────────────────
        console.log("\n--- 2. VIEWING LEAVES ---");

        // Test 6: Employee can view own leaves (/my)
        {
            const res = await request("/api/v1/hrms/leaves/my", {
                headers: { Authorization: `Bearer ${staffToken}` },
            });
            assert.strictEqual(res.status, 200);
            assert.strictEqual(res.body.success, true);
            assert(Array.isArray(res.body.data.leaves));
            assert.strictEqual(res.body.data.leaves.length, 1);
            console.log("  ✓ 6. Employee can view own leaves (/my)");
        }

        // Test 7: Authorized HR Manager / Admin can view hospital leave list & stats
        {
            const listRes = await request("/api/v1/hrms/leaves", {
                headers: { Authorization: `Bearer ${hrToken}` },
            });
            assert.strictEqual(listRes.status, 200);
            assert(listRes.body.data.leaves.length >= 1);

            const statsRes = await request("/api/v1/hrms/leaves/stats", {
                headers: { Authorization: `Bearer ${adminAToken}` },
            });
            assert.strictEqual(statsRes.status, 200);
            assert.strictEqual(statsRes.body.data.stats.pending, 1);
            console.log("  ✓ 7. Authorized HR / Admin can view hospital leave list and stats");
        }

        // ─── 3. APPROVAL & SELF-PROTECTION RULES ──────────────────────────────
        console.log("\n--- 3. APPROVAL & SELF-PROTECTION RULES ---");

        // HR applies for their own leave
        {
            const res = await request("/api/v1/hrms/leaves", {
                method: "POST",
                headers: { Authorization: `Bearer ${hrToken}` },
                body: {
                    leaveType: "ANNUAL",
                    startDate: futureDate(35),
                    endDate: futureDate(38),
                    reason: "HR Vacation",
                },
            });
            assert.strictEqual(res.status, 201);
            hrLeaveId = res.body.data.leave._id;
        }

        // Test 8: Normal employee without leave.approve cannot approve leave
        {
            const res = await request(`/api/v1/hrms/leaves/${leave1Id}/approve`, {
                method: "PATCH",
                headers: { Authorization: `Bearer ${staffToken}` },
            });
            assert.strictEqual(res.status, 403, `Expected 403 Forbidden for unauthorized user`);
            console.log("  ✓ 8. User without leave.approve permission cannot approve leave (403 Forbidden)");
        }

        // Test 9: HR Manager CANNOT approve their OWN leave request (SELF-PROTECTION)
        {
            const res = await request(`/api/v1/hrms/leaves/${hrLeaveId}/approve`, {
                method: "PATCH",
                headers: { Authorization: `Bearer ${hrToken}` },
            });
            assert.strictEqual(res.status, 403, `Expected 403 Forbidden for self-approval`);
            assert.strictEqual(res.body.success, false);
            console.log("  ✓ 9. HR Manager cannot approve their OWN leave request (403 Forbidden - Self-Protection)");
        }

        // Test 10: HR Manager CANNOT reject their OWN leave request (SELF-PROTECTION)
        {
            const res = await request(`/api/v1/hrms/leaves/${hrLeaveId}/reject`, {
                method: "PATCH",
                headers: { Authorization: `Bearer ${hrToken}` },
                body: { rejectionReason: "Self reject test" },
            });
            assert.strictEqual(res.status, 403, `Expected 403 Forbidden for self-rejection`);
            console.log("  ✓ 10. HR Manager cannot reject their OWN leave request (403 Forbidden - Self-Protection)");
        }

        // Test 11: Authorized HR Manager can approve staff employee leave
        {
            const res = await request(`/api/v1/hrms/leaves/${leave1Id}/approve`, {
                method: "PATCH",
                headers: { Authorization: `Bearer ${hrToken}` },
            });
            assert.strictEqual(res.status, 200, `Expected 200 OK: ${JSON.stringify(res.body)}`);
            assert.strictEqual(res.body.data.leave.status, "approved");
            assert(res.body.data.leave.approvedBy);
            assert.strictEqual(await RosterAssignment.countDocuments({ _id: independentAssignment._id }), 1);
            const attendanceAfterApproval = await Attendance.findById(independentAttendance._id).lean();
            assert.strictEqual(attendanceAfterApproval.status, "PRESENT");
            assert.strictEqual(attendanceAfterApproval.notes, "Existing punch record");
            console.log("  ✓ 11. Authorized HR Manager can approve other employee leave");
        }

        // Test 12: Cannot re-approve an already approved leave (invalid status transition)
        {
            const res = await request(`/api/v1/hrms/leaves/${leave1Id}/approve`, {
                method: "PATCH",
                headers: { Authorization: `Bearer ${adminAToken}` },
            });
            assert.strictEqual(res.status, 400, "Expected 400 Bad Request for duplicate approval");
            console.log("  ✓ 12. Cannot approve an already approved leave (400 Bad Request)");
        }

        // ─── 4. REJECTION SCENARIOS ───────────────────────────────────────────
        console.log("\n--- 4. REJECTION SCENARIOS ---");

        // Staff applies for second leave
        let leave2Id = null;
        {
            const res = await request("/api/v1/hrms/leaves", {
                method: "POST",
                headers: { Authorization: `Bearer ${staffToken}` },
                body: {
                    leaveType: "EMERGENCY",
                    startDate: futureDate(24),
                    endDate: futureDate(25),
                    reason: "Emergency repair",
                },
            });
            assert.strictEqual(res.status, 201);
            leave2Id = res.body.data.leave._id;
        }

        // Test 13: Rejection requires a non-empty rejection reason
        {
            const res = await request(`/api/v1/hrms/leaves/${leave2Id}/reject`, {
                method: "PATCH",
                headers: { Authorization: `Bearer ${hrToken}` },
                body: { rejectionReason: "" },
            });
            assert.strictEqual(res.status, 400, "Expected 400 Bad Request on empty rejection reason");
            console.log("  ✓ 13. Rejection requires non-empty rejectionReason (400 Bad Request)");
        }

        // Test 14: Authorized user rejects leave with valid reason
        {
            const res = await request(`/api/v1/hrms/leaves/${leave2Id}/reject`, {
                method: "PATCH",
                headers: { Authorization: `Bearer ${hrToken}` },
                body: { rejectionReason: "Critical staffing shortage on ward" },
            });
            assert.strictEqual(res.status, 200);
            assert.strictEqual(res.body.data.leave.status, "rejected");
            assert.strictEqual(res.body.data.leave.rejectionReason, "Critical staffing shortage on ward");
            console.log("  ✓ 14. Authorized user rejects leave with reason stored");
        }

        // ─── 5. CANCELLATION SCENARIOS ────────────────────────────────────────
        console.log("\n--- 5. CANCELLATION SCENARIOS ---");

        // Staff applies for third leave
        let leave3Id = null;
        {
            const res = await request("/api/v1/hrms/leaves", {
                method: "POST",
                headers: { Authorization: `Bearer ${staffToken}` },
                body: {
                    leaveType: "UNPAID",
                    startDate: futureDate(28),
                    endDate: futureDate(29),
                    reason: "Personal travel",
                },
            });
            assert.strictEqual(res.status, 201);
            leave3Id = res.body.data.leave._id;
        }

        // Test 15: Another employee cannot cancel staff employee's leave
        {
            const anotherEmployeeUser = await User.create({
                name: `Other Staff ${testTimestamp}`,
                email: `other_${testTimestamp}@hospital.com`,
                password: passwordHash,
                role: "employee",
                hospitalId: hospitalA._id,
                status: "active",
                modules: ["core", "hrms"],
                permissions: [PERMISSIONS.LEAVE_APPLY],
            });
            const otherEmp = await Employee.create({
                employeeId: `EMP_OTH_${testTimestamp}`,
                firstName: "Other",
                lastName: "User",
                email: `other_${testTimestamp}@hospital.com`,
                positionId: posNurse._id,
                hospitalId: hospitalA._id,
                userId: anotherEmployeeUser._id,
                employmentStatus: "ACTIVE",
                createdBy: adminA._id,
            });
            anotherEmployeeUser.employeeId = otherEmp._id;
            await anotherEmployeeUser.save();
            const otherToken = generateToken({ id: anotherEmployeeUser._id.toString(), role: "employee", hospitalId: hospitalA._id });

            const res = await request(`/api/v1/hrms/leaves/${leave3Id}/cancel`, {
                method: "PATCH",
                headers: { Authorization: `Bearer ${otherToken}` },
            });
            assert.strictEqual(res.status, 403, "Expected 403 Forbidden when cancelling another's leave");
            console.log("  ✓ 15. Employee cannot cancel another employee's leave (403 Forbidden)");
        }

        // Test 16: Owner can cancel own pending leave
        {
            const res = await request(`/api/v1/hrms/leaves/${leave3Id}/cancel`, {
                method: "PATCH",
                headers: { Authorization: `Bearer ${staffToken}` },
            });
            assert.strictEqual(res.status, 200);
            assert.strictEqual(res.body.data.leave.status, "cancelled");
            console.log("  ✓ 16. Owner can cancel own pending leave");
        }

        // ─── 6. TENANT ISOLATION & SECURITY SCENARIOS ─────────────────────────
        console.log("\n--- 6. TENANT ISOLATION & SECURITY SCENARIOS ---");

        // Test 17: Hospital B user cannot view Hospital A leave (Tenant Isolation)
        {
            const res = await request(`/api/v1/hrms/leaves/${leave1Id}`, {
                headers: { Authorization: `Bearer ${adminBToken}` },
            });
            assert.strictEqual(res.status, 404, `Expected 404 Not Found for cross-hospital leave read`);
            console.log("  ✓ 17. Cross-hospital leave read returns 404 Not Found (Tenant Isolation)");
        }

        // Test 18: Hospital B user cannot approve Hospital A leave (Tenant Isolation)
        {
            const res = await request(`/api/v1/hrms/leaves/${hrLeaveId}/approve`, {
                method: "PATCH",
                headers: { Authorization: `Bearer ${adminBToken}` },
            });
            assert.strictEqual(res.status, 404, `Expected 404 Not Found for cross-hospital leave approve`);
            console.log("  ✓ 18. Cross-hospital leave approval returns 404 Not Found (Tenant Isolation)");
        }

        // Test 19: Invalid ObjectId returns 400 Bad Request cleanly without 500 error
        {
            const res = await request("/api/v1/hrms/leaves/invalid-mongo-id-1234", {
                headers: { Authorization: `Bearer ${adminAToken}` },
            });
            assert.strictEqual(res.status, 400, "Expected 400 Bad Request on invalid ObjectId");
            console.log("  ✓ 19. Invalid ObjectId returns 400 Bad Request cleanly (no unhandled 500)");
        }

        // ─── 7. PERMISSION GATING & ROLE/POSITION INDEPENDENCE SCENARIOS ───────
        console.log("\n--- 7. PERMISSION GATING & ROLE/POSITION INDEPENDENCE SCENARIOS ---");

        // Create test users for granular permission tests
        const zeroPermsUserId = new mongoose.Types.ObjectId();
        const zeroPermsUser = await User.create({
            _id: zeroPermsUserId,
            name: `Zero Perms User ${testTimestamp}`,
            email: `zeroperms_${testTimestamp}@hospital.com`,
            password: passwordHash,
            role: "employee",
            hospitalId: hospitalA._id,
            status: "active",
            modules: ["core", "hrms"],
            permissions: [], // HRMS enabled, but 0 leave permissions
        });
        const zeroPermsEmp = await Employee.create({
            employeeId: `EMP_ZERO_${testTimestamp}`,
            firstName: "Zero",
            lastName: "Perms",
            email: `zeroperms_${testTimestamp}@hospital.com`,
            positionId: posNurse._id,
            hospitalId: hospitalA._id,
            userId: zeroPermsUser._id,
            employmentStatus: "ACTIVE",
            createdBy: adminA._id,
        });
        zeroPermsUser.employeeId = zeroPermsEmp._id;
        await zeroPermsUser.save();
        const zeroPermsToken = generateToken({ id: zeroPermsUser._id.toString(), role: "employee", hospitalId: hospitalA._id });

        // HR Manager with HRMS enabled but 0 leave permissions
        const zeroHRUserId = new mongoose.Types.ObjectId();
        const zeroHRUser = await User.create({
            _id: zeroHRUserId,
            name: `Zero Perms HR Manager ${testTimestamp}`,
            email: `zerohr_${testTimestamp}@hospital.com`,
            password: passwordHash,
            role: "employee",
            hospitalId: hospitalA._id,
            status: "active",
            modules: ["core", "hrms"],
            permissions: [PERMISSIONS.EMPLOYEE_VIEW], // Has HRMS, but NO leave permissions
        });
        const zeroHREmp = await Employee.create({
            employeeId: `EMP_ZEROHR_${testTimestamp}`,
            firstName: "Zero",
            lastName: "HR",
            email: `zerohr_${testTimestamp}@hospital.com`,
            positionId: posHR._id,
            hospitalId: hospitalA._id,
            userId: zeroHRUser._id,
            employmentStatus: "ACTIVE",
            createdBy: adminA._id,
        });
        zeroHRUser.employeeId = zeroHREmp._id;
        await zeroHRUser.save();
        const zeroHRToken = generateToken({ id: zeroHRUser._id.toString(), role: "employee", hospitalId: hospitalA._id });

        // Test 20: Fresh normal employee with ZERO manual permissions has default self-service access
        {
            // Can apply own leave
            const applyRes = await request("/api/v1/hrms/leaves", {
                method: "POST",
                headers: { Authorization: `Bearer ${zeroPermsToken}` },
                body: { leaveType: "CASUAL", startDate: futureDate(40), endDate: futureDate(41), reason: "Self-service test" },
            });
            assert.strictEqual(applyRes.status, 201, `Expected 201 on POST /leaves for fresh employee, got ${applyRes.status}`);
            const freshLeaveId = applyRes.body.data.leave._id;

            // Can view own leaves
            const myRes = await request("/api/v1/hrms/leaves/my", {
                headers: { Authorization: `Bearer ${zeroPermsToken}` },
            });
            assert.strictEqual(myRes.status, 200, `Expected 200 on GET /leaves/my for fresh employee, got ${myRes.status}`);
            assert(myRes.body.data.leaves.length >= 1);

            // Can cancel own pending leave
            const cancelRes = await request(`/api/v1/hrms/leaves/${freshLeaveId}/cancel`, {
                method: "PATCH",
                headers: { Authorization: `Bearer ${zeroPermsToken}` },
            });
            assert.strictEqual(cancelRes.status, 200, `Expected 200 on PATCH /cancel for own leave, got ${cancelRes.status}`);
            assert.strictEqual(cancelRes.body.data.leave.status, "cancelled");

            console.log("  ✓ 20. Fresh normal employee with 0 manual permissions can apply, view own, and cancel own leave (Default Self-Service)");
        }

        // Test 21: HR Manager without management permissions can apply/view own leave but cannot approve others
        {
            // HR Manager can apply own leave
            const hrApplyRes = await request("/api/v1/hrms/leaves", {
                method: "POST",
                headers: { Authorization: `Bearer ${zeroHRToken}` },
                body: { leaveType: "CASUAL", startDate: futureDate(45), endDate: futureDate(46), reason: "HR self apply" },
            });
            assert.strictEqual(hrApplyRes.status, 201, "HR Manager can apply for own leave");

            // HR Manager can view own leaves
            const hrMyRes = await request("/api/v1/hrms/leaves/my", {
                headers: { Authorization: `Bearer ${zeroHRToken}` },
            });
            assert.strictEqual(hrMyRes.status, 200, "HR Manager can view own leaves");

            // HR Manager without leave.view cannot view workforce leaves
            const hrListRes = await request("/api/v1/hrms/leaves", {
                headers: { Authorization: `Bearer ${zeroHRToken}` },
            });
            assert.strictEqual(hrListRes.status, 403, "Expected 403 for HR Manager without leave.view");

            // HR Manager without leave.approve cannot approve other employee's leave
            const hrApproveRes = await request(`/api/v1/hrms/leaves/${leave1Id}/approve`, {
                method: "PATCH",
                headers: { Authorization: `Bearer ${zeroHRToken}` },
            });
            assert.strictEqual(hrApproveRes.status, 403, "Expected 403 for HR Manager without leave.approve");

            console.log("  ✓ 21. HR Manager without management permissions can apply/view own leave but cannot approve others (Position alone does not grant management permissions)");
        }

        // Test 22: Fresh normal employee cannot view workforce leaves or stats without leave.view
        {
            const listRes = await request("/api/v1/hrms/leaves", {
                headers: { Authorization: `Bearer ${zeroPermsToken}` },
            });
            assert.strictEqual(listRes.status, 403, "Expected 403 on GET /leaves for ungranted user");

            const statsRes = await request("/api/v1/hrms/leaves/stats", {
                headers: { Authorization: `Bearer ${zeroPermsToken}` },
            });
            assert.strictEqual(statsRes.status, 403, "Expected 403 on GET /leaves/stats for ungranted user");

            console.log("  ✓ 22. Fresh normal employee cannot view workforce leaves or stats unless granted (403 Forbidden)");
        }

        // Test 23: Fresh normal employee cannot approve or reject another employee's leave
        {
            const approveRes = await request(`/api/v1/hrms/leaves/${leave1Id}/approve`, {
                method: "PATCH",
                headers: { Authorization: `Bearer ${zeroPermsToken}` },
            });
            assert.strictEqual(approveRes.status, 403, "Expected 403 on PATCH /approve for employee without leave.approve");

            const rejectRes = await request(`/api/v1/hrms/leaves/${leave1Id}/reject`, {
                method: "PATCH",
                headers: { Authorization: `Bearer ${zeroPermsToken}` },
                body: { rejectionReason: "Unauthorized attempt" },
            });
            assert.strictEqual(rejectRes.status, 403, "Expected 403 on PATCH /reject for employee without leave.approve");

            console.log("  ✓ 23. Fresh normal employee cannot approve or reject another employee's leave (403 Forbidden)");
        }

        // Test 24: Admin can grant leave.view / leave.approve / leave.manage via Access Management
        {
            const grantRes = await request(`/api/v1/access-management/${zeroHRUser._id}`, {
                method: "PATCH",
                headers: { Authorization: `Bearer ${adminAToken}` },
                body: {
                    permissions: [PERMISSIONS.EMPLOYEE_VIEW, PERMISSIONS.LEAVE_VIEW, PERMISSIONS.LEAVE_APPROVE],
                    modules: ["core", "hrms"],
                },
            });
            assert.strictEqual(grantRes.status, 200, "Admin can grant leave permissions via Access Management");
            assert(grantRes.body.data.permissions.includes(PERMISSIONS.LEAVE_APPROVE));
            assert(grantRes.body.data.permissions.includes(PERMISSIONS.LEAVE_VIEW));

            console.log("  ✓ 24. Admin can grant leave.view / leave.approve / leave.manage via Access Management");
        }

        // Test 25: After granting approval permission, the employee can approve/reject other employees' pending leave
        {
            // Staff applies for a new pending leave
            const staffNewLeaveRes = await request("/api/v1/hrms/leaves", {
                method: "POST",
                headers: { Authorization: `Bearer ${staffToken}` },
                body: { leaveType: "CASUAL", startDate: futureDate(48), endDate: futureDate(49), reason: "Approval grant verification" },
            });
            assert.strictEqual(staffNewLeaveRes.status, 201);
            const staffPendingLeaveId = staffNewLeaveRes.body.data.leave._id;

            // Granted HR can now view workforce leaves
            const hrListRes = await request("/api/v1/hrms/leaves", {
                headers: { Authorization: `Bearer ${zeroHRToken}` },
            });
            assert.strictEqual(hrListRes.status, 200, "HR with granted leave.view can view workforce leaves");

            // Granted HR can now approve other employee's pending leave
            const hrApproveRes = await request(`/api/v1/hrms/leaves/${staffPendingLeaveId}/approve`, {
                method: "PATCH",
                headers: { Authorization: `Bearer ${zeroHRToken}` },
            });
            assert.strictEqual(hrApproveRes.status, 200, "HR with granted leave.approve can approve other employee's leave");
            assert.strictEqual(hrApproveRes.body.data.leave.status, "approved");

            console.log("  ✓ 25. After granting approval permission, the employee can view workforce leaves and approve other employees' pending leave");
        }

        // Test 26: User with ONLY leave.manage inherits workforce view, approve, and broad management
        {
            const manageUser = await User.create({
                name: `Manager User ${testTimestamp}`,
                email: `manuser_${testTimestamp}@hospital.com`,
                password: passwordHash,
                role: "employee",
                hospitalId: hospitalA._id,
                status: "active",
                modules: ["core", "hrms"],
                permissions: [PERMISSIONS.LEAVE_MANAGE],
            });
            const manageEmp = await Employee.create({
                employeeId: `EMP_MGR_${testTimestamp}`,
                firstName: "Manage",
                lastName: "User",
                email: `manuser_${testTimestamp}@hospital.com`,
                positionId: posNurse._id,
                hospitalId: hospitalA._id,
                userId: manageUser._id,
                employmentStatus: "ACTIVE",
                createdBy: adminA._id,
            });
            manageUser.employeeId = manageEmp._id;
            await manageUser.save();
            const manageToken = generateToken({ id: manageUser._id.toString(), role: "employee", hospitalId: hospitalA._id });

            // Inherits apply
            const appRes = await request("/api/v1/hrms/leaves", {
                method: "POST",
                headers: { Authorization: `Bearer ${manageToken}` },
                body: { leaveType: "CASUAL", startDate: futureDate(52), endDate: futureDate(53), reason: "Manage apply" },
            });
            assert.strictEqual(appRes.status, 201);

            // Inherits view_own
            const myRes = await request("/api/v1/hrms/leaves/my", {
                headers: { Authorization: `Bearer ${manageToken}` },
            });
            assert.strictEqual(myRes.status, 200);

            // Inherits view (workforce list)
            const listRes = await request("/api/v1/hrms/leaves", {
                headers: { Authorization: `Bearer ${manageToken}` },
            });
            assert.strictEqual(listRes.status, 200);

            // Inherits approve (for other employee's leave)
            const staffNewLeave = await request("/api/v1/hrms/leaves", {
                method: "POST",
                headers: { Authorization: `Bearer ${staffToken}` },
                body: { leaveType: "SICK", startDate: futureDate(55), endDate: futureDate(56), reason: "Sick" },
            });
            const staffLeaveId = staffNewLeave.body.data.leave._id;

            const aprRes = await request(`/api/v1/hrms/leaves/${staffLeaveId}/approve`, {
                method: "PATCH",
                headers: { Authorization: `Bearer ${manageToken}` },
            });
            assert.strictEqual(aprRes.status, 200);
            assert.strictEqual(aprRes.body.data.leave.status, "approved");

            console.log("  ✓ 26. User with leave.manage has full workforce view, approve, and cancellation management");
        }

        // Test 27: Direct API requests strictly enforce the leave permission model
        {
            // Direct attempt by unprivileged user to approve
            const directApprove = await request(`/api/v1/hrms/leaves/${leave1Id}/approve`, {
                method: "PATCH",
                headers: { Authorization: `Bearer ${zeroPermsToken}` },
            });
            assert.strictEqual(directApprove.status, 403);

            // Direct attempt to read single leave of another employee
            const directSingle = await request(`/api/v1/hrms/leaves/${leave1Id}`, {
                headers: { Authorization: `Bearer ${zeroPermsToken}` },
            });
            assert.strictEqual(directSingle.status, 403);

            console.log("  ✓ 27. Direct API requests enforce identical leave authorization rules");
        }

        // Test 28: Half-day leave application (0.5 day)
        {
            const halfDate = futureDate(110);
            const halfDayRes = await request("/api/v1/hrms/leaves", {
                method: "POST",
                headers: { Authorization: `Bearer ${staffToken}` },
                body: {
                    leaveType: "CASUAL",
                    startDate: halfDate,
                    endDate: halfDate,
                    isHalfDay: true,
                    halfDaySession: "FIRST_HALF",
                    reason: "Half day morning",
                },
            });
            assert.strictEqual(halfDayRes.status, 201);
            assert.strictEqual(halfDayRes.body.data.leave.totalDays, 0.5);
            assert.strictEqual(halfDayRes.body.data.leave.isHalfDay, true);
            assert.strictEqual(halfDayRes.body.data.leave.halfDaySession, "FIRST_HALF");

            console.log("  ✓ 28. Employee can apply for 0.5 Half-Day leave");
        }

        // Test 29: Multi-day 2.5 days leave application
        {
            const multiDayRes = await request("/api/v1/hrms/leaves", {
                method: "POST",
                headers: { Authorization: `Bearer ${staffToken}` },
                body: {
                    leaveType: "CASUAL",
                    startDate: futureDate(115),
                    endDate: futureDate(117),
                    isHalfDay: true,
                    halfDaySession: "SECOND_HALF",
                    reason: "2.5 days leave with half day end",
                },
            });
            assert.strictEqual(multiDayRes.status, 201);
            assert.strictEqual(multiDayRes.body.data.leave.totalDays, 2.5);

            console.log("  ✓ 29. Employee can apply for 2.5 multi-day partial leave");
        }

        // Test 30: Normal employee without leave.view_workforce cannot access workforce "Who's On Leave"
        {
            const workforceRes = await request("/api/v1/hrms/leaves", {
                headers: { Authorization: `Bearer ${staffToken}` },
            });
            assert.strictEqual(workforceRes.status, 403);
            console.log("  ✓ 30. Normal employee without leave.view_workforce cannot access workforce leaves");
        }

        // Test 31: Admin grants leave.view_workforce to employee -> employee can access workforce leave view
        {
            const grantRes = await request(`/api/v1/access-management/${staffUserId}`, {
                method: "PATCH",
                headers: { Authorization: `Bearer ${adminAToken}` },
                body: {
                    permissions: ["leave.view_workforce"],
                    modules: ["hrms"],
                },
            });
            assert.strictEqual(grantRes.status, 200);

            // Now employee with updated permissions can access workforce leaves
            const updatedStaffToken = generateToken({
                id: staffUserId,
                role: "employee",
                hospitalId: hospitalA._id,
                permissions: ["leave.view_workforce"],
            });

            const workforceResWithPerm = await request("/api/v1/hrms/leaves", {
                headers: { Authorization: `Bearer ${updatedStaffToken}` },
            });
            assert.strictEqual(workforceResWithPerm.status, 200);
            assert.ok(Array.isArray(workforceResWithPerm.body.data.leaves));
            console.log("  ✓ 31. Admin can grant leave.view_workforce and employee gains workforce leave access");
        }

        // Test 32: Hospital isolation remains enforced when employee has leave.view_workforce
        {
            const updatedStaffToken = generateToken({
                id: staffUserId,
                role: "employee",
                hospitalId: hospitalA._id,
                permissions: ["leave.view_workforce"],
            });

            const workforceRes = await request("/api/v1/hrms/leaves", {
                headers: { Authorization: `Bearer ${updatedStaffToken}` },
            });
            assert.strictEqual(workforceRes.status, 200);

            // Ensure no leaves from Hospital B are returned
            const hospitalBLeaves = workforceRes.body.data.leaves.filter(
                (l) => String(l.hospitalId) === String(hospitalB._id)
            );
            assert.strictEqual(hospitalBLeaves.length, 0);
            console.log("  ✓ 32. Hospital isolation enforced for workforce leave view");
        }

        // Test 33: Admin revokes leave.view_workforce -> employee loses workforce leave access
        {
            const revokeRes = await request(`/api/v1/access-management/${staffUserId}`, {
                method: "PATCH",
                headers: { Authorization: `Bearer ${adminAToken}` },
                body: {
                    permissions: [],
                    modules: ["hrms"],
                },
            });
            assert.strictEqual(revokeRes.status, 200);

            const revokedStaffToken = generateToken({
                id: staffUserId,
                role: "employee",
                hospitalId: hospitalA._id,
                permissions: [],
            });

            const workforceResRevoked = await request("/api/v1/hrms/leaves", {
                headers: { Authorization: `Bearer ${revokedStaffToken}` },
            });
            assert.strictEqual(workforceResRevoked.status, 403);
            console.log("  ✓ 33. Admin can revoke leave.view_workforce and employee loses workforce leave access");
        }

        // Test 34: Who's On Leave calendar rules (Approved only for everyone; Approved + Pending for Admin & workforce-permitted employees)
        {
            const peerApproved = await Leave.create({
                hospitalId: hospitalA._id,
                employeeId: hrEmployee._id,
                leaveType: "ANNUAL",
                startDate: new Date("2026-12-15T00:00:00.000Z"),
                endDate: new Date("2026-12-15T23:59:59.999Z"),
                totalDays: 1,
                reason: "HR confidential reason",
                status: "approved",
                appliedBy: hrEmployee.userId || adminA._id,
            });

            const peerPending = await Leave.create({
                hospitalId: hospitalA._id,
                employeeId: hrEmployee._id,
                leaveType: "SICK",
                startDate: new Date("2026-12-16T00:00:00.000Z"),
                endDate: new Date("2026-12-16T23:59:59.999Z"),
                totalDays: 1,
                reason: "HR pending secret",
                status: "pending",
                appliedBy: hrEmployee.userId || adminA._id,
            });

            const peerRejected = await Leave.create({
                hospitalId: hospitalA._id,
                employeeId: hrEmployee._id,
                leaveType: "CASUAL",
                startDate: new Date("2026-12-18T00:00:00.000Z"),
                endDate: new Date("2026-12-18T23:59:59.999Z"),
                totalDays: 1,
                reason: "HR rejected leave",
                status: "rejected",
                rejectionReason: "Staff shortage",
                appliedBy: hrEmployee.userId || adminA._id,
            });

            const ownApproved = await Leave.create({
                hospitalId: hospitalA._id,
                employeeId: staffEmployee._id,
                leaveType: "ANNUAL",
                startDate: new Date("2026-12-19T00:00:00.000Z"),
                endDate: new Date("2026-12-19T23:59:59.999Z"),
                totalDays: 1,
                reason: "My own approved leave",
                status: "approved",
                appliedBy: staffUser._id,
            });

            const ownPending = await Leave.create({
                hospitalId: hospitalA._id,
                employeeId: staffEmployee._id,
                leaveType: "CASUAL",
                startDate: new Date("2026-12-17T00:00:00.000Z"),
                endDate: new Date("2026-12-17T23:59:59.999Z"),
                totalDays: 1,
                reason: "My own pending leave",
                status: "pending",
                appliedBy: staffUser._id,
            });

            // Scenario A: Normal employee without workforce permission sees Approved leaves only
            const normalStaffToken = generateToken({
                id: staffUserId,
                role: "employee",
                hospitalId: hospitalA._id,
                permissions: [],
            });

            const calRes = await request("/api/v1/hrms/leaves/calendar?limit=100", {
                headers: { Authorization: `Bearer ${normalStaffToken}` },
            });
            assert.strictEqual(calRes.status, 200, `Expected 200 OK for calendar, got ${calRes.status}: ${JSON.stringify(calRes.body)}`);
            assert.strictEqual(calRes.body.data.data, undefined, "Calendar response should not duplicate data.data");
            assert.ok(calRes.body.data.pagination && typeof calRes.body.data.pagination === "object", "Calendar response should include pagination");
            const calLeaves = calRes.body.data.leaves;
            const ids = calLeaves.map((l) => String(l._id));

            assert.ok(ids.includes(String(peerApproved._id)), "Calendar must include colleague approved leave");
            assert.ok(ids.includes(String(ownApproved._id)), "Calendar must include employee own approved leave");
            assert.ok(!ids.includes(String(peerPending._id)), "Calendar must NOT include colleague pending leave for normal employee");
            assert.ok(!ids.includes(String(ownPending._id)), "Calendar must NOT include pending leave for normal employee");
            assert.ok(!ids.includes(String(peerRejected._id)), "Calendar must NOT include rejected leave");

            const returnedPeer = calLeaves.find((l) => String(l._id) === String(peerApproved._id));
            assert.strictEqual(returnedPeer.reason, undefined, "Colleague private leave reason must be stripped");

            const returnedOwn = calLeaves.find((l) => String(l._id) === String(ownApproved._id));
            assert.strictEqual(returnedOwn.reason, "My own approved leave", "Own approved leave keeps full details");

            const hospitalBLeaves = calLeaves.filter((l) => String(l.hospitalId) === String(hospitalB._id));
            assert.strictEqual(hospitalBLeaves.length, 0);

            // Scenario B: Admin & permitted employee see Approved + Pending leaves (and never rejected)
            const grantCalPermRes = await request(`/api/v1/access-management/${staffUserId}`, {
                method: "PATCH",
                headers: { Authorization: `Bearer ${adminAToken}` },
                body: {
                    permissions: [PERMISSIONS.LEAVE_VIEW_WORKFORCE],
                    modules: ["hrms"],
                },
            });
            assert.strictEqual(grantCalPermRes.status, 200);

            for (const token of [adminAToken, staffToken, hrToken]) {
                const mgrCalRes = await request("/api/v1/hrms/leaves/calendar?limit=100", {
                    headers: { Authorization: `Bearer ${token}` },
                });
                assert.strictEqual(mgrCalRes.status, 200);
                const mgrIds = mgrCalRes.body.data.leaves.map((l) => String(l._id));
                assert.ok(mgrIds.includes(String(peerApproved._id)), "Admin/permitted calendar includes approved leaves");
                assert.ok(mgrIds.includes(String(peerPending._id)), "Admin/permitted calendar includes colleague pending leaves");
                assert.ok(mgrIds.includes(String(ownPending._id)), "Admin/permitted calendar includes own pending leaves");
                assert.ok(!mgrIds.includes(String(peerRejected._id)), "Admin/permitted calendar must NOT include rejected leaves");
            }

            console.log("  ✓ 34. Who's On Leave enforces Approved-only for everyone and Approved+Pending for Admin/permitted users (never rejected)");
        }

        // Test 35: Who's On Leave visibility consistency for employees with only apply/approve permissions
        {
            const applyOnlyUser = await User.create({
                name: `Apply Only ${testTimestamp}`,
                email: `applyonly_${testTimestamp}@hospital.com`,
                password: passwordHash,
                role: "employee",
                hospitalId: hospitalA._id,
                status: "active",
                modules: ["core", "hrms"],
                permissions: [PERMISSIONS.LEAVE_APPLY],
            });
            const applyOnlyToken = generateToken({ id: applyOnlyUser._id.toString(), role: "employee", hospitalId: hospitalA._id });

            const calRes = await request("/api/v1/hrms/leaves/calendar?limit=50", {
                headers: { Authorization: `Bearer ${applyOnlyToken}` },
            });
            assert.strictEqual(calRes.status, 200, "Every authenticated hospital HRMS user can access Who's On Leave");
            console.log("  ✓ 35. Who's On Leave accessible to any authenticated hospital HRMS user");
        }

        // Test 36: Calendar month/year & date-range filtering + invalid range rejection
        {
            const decLeave = await Leave.create({
                hospitalId: hospitalA._id,
                employeeId: hrEmployee._id,
                leaveType: "ANNUAL",
                startDate: new Date("2027-03-10T00:00:00.000Z"),
                endDate: new Date("2027-03-12T23:59:59.999Z"),
                totalDays: 3,
                reason: "March leave",
                status: "approved",
                appliedBy: hrEmployee.userId || adminA._id,
            });
            const aprLeave = await Leave.create({
                hospitalId: hospitalA._id,
                employeeId: hrEmployee._id,
                leaveType: "CASUAL",
                startDate: new Date("2027-04-05T00:00:00.000Z"),
                endDate: new Date("2027-04-05T23:59:59.999Z"),
                totalDays: 1,
                reason: "April leave",
                status: "approved",
                appliedBy: hrEmployee.userId || adminA._id,
            });

            const marRes = await request("/api/v1/hrms/leaves/calendar?month=3&year=2027", {
                headers: { Authorization: `Bearer ${adminAToken}` },
            });
            assert.strictEqual(marRes.status, 200);
            const marIds = marRes.body.data.leaves.map((l) => String(l._id));
            assert.ok(marIds.includes(String(decLeave._id)), "March filter includes March leave");
            assert.ok(!marIds.includes(String(aprLeave._id)), "March filter excludes April leave");

            const badMonthRes = await request("/api/v1/hrms/leaves/calendar?month=13&year=2027", {
                headers: { Authorization: `Bearer ${adminAToken}` },
            });
            assert.strictEqual(badMonthRes.status, 400);

            const badRangeRes = await request("/api/v1/hrms/leaves/calendar?startDate=2027-04-10&endDate=2027-04-01", {
                headers: { Authorization: `Bearer ${adminAToken}` },
            });
            assert.strictEqual(badRangeRes.status, 400);
            console.log("  ✓ 36. Calendar month/year and date-range filtering enforces boundaries and validates params");
        }

        // Test 37: Server-authoritative leave-day calculation ignores spoofed client totalDays & stray halfDaySession
        {
            const spoofRes = await request("/api/v1/hrms/leaves", {
                method: "POST",
                headers: { Authorization: `Bearer ${staffToken}` },
                body: {
                    leaveType: "CASUAL",
                    startDate: futureDate(60),
                    endDate: futureDate(62),
                    isHalfDay: false,
                    halfDaySession: "SECOND_HALF",
                    totalDays: 0.5, // Client spoof attempt on a 3-day full-day request
                    reason: "Server calculation check",
                },
            });
            assert.strictEqual(spoofRes.status, 201);
            assert.strictEqual(spoofRes.body.data.leave.totalDays, 3, "Server must calculate 3 days, ignoring client totalDays");
            assert.strictEqual(spoofRes.body.data.leave.halfDaySession, null, "halfDaySession must be null when isHalfDay=false");
            console.log("  ✓ 37. Server-side leave-day calculation overrides tampered client totalDays");
        }

        // Test 38: Coworker data privacy strips email, userId, reason, and appliedBy on Who's On Leave
        {
            await request(`/api/v1/access-management/${staffUserId}`, {
                method: "PATCH",
                headers: { Authorization: `Bearer ${adminAToken}` },
                body: { permissions: [], modules: ["hrms"] },
            });

            const privacyRes = await request("/api/v1/hrms/leaves/calendar?month=3&year=2027", {
                headers: { Authorization: `Bearer ${staffToken}` },
            });
            assert.strictEqual(privacyRes.status, 200);
            const peerItem = privacyRes.body.data.leaves.find(
                (l) => String(l.employeeId?._id || l.employeeId) === String(hrEmployee._id)
            );
            assert.ok(peerItem, "Expected coworker approved leave in March 2027");
            assert.strictEqual(peerItem.reason, undefined);
            assert.strictEqual(peerItem.appliedBy, undefined);
            assert.strictEqual(peerItem.employeeId.email, undefined, "Coworker email must be stripped on Who's On Leave");
            assert.strictEqual(peerItem.employeeId.userId, undefined, "Coworker userId must be stripped on Who's On Leave");
            assert.ok(peerItem.employeeId.firstName, "Safe display name fields remain");
            console.log("  ✓ 38. Coworker email, userId, reason, and appliedBy are stripped on Who's On Leave");
        }

        // Test 39: Backend date validation, past start date rejection, and hospital timezone handling
        {
            // Past start date rejected
            const pastRes = await request("/api/v1/hrms/leaves", {
                method: "POST",
                headers: { Authorization: `Bearer ${staffToken}` },
                body: {
                    leaveType: "CASUAL",
                    startDate: futureDate(-2),
                    endDate: futureDate(-1),
                    reason: "Backdated leave attempt",
                },
            });
            assert.strictEqual(pastRes.status, 400, "Past startDate must be rejected with 400");

            // Impossible calendar date rejected (Feb 30)
            const invalidDateRes = await request("/api/v1/hrms/leaves", {
                method: "POST",
                headers: { Authorization: `Bearer ${staffToken}` },
                body: {
                    leaveType: "CASUAL",
                    startDate: "2027-02-30",
                    endDate: "2027-02-30",
                    reason: "Invalid calendar date",
                },
            });
            assert.strictEqual(invalidDateRes.status, 400, "Impossible calendar date 2027-02-30 must return 400");

            // Invalid halfDaySession rejected
            const badSessionRes = await request("/api/v1/hrms/leaves", {
                method: "POST",
                headers: { Authorization: `Bearer ${staffToken}` },
                body: {
                    leaveType: "CASUAL",
                    startDate: futureDate(70),
                    endDate: futureDate(70),
                    isHalfDay: true,
                    halfDaySession: "NIGHT_SHIFT",
                    reason: "Invalid session",
                },
            });
            assert.strictEqual(badSessionRes.status, 400, "Invalid halfDaySession must return 400");

            // Timestamp resolved in Asia/Kolkata hospital timezone (2030-06-15T20:30:00.000Z == 2030-06-16 02:00 IST)
            const tzRes = await request("/api/v1/hrms/leaves", {
                method: "POST",
                headers: { Authorization: `Bearer ${staffToken}` },
                body: {
                    leaveType: "CASUAL",
                    startDate: "2030-06-15T20:30:00.000Z",
                    endDate: "2030-06-15T20:30:00.000Z",
                    reason: "Hospital timezone date check",
                },
            });
            assert.strictEqual(tzRes.status, 201);
            assert.strictEqual(new Date(tzRes.body.data.leave.startDate).toISOString().split("T")[0], "2030-06-16");
            console.log("  ✓ 39. Backend rejects past/impossible dates, bad sessions, and resolves hospital timezone");
        }

        // Test 40: Leave balance endpoint is completely removed
        {
            const removedRes = await request("/api/v1/hrms/leaves/balance", {
                headers: { Authorization: `Bearer ${staffToken}` },
            });
            assert.strictEqual(removedRes.status, 400, "Removed /balance route falls through to /:id ObjectId validation (400)");
            console.log("  ✓ 40. Leave balance route (/leaves/balance) is completely removed");
        }

        // Test 41: Month & Year overlap filtering on /leaves/my and /leaves
        {
            const novLeave = await Leave.create({
                hospitalId: hospitalA._id,
                employeeId: staffEmployee._id,
                leaveType: "CASUAL",
                startDate: new Date("2028-11-10T00:00:00.000Z"),
                endDate: new Date("2028-11-12T23:59:59.999Z"),
                totalDays: 3,
                reason: "November 2028 leave",
                status: "pending",
                appliedBy: staffEmployee.userId || adminA._id,
            });
            const decLeave = await Leave.create({
                hospitalId: hospitalA._id,
                employeeId: staffEmployee._id,
                leaveType: "SICK",
                startDate: new Date("2028-12-05T00:00:00.000Z"),
                endDate: new Date("2028-12-06T23:59:59.999Z"),
                totalDays: 2,
                reason: "December 2028 leave",
                status: "approved",
                appliedBy: staffEmployee.userId || adminA._id,
            });

            const myNovRes = await request("/api/v1/hrms/leaves/my?month=11&year=2028&limit=50", {
                headers: { Authorization: `Bearer ${staffToken}` },
            });
            assert.strictEqual(myNovRes.status, 200);
            const myNovIds = myNovRes.body.data.leaves.map((l) => String(l._id));
            assert.ok(myNovIds.includes(String(novLeave._id)), "My leaves month=11&year=2028 includes November leave");
            assert.ok(!myNovIds.includes(String(decLeave._id)), "My leaves month=11&year=2028 excludes December leave");

            const myYearOnlyRes = await request("/api/v1/hrms/leaves/my?year=2028&limit=50", {
                headers: { Authorization: `Bearer ${staffToken}` },
            });
            assert.strictEqual(myYearOnlyRes.status, 200);
            const myYearIds = myYearOnlyRes.body.data.leaves.map((l) => String(l._id));
            assert.ok(myYearIds.includes(String(novLeave._id)) && myYearIds.includes(String(decLeave._id)), "Year-only filter includes all 2028 leaves");

            const wfNovRes = await request("/api/v1/hrms/leaves?month=11&year=2028&limit=50", {
                headers: { Authorization: `Bearer ${adminAToken}` },
            });
            assert.strictEqual(wfNovRes.status, 200);
            const wfNovIds = wfNovRes.body.data.leaves.map((l) => String(l._id));
            assert.ok(wfNovIds.includes(String(novLeave._id)), "Hospital leaves month=11&year=2028 includes November leave");
            assert.ok(!wfNovIds.includes(String(decLeave._id)), "Hospital leaves month=11&year=2028 excludes December leave");

            const badMonthRes = await request("/api/v1/hrms/leaves/my?month=13&year=2028", {
                headers: { Authorization: `Bearer ${staffToken}` },
            });
            assert.strictEqual(badMonthRes.status, 400, "Invalid month parameter must return 400 Bad Request");

            const statsNovRes = await request("/api/v1/hrms/leaves/stats?month=11&year=2028", {
                headers: { Authorization: `Bearer ${adminAToken}` },
            });
            assert.strictEqual(statsNovRes.status, 200);
            assert.strictEqual(statsNovRes.body.data.stats.pending, 1, "Leave stats month=11&year=2028 counts November pending leave");
            assert.strictEqual(statsNovRes.body.data.stats.approved, 0, "Leave stats month=11&year=2028 excludes December approved leave");
            console.log("  ✓ 41. My leaves, hospital leaves & stats filter accurately by month/year overlap and validate params");
        }

        // Test 42: Negative-UTC timezone (America/New_York) DOJ/LWD boundary & timestamp ordering
        {
            const usCreatorId = new mongoose.Types.ObjectId();
            const usHospital = await Hospital.create({
                name: `US Hospital ${testTimestamp}`,
                code: `HUS_${testTimestamp}`,
                contactEmail: `us_${testTimestamp}@hospital.com`,
                contactPhone: "9876543299",
                timezone: "America/New_York",
                createdBy: usCreatorId,
            });
            const usPos = await Position.create({
                name: "US Nurse",
                code: `USN_${testTimestamp}`,
                hospitalId: usHospital._id,
                status: "active",
            });
            const usUser = await User.create({
                name: `US Staff ${testTimestamp}`,
                email: `usstaff_${testTimestamp}@hospital.com`,
                password: passwordHash,
                role: "employee",
                hospitalId: usHospital._id,
                status: "active",
                modules: ["core", "hrms"],
                permissions: [],
            });
            const usEmp = await Employee.create({
                employeeId: `EMP_US_${testTimestamp}`,
                firstName: "Grace",
                lastName: "West",
                email: `usstaff_${testTimestamp}@hospital.com`,
                positionId: usPos._id,
                hospitalId: usHospital._id,
                userId: usUser._id,
                employmentStatus: "ACTIVE",
                dateOfJoining: new Date("2026-06-15T00:00:00.000Z"),
                lastWorkingDay: new Date("2028-06-20T00:00:00.000Z"),
                createdBy: usCreatorId,
            });
            usUser.employeeId = usEmp._id;
            await usUser.save();
            const usToken = generateToken({ id: usUser._id.toString(), role: "employee", hospitalId: usHospital._id });

            const usAdmin = await User.create({
                _id: usCreatorId,
                name: `US Admin ${testTimestamp}`,
                email: `usadmin_${testTimestamp}@hospital.com`,
                password: passwordHash,
                role: "admin",
                hospitalId: usHospital._id,
                status: "active",
                modules: ["core", "hrms"],
                permissions: [],
            });
            const usAdminToken = generateToken({ id: usAdmin._id.toString(), role: "admin", hospitalId: usHospital._id });

            const lwdLeaveRes = await request("/api/v1/hrms/leaves", {
                method: "POST",
                headers: { Authorization: `Bearer ${usToken}` },
                body: {
                    leaveType: "CASUAL",
                    startDate: "2028-06-20",
                    endDate: "2028-06-20",
                    reason: "On exact LWD in negative UTC TZ",
                },
            });
            assert.strictEqual(lwdLeaveRes.status, 201, `Should allow applying on exact LWD in America/New_York. Got: ${lwdLeaveRes.status} (${JSON.stringify(lwdLeaveRes.body)})`);

            const afterLwdRes = await request("/api/v1/hrms/leaves", {
                method: "POST",
                headers: { Authorization: `Bearer ${usToken}` },
                body: {
                    leaveType: "CASUAL",
                    startDate: "2028-06-21",
                    endDate: "2028-06-21",
                    reason: "Day after LWD",
                },
            });
            assert.strictEqual(afterLwdRes.status, 400, "Day after LWD must be blocked");

            const futureDojEmp = await Employee.create({
                employeeId: `EMP_USF_${testTimestamp}`,
                firstName: "Future",
                lastName: "Joiner",
                email: `usfuture_${testTimestamp}@hospital.com`,
                positionId: usPos._id,
                hospitalId: usHospital._id,
                employmentStatus: "ACTIVE",
                dateOfJoining: new Date("2028-06-15T00:00:00.000Z"),
                createdBy: usCreatorId,
            });
            const beforeDojRes = await request("/api/v1/hrms/leaves", {
                method: "POST",
                headers: { Authorization: `Bearer ${usAdminToken}` },
                body: {
                    employeeId: futureDojEmp._id.toString(),
                    leaveType: "CASUAL",
                    startDate: "2028-06-14",
                    endDate: "2028-06-14",
                    reason: "Before DOJ",
                },
            });
            assert.strictEqual(beforeDojRes.status, 400, "Before DOJ must be blocked");

            const exactDojRes = await request("/api/v1/hrms/leaves", {
                method: "POST",
                headers: { Authorization: `Bearer ${usAdminToken}` },
                body: {
                    employeeId: futureDojEmp._id.toString(),
                    leaveType: "CASUAL",
                    startDate: "2028-06-15",
                    endDate: "2028-06-15",
                    reason: "On exact DOJ in America/New_York",
                },
            });
            assert.strictEqual(exactDojRes.status, 201, "On exact DOJ in America/New_York must be allowed");

            // 2028-06-19T02:00:00.000Z is 2028-06-18 22:00 EDT in America/New_York -> valid with endDate 2028-06-18
            const tzOrderRes = await request("/api/v1/hrms/leaves", {
                method: "POST",
                headers: { Authorization: `Bearer ${usToken}` },
                body: {
                    leaveType: "CASUAL",
                    startDate: "2028-06-19T02:00:00.000Z",
                    endDate: "2028-06-18",
                    reason: "EDT boundary ordering check",
                },
            });
            assert.strictEqual(tzOrderRes.status, 201, `EDT boundary timestamp should match 2028-06-18 cleanly. Got: ${tzOrderRes.status}`);
            console.log("  ✓ 42. Negative-UTC (America/New_York) DOJ/LWD boundaries and timestamp ordering enforced cleanly");
        }

        // Test 43: Invalid employeeId (400) & non-boolean isHalfDay coercion (400)
        {
            const badEmpRes = await request("/api/v1/hrms/leaves", {
                method: "POST",
                headers: { Authorization: `Bearer ${adminAToken}` },
                body: {
                    employeeId: "not-a-valid-object-id",
                    leaveType: "CASUAL",
                    startDate: futureDate(80),
                    endDate: futureDate(80),
                    reason: "Invalid employee ID test",
                },
            });
            assert.strictEqual(badEmpRes.status, 400, "Invalid employeeId must return 400 instead of 500");

            const badHalfRes = await request("/api/v1/hrms/leaves", {
                method: "POST",
                headers: { Authorization: `Bearer ${staffToken}` },
                body: {
                    leaveType: "CASUAL",
                    startDate: futureDate(80),
                    endDate: futureDate(80),
                    isHalfDay: "false",
                    reason: "String isHalfDay test",
                },
            });
            assert.strictEqual(badHalfRes.status, 400, "Non-boolean isHalfDay string must return 400");
            console.log("  ✓ 43. Invalid employeeId and string isHalfDay coercion rejected with 400");
        }

        // Test 44: Same-day split half-days (FIRST_HALF + SECOND_HALF allowed; duplicate session 409)
        {
            const splitDay = futureDate(85);
            const firstHalf = await request("/api/v1/hrms/leaves", {
                method: "POST",
                headers: { Authorization: `Bearer ${staffToken}` },
                body: {
                    leaveType: "CASUAL",
                    startDate: splitDay,
                    endDate: splitDay,
                    isHalfDay: true,
                    halfDaySession: "FIRST_HALF",
                    reason: "Morning errand",
                },
            });
            assert.strictEqual(firstHalf.status, 201);

            const secondHalf = await request("/api/v1/hrms/leaves", {
                method: "POST",
                headers: { Authorization: `Bearer ${staffToken}` },
                body: {
                    leaveType: "CASUAL",
                    startDate: splitDay,
                    endDate: splitDay,
                    isHalfDay: true,
                    halfDaySession: "SECOND_HALF",
                    reason: "Afternoon appointment",
                },
            });
            assert.strictEqual(secondHalf.status, 201, `Second half on same day should be allowed. Got: ${secondHalf.status}`);

            const dupFirstHalf = await request("/api/v1/hrms/leaves", {
                method: "POST",
                headers: { Authorization: `Bearer ${staffToken}` },
                body: {
                    leaveType: "CASUAL",
                    startDate: splitDay,
                    endDate: splitDay,
                    isHalfDay: true,
                    halfDaySession: "FIRST_HALF",
                    reason: "Duplicate morning session",
                },
            });
            assert.strictEqual(dupFirstHalf.status, 409, "Duplicate FIRST_HALF on same day must return 409");
            console.log("  ✓ 44. Same-day split FIRST_HALF + SECOND_HALF allowed while duplicate session rejected (409)");
        }

        // Test 45: Future approved leave cancellation, started approved leave blocked, and stats.cancelled count
        {
            const futureAppRes = await request("/api/v1/hrms/leaves", {
                method: "POST",
                headers: { Authorization: `Bearer ${staffToken}` },
                body: {
                    leaveType: "CASUAL",
                    startDate: futureDate(90),
                    endDate: futureDate(91),
                    reason: "Cancel after approval test",
                },
            });
            assert.strictEqual(futureAppRes.status, 201);
            const futureAppId = futureAppRes.body.data.leave._id;

            const approveRes = await request(`/api/v1/hrms/leaves/${futureAppId}/approve`, {
                method: "PATCH",
                headers: { Authorization: `Bearer ${adminAToken}` },
            });
            assert.strictEqual(approveRes.status, 200);

            const cancelFutureAppRes = await request(`/api/v1/hrms/leaves/${futureAppId}/cancel`, {
                method: "PATCH",
                headers: { Authorization: `Bearer ${staffToken}` },
            });
            assert.strictEqual(cancelFutureAppRes.status, 200, "Future approved leave should be cancellable by owner");
            assert.strictEqual(cancelFutureAppRes.body.data.leave.status, "cancelled");

            const pastStartedLeave = await Leave.create({
                hospitalId: hospitalA._id,
                employeeId: staffEmployee._id,
                leaveType: "CASUAL",
                startDate: new Date("2025-01-05T00:00:00.000Z"),
                endDate: new Date("2025-01-06T23:59:59.999Z"),
                totalDays: 2,
                reason: "Already started approved leave",
                status: "approved",
                appliedBy: staffEmployee.userId || adminA._id,
            });
            const cancelStartedRes = await request(`/api/v1/hrms/leaves/${pastStartedLeave._id}/cancel`, {
                method: "PATCH",
                headers: { Authorization: `Bearer ${adminAToken}` },
            });
            assert.strictEqual(cancelStartedRes.status, 400, "Started approved leave must NOT be cancellable");

            const statsWithCancelledRes = await request("/api/v1/hrms/leaves/stats", {
                headers: { Authorization: `Bearer ${adminAToken}` },
            });
            assert.strictEqual(statsWithCancelledRes.status, 200);
            assert.ok(statsWithCancelledRes.body.data.stats.cancelled >= 1, "stats.cancelled must include cancelled leaves");
            console.log("  ✓ 45. Future approved leave cancellable, started approved blocked (400), and stats.cancelled tracked");
        }

        // Test 46: user.employeeId fallback when Employee.userId is null + invalid query filters (400)
        {
            const oneWayUser = await User.create({
                name: `OneWay Fallback ${testTimestamp}`,
                email: `oneway_${testTimestamp}@hospital.com`,
                password: passwordHash,
                role: "employee",
                hospitalId: hospitalA._id,
                status: "active",
                modules: ["core", "hrms"],
                permissions: [],
            });
            const oneWayEmp = await Employee.create({
                employeeId: `EMP_OW_${testTimestamp}`,
                firstName: "One",
                lastName: "Way",
                email: `oneway_${testTimestamp}@hospital.com`,
                positionId: posNurse._id,
                hospitalId: hospitalA._id,
                userId: null,
                employmentStatus: "ACTIVE",
                createdBy: adminA._id,
            });
            oneWayUser.employeeId = oneWayEmp._id;
            await oneWayUser.save();
            const oneWayToken = generateToken({ id: oneWayUser._id.toString(), role: "employee", hospitalId: hospitalA._id });

            const owApplyRes = await request("/api/v1/hrms/leaves", {
                method: "POST",
                headers: { Authorization: `Bearer ${oneWayToken}` },
                body: {
                    leaveType: "CASUAL",
                    startDate: futureDate(95),
                    endDate: futureDate(95),
                    reason: "One-way employeeId link check",
                },
            });
            assert.strictEqual(owApplyRes.status, 201, `getEmployeeForUser fallback should resolve employee. Got: ${owApplyRes.status}`);

            const badFilterRes = await request("/api/v1/hrms/leaves/my?status=invalid_status", {
                headers: { Authorization: `Bearer ${oneWayToken}` },
            });
            assert.strictEqual(badFilterRes.status, 400, "Invalid status filter must return 400");
            console.log("  ✓ 46. user.employeeId fallback resolves employee and invalid query filters return 400");
        }

        // Test 47: Calendar privacy under leave.view_workforce strips userId/email/reason & approveLeave blocks deactivated/post-LWD
        {
            await request(`/api/v1/access-management/${staffUserId}`, {
                method: "PATCH",
                headers: { Authorization: `Bearer ${adminAToken}` },
                body: { permissions: [PERMISSIONS.LEAVE_VIEW_WORKFORCE], modules: ["hrms"] },
            });
            const wfCalRes = await request("/api/v1/hrms/leaves/calendar?month=3&year=2027", {
                headers: { Authorization: `Bearer ${staffToken}` },
            });
            assert.strictEqual(wfCalRes.status, 200);
            const peerWfItem = wfCalRes.body.data.leaves.find(
                (l) => String(l.employeeId?._id || l.employeeId) === String(hrEmployee._id)
            );
            assert.ok(peerWfItem);
            assert.strictEqual(peerWfItem.reason, undefined, "Calendar-only permission must strip coworker reason");
            assert.strictEqual(peerWfItem.employeeId.userId, undefined, "Calendar must strip coworker userId");
            assert.strictEqual(peerWfItem.employeeId.email, undefined, "Calendar-only permission must strip coworker email");

            // Deactivate temp employee after pending leave created, then block approveLeave
            const tempPending = await Leave.create({
                hospitalId: hospitalA._id,
                employeeId: staffEmployee._id,
                leaveType: "CASUAL",
                startDate: new Date("2029-02-10T00:00:00.000Z"),
                endDate: new Date("2029-02-10T23:59:59.999Z"),
                totalDays: 1,
                reason: "Post-LWD approval block check",
                status: "pending",
                appliedBy: staffEmployee.userId || adminA._id,
            });
            await Employee.findByIdAndUpdate(staffEmployee._id, {
                lastWorkingDay: new Date("2029-02-05T00:00:00.000Z"),
            });
            const blockApproveRes = await request(`/api/v1/hrms/leaves/${tempPending._id}/approve`, {
                method: "PATCH",
                headers: { Authorization: `Bearer ${adminAToken}` },
            });
            assert.strictEqual(blockApproveRes.status, 400, "Approving leave past updated LWD must fail with 400");
            console.log("  ✓ 47. Calendar strips coworker privacy fields for leave.view_workforce & approveLeave blocks post-LWD requests");
        }

        console.log("\n=======================================================");
        console.log("=== ALL 47 LEAVE MANAGEMENT TESTS PASSED 100% ===");
        console.log("=======================================================\n");

        if (server) server.close();
        process.exit(0);
    } catch (err) {
        console.error("\n❌ TEST FAILED:", err);
        if (server) server.close();
        process.exit(1);
    }
};

runTests();

