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
const Leave = require("../src/modules/leave/leave.model");
const attendanceService = require("../src/modules/attendance/attendance.service");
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
    console.log("\n==================================================================");
    console.log("=== VARDAAN NORMAL EMPLOYMENT ATTENDANCE SCHEDULING TEST SUITE ===");
    console.log("==================================================================\n");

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

        // 1. Setup Test Hospital A & B
        const hospitalA = await Hospital.create({
            name: `Normal Schedule Test Hosp A ${testTimestamp}`,
            code: `NSTHA${String(testTimestamp).slice(-4)}`,
            email: `nstha_${testTimestamp}@test.com`,
            phone: "9998883331",
            address: { city: "Bhopal", state: "MP", country: "India" },
            createdBy: creatorIdA,
        });

        const hospitalB = await Hospital.create({
            name: `Normal Schedule Test Hosp B ${testTimestamp}`,
            code: `NSTHB${String(testTimestamp).slice(-4)}`,
            email: `nsthb_${testTimestamp}@test.com`,
            phone: "9998883332",
            address: { city: "Bhopal", state: "MP", country: "India" },
            createdBy: creatorIdB,
        });

        const defaultPassword = await hashPassword("Password123!");

        // Admin User
        const adminUser = await User.create({
            hospitalId: hospitalA._id,
            name: "Admin User",
            email: `admin_${testTimestamp}@test.com`,
            password: defaultPassword,
            role: "admin",
            permissions: Object.values(PERMISSIONS),
            status: "active",
        });
        const adminToken = generateToken({
            id: adminUser._id.toString(),
            hospitalId: hospitalA._id.toString(),
            role: "admin",
            permissions: adminUser.permissions,
        });

        // HR User without schedule management permission
        const hrUserUnauthorized = await User.create({
            hospitalId: hospitalA._id,
            name: "HR User Unauth",
            email: `hr_unauth_${testTimestamp}@test.com`,
            password: defaultPassword,
            role: "employee",
            permissions: [PERMISSIONS.POSITION_VIEW],
            status: "active",
        });
        const hrTokenUnauth = generateToken({
            id: hrUserUnauthorized._id.toString(),
            hospitalId: hospitalA._id.toString(),
            role: "employee",
            permissions: hrUserUnauthorized.permissions,
        });

        // HR User WITH position.schedule.manage permission
        const hrUserAuthorized = await User.create({
            hospitalId: hospitalA._id,
            name: "HR User Auth",
            email: `hr_auth_${testTimestamp}@test.com`,
            password: defaultPassword,
            role: "employee",
            permissions: [PERMISSIONS.POSITION_VIEW, PERMISSIONS.POSITION_SCHEDULE_MANAGE],
            status: "active",
        });
        const hrTokenAuth = generateToken({
            id: hrUserAuthorized._id.toString(),
            hospitalId: hospitalA._id.toString(),
            role: "employee",
            permissions: hrUserAuthorized.permissions,
        });

        // Hospital B Admin User
        const adminUserB = await User.create({
            hospitalId: hospitalB._id,
            name: "Admin User B",
            email: `adminb_${testTimestamp}@test.com`,
            password: defaultPassword,
            role: "admin",
            permissions: Object.values(PERMISSIONS),
            status: "active",
        });
        const adminTokenB = generateToken({
            id: adminUserB._id.toString(),
            hospitalId: hospitalB._id.toString(),
            role: "admin",
            permissions: adminUserB.permissions,
        });

        console.log("✓ Test environment setup completed.\n");

        // ---------------------------------------------------------------------
        // TEST 1: HR position configured Monday-Saturday (rosterEligible = false)
        // TEST 2: Payroll Admin position configured Monday-Friday (rosterEligible = false)
        // TEST 15, 16, 17: Admin & Authorized HR can update schedule; Unauthorized HR cannot.
        // ---------------------------------------------------------------------
        console.log("--- Test Set 1: Position Schedule CRUD & Authorization ---");

        // Create HR position
        const hrPos = await Position.create({
            hospitalId: hospitalA._id,
            name: `HR Executive ${testTimestamp}`,
            rosterEligible: false,
            workSchedule: {
                monday: true,
                tuesday: true,
                wednesday: true,
                thursday: true,
                friday: true,
                saturday: true,
                sunday: false,
            },
        });

        // Create Payroll position
        const payrollPos = await Position.create({
            hospitalId: hospitalA._id,
            name: `Payroll Admin ${testTimestamp}`,
            rosterEligible: false,
            workSchedule: {
                monday: true,
                tuesday: true,
                wednesday: true,
                thursday: true,
                friday: true,
                saturday: false,
                sunday: false,
            },
        });

        // Create Roster-based Nursing position
        const nursePos = await Position.create({
            hospitalId: hospitalA._id,
            name: `Staff Nurse ${testTimestamp}`,
            rosterEligible: true,
            workSchedule: {
                monday: true,
                tuesday: true,
                wednesday: true,
                thursday: true,
                friday: true,
                saturday: true,
                sunday: false,
            },
        });

        // 15: Unauthorized HR cannot update schedule
        const resUnauth = await request(`/api/v1/positions/${hrPos._id}`, {
            method: "PATCH",
            headers: { Authorization: `Bearer ${hrTokenUnauth}` },
            body: {
                workSchedule: { sunday: true },
            },
        });
        assert.strictEqual(resUnauth.status, 403, "Unauthorized HR must be denied schedule modification (403)");
        console.log("✓ TEST 15 PASSED: Unauthorized HR cannot modify position schedule.");

        // 16: Authorized HR can update schedule
        const resAuth = await request(`/api/v1/positions/${hrPos._id}`, {
            method: "PATCH",
            headers: { Authorization: `Bearer ${hrTokenAuth}` },
            body: {
                name: hrPos.name,
                rosterEligible: false,
                workSchedule: {
                    monday: true,
                    tuesday: true,
                    wednesday: true,
                    thursday: true,
                    friday: true,
                    saturday: true,
                    sunday: false,
                },
            },
        });
        assert.strictEqual(resAuth.status, 200, "Authorized HR must be allowed to modify position schedule (200)");
        console.log("✓ TEST 16 PASSED: Authorized HR can modify position schedule.");

        // 17: Admin can modify position schedule
        const resAdmin = await request(`/api/v1/positions/${payrollPos._id}`, {
            method: "PATCH",
            headers: { Authorization: `Bearer ${adminToken}` },
            body: {
                name: payrollPos.name,
                rosterEligible: false,
                workSchedule: {
                    monday: true,
                    tuesday: true,
                    wednesday: true,
                    thursday: true,
                    friday: true,
                    saturday: false,
                    sunday: false,
                },
            },
        });
        assert.strictEqual(resAdmin.status, 200, "Admin must be allowed to modify position schedule (200)");
        console.log("✓ TEST 17 PASSED: Admin can modify position schedule.");

        // 18: Changing one position's schedule does not affect another
        const hrPosCheck = await Position.findById(hrPos._id);
        const payrollPosCheck = await Position.findById(payrollPos._id);
        assert.strictEqual(hrPosCheck.workSchedule.saturday.workingDay, true, "HR position Saturday schedule should be true");
        assert.strictEqual(payrollPosCheck.workSchedule.saturday.workingDay, false, "Payroll position Saturday schedule should be false");
        console.log("✓ TEST 18 PASSED: Changing one position's schedule does not affect another.");

        // 19: Time format validation tests
        const invalidTimeRes = await request(`/api/v1/positions/${hrPos._id}`, {
            method: "PATCH",
            headers: { Authorization: `Bearer ${adminToken}` },
            body: {
                name: hrPos.name,
                rosterEligible: false,
                workSchedule: {
                    monday: { workingDay: true, startTime: "25:00", endTime: "18:00" },
                },
            },
        });
        assert.strictEqual(invalidTimeRes.status, 400, "Invalid time format (25:00) must return 400 validation error");

        const missingTimeRes = await request(`/api/v1/positions/${hrPos._id}`, {
            method: "PATCH",
            headers: { Authorization: `Bearer ${adminToken}` },
            body: {
                name: hrPos.name,
                rosterEligible: false,
                workSchedule: {
                    monday: { workingDay: true, startTime: "09:00", endTime: null },
                },
            },
        });
        assert.strictEqual(missingTimeRes.status, 400, "Missing end time when workingDay=true must return 400 validation error");
        console.log("✓ TEST 19 PASSED: Position schedule time validation (HH:mm format & required times) works as expected.");

        // 14: Cross-hospital schedule isolation
        const resCrossHosp = await request(`/api/v1/positions/${hrPos._id}`, {
            method: "PATCH",
            headers: { Authorization: `Bearer ${adminTokenB}` },
            body: {
                name: "Hacked HR",
                workSchedule: { sunday: { workingDay: true, startTime: "09:00", endTime: "18:00" } },
            },
        });
        assert.strictEqual(resCrossHosp.status, 404, "Cross-hospital position access must return 404/denied");
        console.log("✓ TEST 14 PASSED: Cross-hospital position access blocked.");

        // ---------------------------------------------------------------------
        // TEST 21: ROUND-TRIP STRUCTURED SCHEDULE PERSISTENCE REGRESSION TEST
        // ---------------------------------------------------------------------
        const structuredPayload = {
            name: `HR Structured Test ${testTimestamp}`,
            defaultModules: ["hrms"],
            rosterEligible: false,
            workSchedule: {
                monday: { workingDay: true, startTime: "09:00", endTime: "18:00" },
                tuesday: { workingDay: true, startTime: "09:00", endTime: "18:00" },
                wednesday: { workingDay: true, startTime: "09:00", endTime: "18:00" },
                thursday: { workingDay: true, startTime: "09:00", endTime: "18:00" },
                friday: { workingDay: true, startTime: "09:00", endTime: "18:00" },
                saturday: { workingDay: true, startTime: "09:00", endTime: "11:00" },
                sunday: { workingDay: false, startTime: null, endTime: null },
            },
        };

        // 1. Send PATCH request
        const patchRes = await request(`/api/v1/positions/${hrPos._id}`, {
            method: "PATCH",
            headers: { Authorization: `Bearer ${adminToken}` },
            body: structuredPayload,
        });

        assert.strictEqual(patchRes.status, 200, "PATCH position with structured schedule must return 200 OK");
        const patchData = patchRes.body.data;

        // 2. Assert PATCH response structure
        assert.strictEqual(typeof patchData.workSchedule.saturday, "object", "Saturday schedule in PATCH response MUST be an object, not boolean");
        assert.strictEqual(patchData.workSchedule.saturday.workingDay, true, "Saturday workingDay must be true");
        assert.strictEqual(patchData.workSchedule.saturday.startTime, "09:00", "Saturday startTime must be '09:00'");
        assert.strictEqual(patchData.workSchedule.saturday.endTime, "11:00", "Saturday endTime must be '11:00'");

        assert.strictEqual(typeof patchData.workSchedule.sunday, "object", "Sunday schedule in PATCH response MUST be an object, not boolean");
        assert.strictEqual(patchData.workSchedule.sunday.workingDay, false, "Sunday workingDay must be false");
        assert.strictEqual(patchData.workSchedule.sunday.startTime, null, "Sunday startTime must be null");
        assert.strictEqual(patchData.workSchedule.sunday.endTime, null, "Sunday endTime must be null");

        // 3. Perform GET /positions
        const getRes = await request(`/api/v1/positions`, {
            method: "GET",
            headers: { Authorization: `Bearer ${adminToken}` },
        });

        assert.strictEqual(getRes.status, 200, "GET /positions must return 200 OK");
        const fetchedHrPos = getRes.body.data.find(p => p._id === hrPos._id.toString());
        assert.ok(fetchedHrPos, "Fetched HR position must exist in GET response");

        // 4. Assert GET response structure
        assert.strictEqual(typeof fetchedHrPos.workSchedule.saturday, "object", "Saturday schedule in GET response MUST be an object, not boolean");
        assert.strictEqual(fetchedHrPos.workSchedule.saturday.workingDay, true, "GET Saturday workingDay must be true");
        assert.strictEqual(fetchedHrPos.workSchedule.saturday.startTime, "09:00", "GET Saturday startTime must be '09:00'");
        assert.strictEqual(fetchedHrPos.workSchedule.saturday.endTime, "11:00", "GET Saturday endTime must be '11:00'");

        assert.strictEqual(typeof fetchedHrPos.workSchedule.sunday, "object", "Sunday schedule in GET response MUST be an object, not boolean");
        assert.strictEqual(fetchedHrPos.workSchedule.sunday.workingDay, false, "GET Sunday workingDay must be false");
        assert.strictEqual(fetchedHrPos.workSchedule.sunday.startTime, null, "GET Sunday startTime must be null");
        assert.strictEqual(fetchedHrPos.workSchedule.sunday.endTime, null, "GET Sunday endTime must be null");

        // 5. Verify direct database read via Mongoose
        const dbPos = await Position.findById(hrPos._id);
        assert.strictEqual(typeof dbPos.workSchedule.saturday, "object", "Database Saturday schedule MUST be an object, not boolean");
        assert.strictEqual(dbPos.workSchedule.saturday.startTime, "09:00", "DB Saturday startTime must be '09:00'");
        assert.strictEqual(dbPos.workSchedule.saturday.endTime, "11:00", "DB Saturday endTime must be '11:00'");
        assert.strictEqual(dbPos.workSchedule.sunday.workingDay, false, "DB Sunday workingDay must be false");

        console.log("✓ TEST 21 PASSED: Round-trip structured schedule persistence (Frontend -> PATCH -> DB -> GET) verified 100%.");

        // ---------------------------------------------------------------------
        // TEST SET 2: Attendance is not generated from roster, schedules, or leave.
        console.log("\n--- Test Set 2: Attendance module independence ---");

        const now = new Date();
        const targetDateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
        const targetDate = new Date(`${targetDateStr}T00:00:00.000Z`);
        const independentUser = await User.create({
            hospitalId: hospitalA._id,
            name: `Independent Attendance ${testTimestamp}`,
            email: `attendance_independent_${testTimestamp}@test.com`,
            password: defaultPassword,
            role: "employee",
            status: "active",
            modules: ["core", "hrms"],
        });
        const independentEmployee = await Employee.create({
            hospitalId: hospitalA._id,
            userId: independentUser._id,
            firstName: "Independent",
            lastName: "Attendance",
            email: independentUser.email,
            employeeId: `EMP_IND_${String(testTimestamp).slice(-8)}`,
            positionId: hrPos._id,
            dateOfJoining: new Date("2020-01-01T00:00:00.000Z"),
            employmentStatus: "ACTIVE",
            createdBy: adminUser._id,
        });
        independentUser.employeeId = independentEmployee._id;
        await independentUser.save();
        const roster = await require("../src/modules/roster/roster.model").create({
            hospitalId: hospitalA._id,
            title: `Attendance independence ${testTimestamp}`,
            startDate: targetDate,
            endDate: targetDate,
            status: "PUBLISHED",
            createdBy: adminUser._id,
        });
        const rosterAssignment = await require("../src/modules/roster/rosterAssignment.model").create({
            hospitalId: hospitalA._id,
            rosterId: roster._id,
            employeeId: independentEmployee._id,
            date: targetDate,
            shiftTitle: "Morning",
            startTime: "08:00",
            endTime: "16:00",
            dutyArea: "Ward",
            createdBy: adminUser._id,
        });
        const approvedLeave = await Leave.create({
            hospitalId: hospitalA._id, employeeId: independentEmployee._id, leaveType: "CASUAL",
            startDate: targetDate, endDate: targetDate, totalDays: 1, status: "approved",
            reason: "Independent leave record", appliedBy: independentUser._id,
        });

        const generated = await attendanceService.processAutomaticAbsence({
            hospitalId: hospitalA._id, dateStr: targetDateStr,
        });
        assert.deepStrictEqual(generated, []);
        assert.strictEqual(await Attendance.countDocuments({ hospitalId: hospitalA._id, dateStr: targetDateStr }), 0);
        assert.ok(await require("../src/modules/roster/rosterAssignment.model").findById(rosterAssignment._id));
        assert.ok(await Leave.findById(approvedLeave._id));
        const missingPunch = await attendanceService.getTodayAttendance({
            hospitalId: hospitalA._id, employeeId: independentEmployee._id, dateStr: targetDateStr,
        });
        assert.strictEqual(missingPunch, null, "Roster/schedule/leave state must not synthesize attendance");
        console.log("✓ Attendance reads and legacy absence entry point create no records from roster, schedule, or leave data.");

        console.log("\n==================================================================");
        console.log("=== ATTENDANCE INDEPENDENCE TESTS PASSED ===");
        console.log("==================================================================\n");

    } catch (err) {
        console.error("\n❌ TEST SUITE FAILED:", err);
        process.exitCode = 1;
    } finally {
        if (server) {
            server.close();
        }
        await mongoose.disconnect();
    }
};

runTests();
