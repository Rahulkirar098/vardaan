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
const Attendance = require("../src/modules/attendance/attendance.model");
const AttendanceRegularization = require("../src/modules/attendance/attendanceRegularization.model");
const Roster = require("../src/modules/roster/roster.model");
const RosterAssignment = require("../src/modules/roster/rosterAssignment.model");
const Leave = require("../src/modules/leave/leave.model");
const { generateToken } = require("../src/utils/jwt");
const { hashPassword } = require("../src/utils/password");
const { PERMISSIONS } = require("../src/config/permissions");
const { getHospitalTodayDateStr } = require("../src/utils/timezone.utils");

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
    console.log("=== VARDAAN PHASE 8C ATTENDANCE + REGULARIZATION TEST SUITE ===");
    console.log("=======================================================\n");

    const testTimestamp = Date.now();

    if (mongoose.connection.readyState === 0) {
        await mongoose.connect(process.env.MONGODB_URI);
    }

    server = http.createServer(app);
    await new Promise((resolve) => {
        server.listen(0, () => {
            const port = server.address().port;
            baseUrl = `http://localhost:${port}`;
            console.log(`Server started on ${baseUrl}\n`);
            resolve();
        });
    });

    try {
        const creatorIdA = new mongoose.Types.ObjectId();
        const creatorIdB = new mongoose.Types.ObjectId();

        // 1. Setup Test Hospital A
        const hospitalA = await Hospital.create({
            name: `Attendance Test Hospital A ${testTimestamp}`,
            code: `ATHA${String(testTimestamp).slice(-4)}`,
            email: `atha_${testTimestamp}@test.com`,
            phone: "9998881111",
            address: { city: "Bhopal", state: "MP", country: "India" },
            createdBy: creatorIdA,
        });

        // 2. Setup Test Hospital B (for Tenant Isolation)
        const hospitalB = await Hospital.create({
            name: `Attendance Test Hospital B ${testTimestamp}`,
            code: `ATHB${String(testTimestamp).slice(-4)}`,
            email: `athb_${testTimestamp}@test.com`,
            phone: "9998882222",
            address: { city: "Indore", state: "MP", country: "India" },
            createdBy: creatorIdB,
        });

        const hashedPassword = await hashPassword("password123");

        // Admin User (Hospital A)
        const adminUser = await User.create({
            name: "Admin User",
            email: `admin_${testTimestamp}@test.com`,
            password: hashedPassword,
            role: "admin",
            hospitalId: hospitalA._id,
            status: "active",
            modules: ["core", "hospital_structure", "hrms"],
            permissions: Object.values(PERMISSIONS),
        });
        const adminToken = generateToken({ id: adminUser._id, role: adminUser.role });

        // Staff Position
        const staffPosition = await Position.create({
            hospitalId: hospitalA._id,
            name: `Staff Position ${testTimestamp}`,
            code: `STF_${String(testTimestamp).slice(-4)}`,
            rosterEligible: true,
            status: "active",
            createdBy: adminUser._id,
        });

        // Staff Employee 1 User (Hospital A)
        const staffUser1 = await User.create({
            name: "Staff Employee One",
            email: `staff1_${testTimestamp}@test.com`,
            password: hashedPassword,
            role: "employee",
            hospitalId: hospitalA._id,
            status: "active",
            modules: ["core", "hrms"],
            permissions: [PERMISSIONS.ATTENDANCE_VIEW_OWN],
        });

        const staffEmp1 = await Employee.create({
            hospitalId: hospitalA._id,
            userId: staffUser1._id,
            positionId: staffPosition._id,
            firstName: "Staff",
            lastName: "One",
            email: staffUser1.email,
            phone: "9876543210",
            employeeId: `EMP1-${String(testTimestamp).slice(-4)}`,
            dateOfJoining: new Date(),
            status: "active",
            createdBy: adminUser._id,
        });
        staffUser1.employeeId = staffEmp1._id;
        await staffUser1.save();

        const staff1Token = generateToken({ id: staffUser1._id, role: staffUser1.role });

        // Staff Position for Hospital B
        const staffPositionB = await Position.create({
            hospitalId: hospitalB._id,
            name: `Staff Position B ${testTimestamp}`,
            code: `STFB_${String(testTimestamp).slice(-4)}`,
            rosterEligible: true,
            status: "active",
            createdBy: creatorIdB,
        });

        // Staff Employee 2 User (Hospital B - Tenant Isolation)
        const staffUser2 = await User.create({
            name: "Staff Employee Two",
            email: `staff2_${testTimestamp}@test.com`,
            password: hashedPassword,
            role: "employee",
            hospitalId: hospitalB._id,
            status: "active",
            modules: ["core", "hrms"],
            permissions: [PERMISSIONS.ATTENDANCE_VIEW_OWN],
        });

        const staffEmp2 = await Employee.create({
            hospitalId: hospitalB._id,
            userId: staffUser2._id,
            positionId: staffPositionB._id,
            firstName: "Staff",
            lastName: "Two",
            email: staffUser2.email,
            phone: "9876543211",
            employeeId: `EMP2-${String(testTimestamp).slice(-4)}`,
            dateOfJoining: new Date(),
            status: "active",
            createdBy: creatorIdB,
        });
        staffUser2.employeeId = staffEmp2._id;
        await staffUser2.save();

        const staff2Token = generateToken({ id: staffUser2._id, role: staffUser2.role });

        // Inactive Staff Employee
        const inactiveStaffUser = await User.create({
            name: "Inactive Staff",
            email: `inactive_${testTimestamp}@test.com`,
            password: hashedPassword,
            role: "employee",
            hospitalId: hospitalA._id,
            status: "active",
            modules: ["core", "hrms"],
            permissions: [PERMISSIONS.ATTENDANCE_VIEW_OWN],
        });

        const inactiveStaffEmp = await Employee.create({
            hospitalId: hospitalA._id,
            userId: inactiveStaffUser._id,
            positionId: staffPosition._id,
            firstName: "Inactive",
            lastName: "Staff",
            email: inactiveStaffUser.email,
            phone: "9876543212",
            employeeId: `EMP-INACT-${String(testTimestamp).slice(-4)}`,
            dateOfJoining: new Date(),
            employmentStatus: "INACTIVE",
            status: "inactive",
            createdBy: adminUser._id,
        });
        inactiveStaffUser.employeeId = inactiveStaffEmp._id;
        await inactiveStaffUser.save();

        const inactiveStaffToken = generateToken({ id: inactiveStaffUser._id, role: inactiveStaffUser.role });

        console.log("Setup completed successfully. Running Attendance test scenarios...\n");

        // ─────────────────────────────────────────────────────────────
        // 1. CHECK IN SCENARIOS
        // ─────────────────────────────────────────────────────────────
        console.log("--- 1. CHECK IN SCENARIOS ---");

        // Test 1: Staff Employee can Check In
        const checkInRes = await request("/api/v1/hrms/attendance/check-in", {
            method: "POST",
            headers: { Authorization: `Bearer ${staff1Token}` },
            body: { notes: "Morning check-in on time" },
        });

        assert.strictEqual(checkInRes.status, 201, `Check-in should return 201 Created. Got: ${checkInRes.status}`);
        assert.strictEqual(checkInRes.body.success, true);
        assert.strictEqual(checkInRes.body.data.status, "PRESENT");
        assert.ok(checkInRes.body.data.checkIn, "checkIn timestamp should be present");
        console.log("  ✓ 1. Employee can check in successfully (status = PRESENT)");

        // Test 2: Duplicate check-in on same date is rejected with 409 Conflict
        const dupCheckInRes = await request("/api/v1/hrms/attendance/check-in", {
            method: "POST",
            headers: { Authorization: `Bearer ${staff1Token}` },
            body: { notes: "Attempting duplicate check-in" },
        });

        assert.strictEqual(dupCheckInRes.status, 409, `Duplicate check-in should return 409 Conflict. Got: ${dupCheckInRes.status}`);
        assert.strictEqual(dupCheckInRes.body.success, false);
        console.log("  ✓ 2. Duplicate check-in on same date rejected with 409 Conflict");

        // Test 3: Inactive employee cannot check in
        const inactiveCheckInRes = await request("/api/v1/hrms/attendance/check-in", {
            method: "POST",
            headers: { Authorization: `Bearer ${inactiveStaffToken}` },
        });

        assert.strictEqual(inactiveCheckInRes.status, 403, `Inactive employee check-in should return 403. Got: ${inactiveCheckInRes.status}`);
        console.log("  ✓ 3. Inactive employee cannot mark attendance (403 Forbidden)");

        // ─────────────────────────────────────────────────────────────
        // 2. TODAY'S ATTENDANCE STATUS
        // ─────────────────────────────────────────────────────────────
        console.log("\n--- 2. TODAY'S ATTENDANCE STATUS ---");

        // Test 4: Get today's attendance for checked-in employee
        const todayRes = await request("/api/v1/hrms/attendance/today", {
            method: "GET",
            headers: { Authorization: `Bearer ${staff1Token}` },
        });

        assert.strictEqual(todayRes.status, 200);
        assert.strictEqual(todayRes.body.success, true);
        assert.ok(todayRes.body.data, "Today's record should be returned");
        assert.strictEqual(todayRes.body.data.status, "PRESENT");
        console.log("  ✓ 4. Employee can retrieve today's attendance status");

        // Test 5: Employee who has not checked in returns null data cleanly
        const todayNotCheckedInRes = await request("/api/v1/hrms/attendance/today", {
            method: "GET",
            headers: { Authorization: `Bearer ${staff2Token}` },
        });

        assert.strictEqual(todayNotCheckedInRes.status, 200);
        assert.strictEqual(todayNotCheckedInRes.body.data, null);
        console.log("  ✓ 5. Un-checked-in employee returns null for today's status");

        // ─────────────────────────────────────────────────────────────
        // 3. CHECK OUT SCENARIOS
        // ─────────────────────────────────────────────────────────────
        console.log("\n--- 3. CHECK OUT SCENARIOS ---");

        // Test 6: Check out without check-in fails with 404
        const checkOutNoInRes = await request("/api/v1/hrms/attendance/check-out", {
            method: "POST",
            headers: { Authorization: `Bearer ${staff2Token}` },
        });

        assert.strictEqual(checkOutNoInRes.status, 404, `Checkout without checkin should return 404. Got: ${checkOutNoInRes.status}`);
        console.log("  ✓ 6. Check out without prior check-in returns 404 Not Found");

        // Test 7: Checked-in employee can Check Out
        const checkOutRes = await request("/api/v1/hrms/attendance/check-out", {
            method: "POST",
            headers: { Authorization: `Bearer ${staff1Token}` },
            body: { notes: "Shift completed" },
        });

        assert.strictEqual(checkOutRes.status, 200, `Check-out should return 200 OK. Got: ${checkOutRes.status}`);
        assert.strictEqual(checkOutRes.body.success, true);
        assert.ok(checkOutRes.body.data.checkOut, "checkOut timestamp should be set");
        assert.ok(typeof checkOutRes.body.data.workingMinutes === "number", "workingMinutes should be calculated");
        console.log("  ✓ 7. Checked-in employee can check out successfully (working duration calculated)");

        // Test 8: Duplicate checkout is blocked with 400 Bad Request
        const dupCheckOutRes = await request("/api/v1/hrms/attendance/check-out", {
            method: "POST",
            headers: { Authorization: `Bearer ${staff1Token}` },
        });

        assert.strictEqual(dupCheckOutRes.status, 400, `Duplicate check-out should return 400. Got: ${dupCheckOutRes.status}`);
        console.log("  ✓ 8. Repeated check-out rejected with 400 Bad Request");

        // ─────────────────────────────────────────────────────────────
        // 4. ATTENDANCE HISTORY & STATS
        // ─────────────────────────────────────────────────────────────
        console.log("\n--- 4. ATTENDANCE HISTORY & STATS ---");

        // Test 9: Employee can view own history (/my)
        const myHistoryRes = await request("/api/v1/hrms/attendance/my", {
            method: "GET",
            headers: { Authorization: `Bearer ${staff1Token}` },
        });

        assert.strictEqual(myHistoryRes.status, 200);
        assert.strictEqual(myHistoryRes.body.success, true);
        assert.ok(Array.isArray(myHistoryRes.body.data), "History should be an array");
        assert.strictEqual(myHistoryRes.body.data.length, 1);
        console.log("  ✓ 9. Employee can view own attendance history");

        // Test 10: Attendance Stats calculation (/stats)
        const statsRes = await request("/api/v1/hrms/attendance/stats", {
            method: "GET",
            headers: { Authorization: `Bearer ${staff1Token}` },
        });

        assert.strictEqual(statsRes.status, 200);
        assert.strictEqual(statsRes.body.success, true);
        assert.strictEqual(statsRes.body.data.present, 1);
        assert.strictEqual(statsRes.body.data.workingDays, 1);
        console.log("  ✓ 10. Attendance summary statistics computed correctly");

        // ─────────────────────────────────────────────────────────────
        // 5. WORKFORCE ATTENDANCE & AUTHORIZATION RULES
        // ─────────────────────────────────────────────────────────────
        console.log("\n--- 5. WORKFORCE ATTENDANCE & AUTHORIZATION RULES ---");

        // Test 11: Normal staff employee without attendance.view cannot view hospital attendance (403)
        const staffWorkforceRes = await request("/api/v1/hrms/attendance", {
            method: "GET",
            headers: { Authorization: `Bearer ${staff1Token}` },
        });

        assert.strictEqual(staffWorkforceRes.status, 403, `Normal employee without attendance.view should be rejected with 403. Got: ${staffWorkforceRes.status}`);
        console.log("  ✓ 11. Normal employee without management permission cannot view workforce records (403 Forbidden)");

        // Test 12: Admin can view hospital workforce attendance
        const adminWorkforceRes = await request("/api/v1/hrms/attendance", {
            method: "GET",
            headers: { Authorization: `Bearer ${adminToken}` },
        });

        assert.strictEqual(adminWorkforceRes.status, 200);
        assert.strictEqual(adminWorkforceRes.body.success, true);
        assert.ok(Array.isArray(adminWorkforceRes.body.data));
        assert.strictEqual(adminWorkforceRes.body.data.length, 1);
        console.log("  ✓ 12. Admin can view hospital workforce attendance");

        // Test 13: Tenant Isolation - Hospital A attendance not visible in Hospital B
        const hospitalBAdmin = await User.create({
            name: "Hospital B Admin",
            email: `admin_b_${testTimestamp}@test.com`,
            password: hashedPassword,
            role: "admin",
            hospitalId: hospitalB._id,
            status: "active",
            modules: ["core", "hrms"],
            permissions: Object.values(PERMISSIONS),
        });
        const adminBToken = generateToken({ id: hospitalBAdmin._id, role: hospitalBAdmin.role });

        const hospitalBRecordsRes = await request("/api/v1/hrms/attendance", {
            method: "GET",
            headers: { Authorization: `Bearer ${adminBToken}` },
        });

        assert.strictEqual(hospitalBRecordsRes.status, 200);
        assert.strictEqual(hospitalBRecordsRes.body.data.length, 0, "Hospital B should not see Hospital A records");
        console.log("  ✓ 13. Tenant isolation enforced across hospitals");

        // ─────────────────────────────────────────────────────────────
        // 6. ATTENDANCE REGULARIZATION TESTS
        // ─────────────────────────────────────────────────────────────
        console.log("\n--- 6. ATTENDANCE REGULARIZATION ---");

        // Use a past dateStr for regularization (not today, to avoid conflict with check-in)
        const pastDateStr = "2026-01-15";

        // Test 14: Employee can submit a regularization request
        const regSubmitRes = await request("/api/v1/hrms/attendance/regularization", {
            method: "POST",
            headers: { Authorization: `Bearer ${staff1Token}` },
            body: {
                date: pastDateStr,
                requestedStatus: "PRESENT",
                requestedCheckIn: `${pastDateStr}T09:00:00`,
                requestedCheckOut: `${pastDateStr}T18:00:00`,
                reason: "Was present but forgot to check in on the system.",
            },
        });

        assert.strictEqual(regSubmitRes.status, 201, `Regularization submit should return 201. Got: ${regSubmitRes.status} — ${JSON.stringify(regSubmitRes.body)}`);
        assert.strictEqual(regSubmitRes.body.success, true);
        assert.strictEqual(regSubmitRes.body.data.status, "PENDING");
        assert.strictEqual(regSubmitRes.body.data.requestedStatus, "PRESENT");
        const createdRegId = regSubmitRes.body.data._id;
        console.log("  ✓ 14. Employee can submit a regularization request (status = PENDING)");

        // Test 15: Duplicate pending regularization for same date is rejected with 409
        const dupRegRes = await request("/api/v1/hrms/attendance/regularization", {
            method: "POST",
            headers: { Authorization: `Bearer ${staff1Token}` },
            body: {
                date: pastDateStr,
                requestedStatus: "PRESENT",
                reason: "Attempting a duplicate request.",
            },
        });

        assert.strictEqual(dupRegRes.status, 409, `Duplicate regularization should return 409. Got: ${dupRegRes.status}`);
        assert.strictEqual(dupRegRes.body.success, false);
        console.log("  ✓ 15. Duplicate pending regularization for same date rejected (409 Conflict)");

        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 5);
        const y = tomorrow.getFullYear();
        const m = String(tomorrow.getMonth() + 1).padStart(2, "0");
        const d = String(tomorrow.getDate()).padStart(2, "0");
        const futureDateStr = `${y}-${m}-${d}`;

        const futureRegRes = await request("/api/v1/hrms/attendance/regularization", {
            method: "POST",
            headers: { Authorization: `Bearer ${staff1Token}` },
            body: {
                date: futureDateStr,
                requestedStatus: "PRESENT",
                reason: "Future date regularization attempt.",
            },
        });

        assert.strictEqual(futureRegRes.status, 400, `Future date regularization should return 400. Got: ${futureRegRes.status}`);
        assert.strictEqual(futureRegRes.body.success, false);
        console.log("  ✓ 16. Regularization request for future date rejected (400 Bad Request)");

        // Test 17: Regularization without reason is rejected with 400
        const noReasonRegRes = await request("/api/v1/hrms/attendance/regularization", {
            method: "POST",
            headers: { Authorization: `Bearer ${staff1Token}` },
            body: {
                date: "2026-01-10",
                requestedStatus: "PRESENT",
                reason: "",
            },
        });

        assert.strictEqual(noReasonRegRes.status, 400, `Missing reason should return 400. Got: ${noReasonRegRes.status}`);
        assert.strictEqual(noReasonRegRes.body.success, false);
        console.log("  ✓ 17. Regularization without reason rejected (400 Bad Request)");

        // Test 18: Employee can list their own regularization requests
        const myRegRes = await request("/api/v1/hrms/attendance/regularization/my", {
            method: "GET",
            headers: { Authorization: `Bearer ${staff1Token}` },
        });

        assert.strictEqual(myRegRes.status, 200);
        assert.strictEqual(myRegRes.body.success, true);
        assert.ok(Array.isArray(myRegRes.body.data), "Should return array");
        assert.strictEqual(myRegRes.body.data.length, 1);
        assert.strictEqual(myRegRes.body.data[0]._id, createdRegId);
        console.log("  ✓ 18. Employee can list their own regularization requests");

        // Test 19: Employee from Hospital B cannot see Hospital A employee's regularization
        const myRegIsolationRes = await request("/api/v1/hrms/attendance/regularization/my", {
            method: "GET",
            headers: { Authorization: `Bearer ${staff2Token}` },
        });

        assert.strictEqual(myRegIsolationRes.status, 200);
        assert.strictEqual(myRegIsolationRes.body.data.length, 0, "Hospital B employee should not see Hospital A requests");
        console.log("  ✓ 19. Tenant isolation: Hospital B employee cannot see Hospital A's regularizations");

        // Test 20: Employee can cancel their own pending regularization request
        const cancelRegRes = await request(`/api/v1/hrms/attendance/regularization/${createdRegId}/cancel`, {
            method: "PATCH",
            headers: { Authorization: `Bearer ${staff1Token}` },
        });

        assert.strictEqual(cancelRegRes.status, 200, `Cancel regularization should return 200. Got: ${cancelRegRes.status} — ${JSON.stringify(cancelRegRes.body)}`);
        assert.strictEqual(cancelRegRes.body.success, true);
        assert.strictEqual(cancelRegRes.body.data.status, "CANCELLED");
        assert.ok(cancelRegRes.body.data.cancelledAt, "cancelledAt timestamp should be set");
        console.log("  ✓ 20. Employee can cancel their own pending regularization request");

        // Test 21: Cannot cancel an already-cancelled regularization (400)
        const doubleCancelRes = await request(`/api/v1/hrms/attendance/regularization/${createdRegId}/cancel`, {
            method: "PATCH",
            headers: { Authorization: `Bearer ${staff1Token}` },
        });

        assert.strictEqual(doubleCancelRes.status, 400, `Cancelling already-cancelled request should return 400. Got: ${doubleCancelRes.status}`);
        assert.strictEqual(doubleCancelRes.body.success, false);
        console.log("  ✓ 21. Cannot cancel an already-cancelled regularization request (400 Bad Request)");

        // ─────────────────────────────────────────────────────────────
        // 7. Attendance module independence from roster and leave.
        console.log("\n--- 7. Attendance independence regression tests ---");
        const now = new Date();
        const targetDateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
        const targetDate = new Date(`${targetDateStr}T00:00:00.000Z`);
        const independentUser = await User.create({
            name: "Independent Attendance Employee",
            email: `attendance_independent_${testTimestamp}@test.com`,
            password: hashedPassword, role: "employee", hospitalId: hospitalA._id,
            status: "active", modules: ["core", "hrms"],
            permissions: [PERMISSIONS.ATTENDANCE_VIEW_OWN],
        });
        const independentEmployee = await Employee.create({
            hospitalId: hospitalA._id, userId: independentUser._id,
            positionId: staffPosition._id, firstName: "Independent", lastName: "Employee",
            email: independentUser.email, employeeId: `EMP-INDEP-${String(testTimestamp).slice(-5)}`,
            dateOfJoining: new Date("2026-01-01"), employmentStatus: "ACTIVE", createdBy: adminUser._id,
        });
        independentUser.employeeId = independentEmployee._id;
        await independentUser.save();
        const independentToken = generateToken({ id: independentUser._id, role: independentUser.role });
        const independentRoster = await Roster.create({
            hospitalId: hospitalA._id, title: `Independent Roster ${testTimestamp}`,
            startDate: targetDate, endDate: targetDate, status: "PUBLISHED", createdBy: adminUser._id,
        });
        const assignment = await RosterAssignment.create({
            hospitalId: hospitalA._id, rosterId: independentRoster._id, employeeId: independentEmployee._id,
            date: targetDate, shiftTitle: "Morning", startTime: "08:00", endTime: "16:00",
            dutyArea: "Ward", createdBy: adminUser._id,
        });
        const approvedLeave = await Leave.create({
            hospitalId: hospitalA._id, employeeId: independentEmployee._id, leaveType: "CASUAL",
            startDate: targetDate, endDate: targetDate, totalDays: 1, status: "approved",
            reason: "Independent leave", appliedBy: adminUser._id,
        });

        const attendanceService = require("../src/modules/attendance/attendance.service");
        assert.deepStrictEqual(await attendanceService.processAutomaticAbsence({
            hospitalId: hospitalA._id, dateStr: targetDateStr,
        }), []);
        const independenceTodayRes = await request("/api/v1/hrms/attendance/today", {
            headers: { Authorization: `Bearer ${independentToken}` },
        });
        assert.strictEqual(independenceTodayRes.status, 200);
        assert.strictEqual(independenceTodayRes.body.data, null);
        assert.strictEqual(await Attendance.countDocuments({
            hospitalId: hospitalA._id, employeeId: independentEmployee._id, dateStr: targetDateStr,
        }), 0, "Roster assignments and leave must not generate attendance");
        assert.ok(await RosterAssignment.findById(assignment._id));
        assert.ok(await Leave.findById(approvedLeave._id));
        assert.strictEqual(app.startAutomaticAbsenceScheduler, undefined);
        assert.strictEqual(app.runAutomaticAbsenceJob, undefined);
        console.log("  ✓ Roster and leave data do not generate attendance; absence scheduler is stopped.");

        // ─────────────────────────────────────────────────────────────
        // 8. Month, year, and employee search filtering on hospital attendance.
        console.log("\n--- 8. Workforce Attendance month/year + employee search filtering ---");
        await Attendance.create({
            hospitalId: hospitalA._id,
            employeeId: independentEmployee._id,
            userId: independentUser._id,
            dateStr: "2026-11-12",
            date: new Date("2026-11-12T00:00:00.000Z"),
            status: "PRESENT",
            checkIn: new Date("2026-11-12T09:00:00.000Z"),
            checkOut: new Date("2026-11-12T17:30:00.000Z"),
            workingMinutes: 510,
        });

        const novSearchRes = await request(
            "/api/v1/hrms/attendance?month=11&year=2026&search=Independent",
            { headers: { Authorization: `Bearer ${generateToken({ id: adminUser._id, role: "admin" })}` } },
        );
        assert.strictEqual(novSearchRes.status, 200);
        assert.strictEqual(novSearchRes.body.data.length, 1);
        assert.strictEqual(novSearchRes.body.data[0].dateStr, "2026-11-12");

        const noMatchRes = await request(
            "/api/v1/hrms/attendance?month=11&year=2026&search=NoSuchEmployeeXYZ",
            { headers: { Authorization: `Bearer ${generateToken({ id: adminUser._id, role: "admin" })}` } },
        );
        assert.strictEqual(noMatchRes.status, 200);
        assert.strictEqual(noMatchRes.body.data.length, 0);
        console.log("  ✓ Workforce Attendance filters accurately by month, year, and employee search.");

        // ─────────────────────────────────────────────────────────────
        // 9. Month, year, and employee search filtering on workforce regularizations.
        console.log("\n--- 9. Workforce Regularization month/year + employee search filtering ---");
        await AttendanceRegularization.create([
            {
                hospitalId: hospitalA._id,
                employeeId: independentEmployee._id,
                date: new Date("2026-11-15T00:00:00.000Z"),
                dateStr: "2026-11-15",
                requestedStatus: "PRESENT",
                reason: "Biometric terminal offline",
                status: "PENDING",
            },
            {
                hospitalId: hospitalA._id,
                employeeId: independentEmployee._id,
                date: new Date("2026-10-15T00:00:00.000Z"),
                dateStr: "2026-10-15",
                requestedStatus: "PRESENT",
                reason: "October regularization",
                status: "PENDING",
            },
        ]);

        const regNovSearchRes = await request(
            "/api/v1/hrms/attendance/regularization?month=11&year=2026&search=Independent",
            { headers: { Authorization: `Bearer ${generateToken({ id: adminUser._id, role: "admin" })}` } },
        );
        assert.strictEqual(regNovSearchRes.status, 200);
        assert.strictEqual(regNovSearchRes.body.data.length, 1);
        assert.strictEqual(regNovSearchRes.body.data[0].dateStr, "2026-11-15");

        const regNoMatchRes = await request(
            "/api/v1/hrms/attendance/regularization?month=11&year=2026&search=NoSuchEmployeeXYZ",
            { headers: { Authorization: `Bearer ${generateToken({ id: adminUser._id, role: "admin" })}` } },
        );
        assert.strictEqual(regNoMatchRes.status, 200);
        assert.strictEqual(regNoMatchRes.body.data.length, 0);
        console.log("  ✓ Workforce Regularizations filter accurately by month, year, and employee search.");

        // ─────────────────────────────────────────────────────────────
        // 10. Security & Batch 1 regressions (hospital stats scoping & spoofed dateStr check-in)
        // ─────────────────────────────────────────────────────────────
        console.log("\n--- 10. Batch 1 Security & Timezone Regressions ---");
        const empHospitalStatsRes = await request(
            "/api/v1/hrms/attendance/stats?scope=hospital&month=11&year=2026",
            { headers: { Authorization: `Bearer ${staff1Token}` } },
        );
        assert.strictEqual(empHospitalStatsRes.status, 403, `Employee requesting scope=hospital stats must receive 403. Got: ${empHospitalStatsRes.status}`);

        const adminHospitalStatsRes = await request(
            "/api/v1/hrms/attendance/stats?scope=hospital&month=11&year=2026",
            { headers: { Authorization: `Bearer ${generateToken({ id: adminUser._id, role: "admin" })}` } },
        );
        assert.strictEqual(adminHospitalStatsRes.status, 200);
        assert.strictEqual(typeof adminHospitalStatsRes.body.data.onLeave, "number");

        const spoofDateRes = await request("/api/v1/hrms/attendance/check-in", {
            method: "POST",
            headers: { Authorization: `Bearer ${staff2Token}` },
            body: { dateStr: "2099-01-01" },
        });
        assert.strictEqual(spoofDateRes.status, 400, `Spoofed future dateStr on check-in must return 400. Got: ${spoofDateRes.status}`);
        console.log("  ✓ Hospital stats scope restricted to ATTENDANCE_VIEW/MANAGE & spoofed check-in dateStr rejected (400).");

        // ─────────────────────────────────────────────────────────────
        // 11. Absent Employees Visibility & Read-Only Computation
        // ─────────────────────────────────────────────────────────────
        console.log("\n--- 11. Absent Employees Visibility & Read-Only Computation ---");
        const absentTestUser = await User.create({
            name: "Absent Test Employee",
            email: `absent_${testTimestamp}@test.com`,
            password: hashedPassword,
            role: "employee",
            hospitalId: hospitalA._id,
            status: "active",
            modules: ["core", "hrms"],
            permissions: [PERMISSIONS.ATTENDANCE_VIEW_OWN],
        });
        const absentTestEmp = await Employee.create({
            hospitalId: hospitalA._id,
            userId: absentTestUser._id,
            positionId: staffPosition._id,
            firstName: "Absent",
            lastName: "Worker",
            email: absentTestUser.email,
            phone: "9876543299",
            employeeId: `ABST-${String(testTimestamp).slice(-4)}`,
            dateOfJoining: new Date("2026-01-01T00:00:00.000Z"),
            status: "active",
            createdBy: adminUser._id,
        });

        const adminTokenForAbsent = generateToken({ id: adminUser._id, role: "admin" });
        const todayStrForAbsent = getHospitalTodayDateStr(new Date(), hospitalA.timezone);

        // 11a. Filtering by status=ABSENT must surface absentTestEmp and never return inactiveStaffEmp
        const absentStatusRes = await request(
            "/api/v1/hrms/attendance?status=ABSENT",
            { headers: { Authorization: `Bearer ${adminTokenForAbsent}` } },
        );
        assert.strictEqual(absentStatusRes.status, 200);
        const absentEmpIds = absentStatusRes.body.data.map((r) => String(r.employeeId?._id || r.employeeId));
        assert(absentEmpIds.includes(String(absentTestEmp._id)), "Active employee without check-in or leave must appear when filtering status=ABSENT");
        assert(!absentEmpIds.includes(String(inactiveStaffEmp._id)), "Inactive employee must NOT appear as ABSENT");

        const absentRow = absentStatusRes.body.data.find((r) => String(r.employeeId?._id || r.employeeId) === String(absentTestEmp._id));
        assert.strictEqual(absentRow.status, "ABSENT");
        assert.strictEqual(absentRow.notes, "Not checked in");
        assert.strictEqual(absentRow.isComputed, true);

        // Must remain strictly read-only (zero Attendance rows written for absentTestEmp)
        const storedAbsentCount = await Attendance.countDocuments({
            hospitalId: hospitalA._id,
            employeeId: absentTestEmp._id,
        });
        assert.strictEqual(storedAbsentCount, 0, "Derived absent visibility must not write Attendance rows to MongoDB");

        // 11b. Filtering by exact dateStr=today returns both PRESENT and computed ABSENT employees
        const todayDateListRes = await request(
            `/api/v1/hrms/attendance?dateStr=${todayStrForAbsent}`,
            { headers: { Authorization: `Bearer ${adminTokenForAbsent}` } },
        );
        assert.strictEqual(todayDateListRes.status, 200);
        const todayStatuses = todayDateListRes.body.data.map((r) => r.status);
        assert(todayStatuses.includes("PRESENT"), "Exact date query should include checked-in PRESENT employees");
        assert(todayStatuses.includes("ABSENT"), "Exact date query should include unrecorded ABSENT employees");

        // 11c. Hospital overview stats count today's unrecorded absent employees
        const todayMonth = Number(todayStrForAbsent.split("-")[1]);
        const todayYear = Number(todayStrForAbsent.split("-")[0]);
        const todayStatsRes = await request(
            `/api/v1/hrms/attendance/stats?scope=hospital&month=${todayMonth}&year=${todayYear}`,
            { headers: { Authorization: `Bearer ${adminTokenForAbsent}` } },
        );
        assert.strictEqual(todayStatsRes.status, 200);
        assert(todayStatsRes.body.data.absent >= 1, `Hospital overview stats.absent should include unrecorded absent staff (>=1). Got: ${todayStatsRes.body.data.absent}`);
        assert(todayStatsRes.body.data.activeStaff >= 2, `Hospital stats should expose activeStaff count. Got: ${todayStatsRes.body.data.activeStaff}`);
        assert.strictEqual(typeof todayStatsRes.body.data.attendanceRate, "number");

        // 11d. Hospital overview stats sync with exact dateStr & search query
        const exactDateStatsRes = await request(
            `/api/v1/hrms/attendance/stats?scope=hospital&dateStr=${todayStrForAbsent}&search=Absent`,
            { headers: { Authorization: `Bearer ${adminTokenForAbsent}` } },
        );
        assert.strictEqual(exactDateStatsRes.status, 200);
        assert.strictEqual(exactDateStatsRes.body.data.absent, 1, "Exact date + search=Absent stats should reflect matching employee");
        assert.strictEqual(exactDateStatsRes.body.data.activeStaff, 1, "Search-filtered stats should report activeStaff=1");
        assert.strictEqual(exactDateStatsRes.body.data.attendanceRate, 0);

        // 11e. Multi-day date-wise listing (includeAbsent=true) returns both yesterday and today with present & absent staff
        const yesterdayDateObj = new Date(`${todayStrForAbsent}T00:00:00.000Z`);
        yesterdayDateObj.setUTCDate(yesterdayDateObj.getUTCDate() - 1);
        const yesterdayStrForAbsent = yesterdayDateObj.toISOString().slice(0, 10);

        const dateWiseRes = await request(
            `/api/v1/hrms/attendance?includeAbsent=true&startDate=${yesterdayStrForAbsent}&endDate=${todayStrForAbsent}&limit=50`,
            { headers: { Authorization: `Bearer ${adminTokenForAbsent}` } },
        );
        assert.strictEqual(dateWiseRes.status, 200);
        const todayRows = dateWiseRes.body.data.filter((r) => r.dateStr === todayStrForAbsent);
        const yesterdayRows = dateWiseRes.body.data.filter((r) => r.dateStr === yesterdayStrForAbsent);
        assert(todayRows.some((r) => r.status === "PRESENT"), "Date-wise view should show PRESENT rows on today");
        assert(todayRows.some((r) => r.status === "ABSENT"), "Date-wise view should show ABSENT rows on today");
        assert(yesterdayRows.some((r) => r.status === "ABSENT"), "Date-wise view should show ABSENT rows on yesterday");
        assert.strictEqual(dateWiseRes.body.data[0].dateStr, todayStrForAbsent, "Date-wise view must sort newest date first");
        console.log("  ✓ Workforce Attendance surfaces date-wise present & absent rows across multiple days without DB writes.");

    } catch (err) {
        console.error("\n❌ TEST FAILED:", err);
        process.exitCode = 1;
    } finally {
        if (server) {
            await new Promise((resolve) => server.close(resolve));
        }
        await mongoose.disconnect();
    }
};

if (require.main === module) {
    runTests();
}

module.exports = runTests;
