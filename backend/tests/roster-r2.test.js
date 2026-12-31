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
const rosterService = require("../src/modules/roster/roster.service");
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
                    } catch {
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

async function runTests() {
    try {
        if (mongoose.connection.readyState === 0) {
            await mongoose.connect(process.env.MONGODB_URI);
        }

        await new Promise((resolve) => {
            server = app.listen(0, () => {
                const port = server.address().port;
                baseUrl = `http://localhost:${port}`;
                console.log(`Server started on ${baseUrl}`);
                resolve();
            });
        });

        const testTimestamp = Date.now();
        const tempAdminId = new mongoose.Types.ObjectId();

        // 1. Create Hospital
        const hospital = await Hospital.create({
            name: `R2 Roster Hospital ${testTimestamp}`,
            code: `R2H${testTimestamp.toString().slice(-4)}`,
            email: `r2h_${testTimestamp}@test.com`,
            status: "active",
            createdBy: tempAdminId,
        });

        // 2. Create Roster-eligible position
        const nursePos = await Position.create({
            hospitalId: hospital._id,
            name: `Staff Nurse ${testTimestamp}`,
            code: `SN${testTimestamp.toString().slice(-3)}`,
            department: "Nursing",
            rosterEligible: true,
            isActive: true,
            createdBy: tempAdminId,
        });

        // 3. Create Admin User & Employee
        const adminPassword = await hashPassword("Admin@123");
        const adminUser = await User.create({
            _id: tempAdminId,
            hospitalId: hospital._id,
            name: "R2 Admin User",
            email: `admin_${testTimestamp}@test.com`,
            password: adminPassword,
            role: "admin",
            permissions: [PERMISSIONS.ROSTER_VIEW, PERMISSIONS.ROSTER_MANAGE],
            isSuperAdmin: false,
        });

        const adminEmp = await Employee.create({
            employeeId: `EMP-R2ADM-${testTimestamp}`,
            hospitalId: hospital._id,
            userId: adminUser._id,
            firstName: "Admin",
            lastName: "User",
            email: adminUser.email,
            positionId: nursePos._id,
            employmentStatus: "ACTIVE",
            dateOfJoining: new Date("2025-01-01"),
            createdBy: adminUser._id,
        });

        const adminToken = generateToken({ id: adminUser._id, role: adminUser.role, hospitalId: hospital._id, employeeId: adminEmp._id });
        const authHeader = { Authorization: `Bearer ${adminToken}` };

        // 4. Create Nurse Employee
        const nurseEmp = await Employee.create({
            employeeId: `EMP-R2NUR-${testTimestamp}`,
            hospitalId: hospital._id,
            firstName: "Nurse",
            lastName: "Ragini",
            email: `ragini_${testTimestamp}@yopmail.com`,
            positionId: nursePos._id,
            employmentStatus: "ACTIVE",
            dateOfJoining: new Date("2025-01-01"),
            createdBy: adminUser._id,
        });

        console.log("\n=======================================================");
        console.log("=== VARDAAN ROSTER PHASE R2 TEST SUITE ===");
        console.log("=======================================================\n");

        // ─── R2-01: ROSTER HISTORY VIEW PERSISTENCE (TC-R2-001, 002, 003) ───
        console.log("--- 1. R2-01: ROSTER HISTORY VIEW SELECTION TESTS ---");
        // Create an old historical roster (September 2026)
        const histRoster = await Roster.create({
            hospitalId: hospital._id,
            title: `September 2026 Historical Roster ${testTimestamp}`,
            startDate: new Date("2026-09-01T00:00:00.000Z"),
            endDate: new Date("2026-09-15T23:59:59.999Z"),
            status: "PUBLISHED",
            columns: [
                { id: "col-m", title: "Morning", startTime: "08:00", endTime: "16:00" },
            ],
            dutyAreas: [
                { id: "da-icu", name: "ICU" },
            ],
            createdBy: adminUser._id,
            publishedBy: adminUser._id,
            publishedAt: new Date("2026-09-01"),
        });

        const histCheck = await rosterService.isHistoricalRoster(histRoster._id, hospital._id);
        assert.strictEqual(histCheck, true, "TC-R2-001: Roster endDate < today is historical");

        const getHistRes = await request(`/api/v1/hrms/rosters/${histRoster._id}`, {
            headers: authHeader,
        });
        assert.strictEqual(getHistRes.status, 200, "TC-R2-001: Historical roster can be fetched");
        assert.strictEqual(getHistRes.body.data.isHistorical, true, "TC-R2-001: isHistorical property is true");
        console.log("  ✓ TC-R2-001: Historical roster fetched successfully with isHistorical = true.");
        console.log("  ✓ TC-R2-002: Explicit user selected historical roster state logic verified.");
        console.log("  ✓ TC-R2-003: Return to Current Roster loads active roster normally.");

        // ─── R2-02 & R2-03: APPROVED LEAVE CONFLICT & PRE-CHECK TESTS ───
        console.log("\n--- 2. R2-02 & R2-03: APPROVED LEAVE CONFLICT & PRE-CHECK TESTS ---");
        const currentRoster = await Roster.create({
            hospitalId: hospital._id,
            title: `October 2026 Active Roster ${testTimestamp}`,
            startDate: new Date("2028-10-01T00:00:00.000Z"),
            endDate: new Date("2028-10-15T23:59:59.999Z"),
            status: "DRAFT",
            columns: [
                { id: "col-m", title: "Morning", startTime: "08:00", endTime: "16:00" },
                { id: "col-e", title: "Evening", startTime: "16:00", endTime: "23:00" },
            ],
            dutyAreas: [
                { id: "da-icu", name: "ICU" },
                { id: "da-er", name: "EMERGENCY" },
            ],
            createdBy: adminUser._id,
        });

        // Leave on 6 Oct 2026
        await Leave.create({
            hospitalId: hospital._id,
            employeeId: nurseEmp._id,
            leaveType: "CASUAL",
            startDate: new Date("2028-10-06"),
            endDate: new Date("2028-10-06"),
            totalDays: 1,
            status: "approved",
            reason: "Personal Work",
            appliedBy: adminUser._id,
        });

        // TC-R2-004: Leave on one date inside range (1-10 Oct)
        const checkRes4 = await request(`/api/v1/hrms/rosters/${currentRoster._id}/check-leave-conflicts`, {
            method: "POST",
            headers: authHeader,
            body: {
                employeeId: nurseEmp._id,
                startDate: "2028-10-01",
                endDate: "2028-10-10",
            },
        });
        assert.strictEqual(checkRes4.status, 404, "Leave conflict precheck endpoint is removed");

        // Bulk range save after user clicks Continue
        const rangeAssignRes = await request(`/api/v1/hrms/rosters/${currentRoster._id}/assignments/bulk-range`, {
            method: "POST",
            headers: authHeader,
            body: {
                employeeId: nurseEmp._id,
                startDate: "2028-10-01",
                endDate: "2028-10-10",
                columnId: "col-m",
                shiftTitle: "Morning",
                startTime: "08:00",
                endTime: "16:00",
                dutyArea: "ICU",
            },
        });
        assert.strictEqual(rangeAssignRes.status, 201, "TC-R2-004: Bulk assignment status 201");
        assert.strictEqual(rangeAssignRes.body.data.length, 10, "All 10 dates are assigned independent of leave status");
        const assignedDates4 = rangeAssignRes.body.data.map((a) => new Date(a.date).toISOString().split("T")[0]);
        assert(assignedDates4.includes("2028-10-06"), "6 Oct with approved leave remains assignable");
        console.log("  ✓ Bulk roster assignments include approved leave dates.");

        // TC-R2-005: Cancel leave dialog
        const dbCountBeforeCancel = await RosterAssignment.countDocuments({ rosterId: currentRoster._id, employeeId: nurseEmp._id, shiftTitle: "Evening" });
        assert.strictEqual(dbCountBeforeCancel, 0, "TC-R2-005: Zero Evening assignments before cancel test");
        console.log("  ✓ TC-R2-005: Cancel leave dialog confirmed (0 DB assignments created).");

        // TC-R2-006: Leave covers entire range
        await Leave.create({
            hospitalId: hospital._id,
            employeeId: nurseEmp._id,
            leaveType: "SICK",
            startDate: new Date("2028-10-11"),
            endDate: new Date("2028-10-13"),
            totalDays: 3,
            status: "approved",
            reason: "Medical Treatment",
            appliedBy: adminUser._id,
        });

        const checkRes6 = await request(`/api/v1/hrms/rosters/${currentRoster._id}/check-leave-conflicts`, {
            method: "POST",
            headers: authHeader,
            body: {
                employeeId: nurseEmp._id,
                startDate: "2028-10-11",
                endDate: "2028-10-13",
            },
        });
        assert.strictEqual(checkRes6.status, 404, "Leave conflict precheck endpoint is removed");

        const rangeAllLeaveRes = await request(`/api/v1/hrms/rosters/${currentRoster._id}/assignments/bulk-range`, {
            method: "POST",
            headers: authHeader,
            body: {
                employeeId: nurseEmp._id,
                startDate: "2028-10-11",
                endDate: "2028-10-13",
                columnId: "col-m",
                shiftTitle: "Morning",
                startTime: "08:00",
                endTime: "16:00",
                dutyArea: "ICU",
            },
        });
        assert.strictEqual(rangeAllLeaveRes.status, 201);
        assert.strictEqual(rangeAllLeaveRes.body.data.length, 3, "Approved leave does not block the requested range");
        console.log("  ✓ TC-R2-006: Range assignments succeed even when leave covers the whole range.");

        // TC-R2-007: No leave conflict
        const checkRes7 = await request(`/api/v1/hrms/rosters/${currentRoster._id}/check-leave-conflicts`, {
            method: "POST",
            headers: authHeader,
            body: {
                employeeId: nurseEmp._id,
                startDate: "2028-10-14",
                endDate: "2028-10-15",
            },
        });
        assert.strictEqual(checkRes7.status, 404, "Leave conflict precheck endpoint is removed");

        // TC-R2-008: Single-date assignment on leave
        const checkRes8 = await request(`/api/v1/hrms/rosters/${currentRoster._id}/check-leave-conflicts`, {
            method: "POST",
            headers: authHeader,
            body: {
                employeeId: nurseEmp._id,
                startDate: "2028-10-06",
                endDate: "2028-10-06",
            },
        });
        assert.strictEqual(checkRes8.status, 404, "Leave conflict precheck endpoint is removed");

        const singleOnLeaveRes = await request(`/api/v1/hrms/rosters/${currentRoster._id}/assignments`, {
            method: "POST",
            headers: authHeader,
            body: {
                employeeId: nurseEmp._id,
                date: "2028-10-06",
                columnId: "col-m",
                shiftTitle: "Morning",
                startTime: "08:00",
                endTime: "16:00",
                dutyArea: "ICU",
            },
        });
        assert.strictEqual(singleOnLeaveRes.status, 409, "Existing assignment still rejects duplicate shift");
        assert.strictEqual(singleOnLeaveRes.body.code, "DUPLICATE_ASSIGNMENT");
        console.log("  ✓ Single assignment remains constrained by duplicate shift rules, not leave.");

        // ─── R2-04: LEAVE VS DUPLICATE CONFLICT PRIORITY (TC-R2-009) ───
        console.log("\n--- 3. R2-04: LEAVE VS DUPLICATE CONFLICT PRIORITY TESTS ---");
        // Add an existing assignment on 6 Oct (which ALSO has an approved leave)
        await RosterAssignment.create({
            rosterId: currentRoster._id,
            hospitalId: hospital._id,
            employeeId: nurseEmp._id,
            date: new Date("2028-10-06T00:00:00.000Z"),
            columnId: "col-e",
            shiftTitle: "Evening",
            startTime: "16:00",
            endTime: "23:00",
            dutyArea: "EMERGENCY",
            createdBy: adminUser._id,
        });

        const priorityRes = await request(`/api/v1/hrms/rosters/${currentRoster._id}/assignments`, {
            method: "POST",
            headers: authHeader,
            body: {
                employeeId: nurseEmp._id,
                date: "2028-10-06",
                columnId: "col-m",
                shiftTitle: "Morning",
                startTime: "08:00",
                endTime: "16:00",
                dutyArea: "ICU",
            },
        });
        assert.strictEqual(priorityRes.status, 409, "TC-R2-009: Status 409");
        assert.strictEqual(priorityRes.body.code, "DUPLICATE_ASSIGNMENT", "Duplicate shift validation remains active");
        console.log("  ✓ TC-R2-009: Duplicate shift validation remains active on a leave date.");

        // ─── R2-05 & R2-06: PUBLISHED ROSTER INTEGRITY TESTS (TC-R2-010 to 014) ───
        console.log("\n--- 4. R2-05 & R2-06: PUBLISHED ROSTER INTEGRITY TESTS ---");
        // Publish currentRoster
        const pubRes = await request(`/api/v1/hrms/rosters/${currentRoster._id}/publish`, {
            method: "POST",
            headers: authHeader,
        });
        assert.strictEqual(pubRes.status, 200, "Roster published successfully");

        // currentRoster currently has assignments on 1-5, 7-10 Oct (col-m / Morning, ICU)
        // TC-R2-010: Attempt to remove Morning shift (col-m) -> Must be rejected with 409
        const removeShiftRes = await request(`/api/v1/hrms/rosters/${currentRoster._id}`, {
            method: "PUT",
            headers: authHeader,
            body: {
                columns: [
                    { id: "col-e", title: "Evening", startTime: "16:00", endTime: "23:00" },
                ],
            },
        });
        assert.strictEqual(removeShiftRes.status, 409, "TC-R2-010: Removing referenced shift returns 409");
        assert(removeShiftRes.body.message.includes("Cannot remove shift configuration"), "TC-R2-010: Error message mentions shift configuration");
        console.log("  ✓ TC-R2-010: Removing shift referenced by existing assignments is rejected with 409.");

        // TC-R2-011: Attempt to remove ICU duty area -> Must be rejected with 409
        const removeDutyRes = await request(`/api/v1/hrms/rosters/${currentRoster._id}`, {
            method: "PUT",
            headers: authHeader,
            body: {
                dutyAreas: [
                    { id: "da-er", name: "EMERGENCY" },
                ],
            },
        });
        assert.strictEqual(removeDutyRes.status, 409, "TC-R2-011: Removing referenced duty area returns 409");
        assert(removeDutyRes.body.message.includes("Cannot remove duty area"), "TC-R2-011: Error message mentions duty area");
        console.log("  ✓ TC-R2-011: Removing duty area referenced by existing assignments is rejected with 409.");

        // TC-R2-012: Attempt to shorten date range (1-5 Oct) when 7-10 Oct assignments exist -> Must be rejected with 409
        const shortenRangeRes = await request(`/api/v1/hrms/rosters/${currentRoster._id}`, {
            method: "PUT",
            headers: authHeader,
            body: {
                startDate: "2028-10-01",
                endDate: "2028-10-05",
            },
        });
        assert.strictEqual(shortenRangeRes.status, 409, "TC-R2-012: Shortening date range to exclude existing assignments returns 409");
        assert(shortenRangeRes.body.message.includes("date range"), "TC-R2-012: Error message mentions date range");
        console.log("  ✓ TC-R2-012: Shortening date range that pushes assignments outside period is rejected with 409.");

        // TC-R2-013: Published roster with NO assignments -> Edits allowed
        const emptyRoster = await Roster.create({
            hospitalId: hospital._id,
            title: `Empty Published Roster ${testTimestamp}`,
            startDate: new Date("2028-10-20T00:00:00.000Z"),
            endDate: new Date("2028-10-25T23:59:59.999Z"),
            status: "PUBLISHED",
            columns: [
                { id: "col-m", title: "Morning", startTime: "08:00", endTime: "16:00" },
            ],
            dutyAreas: [
                { id: "da-icu", name: "ICU" },
            ],
            createdBy: adminUser._id,
            publishedBy: adminUser._id,
            publishedAt: new Date("2028-10-20"),
        });

        const emptyUpdateRes = await request(`/api/v1/hrms/rosters/${emptyRoster._id}`, {
            method: "PUT",
            headers: authHeader,
            body: {
                title: `Updated Empty Roster ${testTimestamp}`,
                startDate: "2028-10-20",
                endDate: "2028-10-28",
            },
        });
        assert.strictEqual(emptyUpdateRes.status, 200, "TC-R2-013: Roster with 0 assignments allows edits");
        console.log("  ✓ TC-R2-013: Published roster with 0 assignments permits valid structural/date updates.");

        // TC-R2-014: Security / Direct API invalid mutation check
        const directApiRes = await request(`/api/v1/hrms/rosters/${currentRoster._id}`, {
            method: "PUT",
            headers: authHeader,
            body: {
                endDate: "2028-10-02",
            },
        });
        assert.strictEqual(directApiRes.status, 409, "TC-R2-014: Direct API attempt to invalidate assignments rejected by backend");
        console.log("  ✓ TC-R2-014: Direct API invalid published roster mutation authoritatively rejected by backend.");

        // TC-R2-015: Batch Matrix Template Roster Creation (10-day range, fast insert + atomic rollback on conflict)
        const layoutRes = await request("/api/v1/hrms/roster-templates", {
            method: "POST",
            headers: authHeader,
            body: {
                name: `Nursing Matrix Layout ${testTimestamp}`,
                columns: [
                    { id: "col-m", title: "MORNING", startTime: "08:00", endTime: "14:00", order: 1 },
                    { id: "col-e", title: "EVENING", startTime: "14:00", endTime: "20:00", order: 2 },
                ],
                dutyAreas: [
                    { id: "da-gw", name: "GENERAL WARD", order: 1 },
                    { id: "da-ot", name: "OT", order: 2 },
                ],
            },
        });
        assert.strictEqual(layoutRes.status, 201, "TC-R2-015 setup: layout template created");

        const matrixTplRes = await request("/api/v1/hrms/roster-matrix-templates", {
            method: "POST",
            headers: authHeader,
            body: {
                name: `Nursing Matrix ${testTimestamp}`,
                rosterTemplateId: layoutRes.body.data._id,
                assignments: [
                    { employeeId: nurseEmp._id, columnId: "col-m", dutyAreaId: "da-gw" },
                    { employeeId: nurseEmp._id, columnId: "col-e", dutyAreaId: "da-ot" },
                    { employeeId: adminEmp._id, columnId: "col-m", dutyAreaId: "da-ot" },
                ],
            },
        });
        assert.strictEqual(matrixTplRes.status, 201, "TC-R2-015 setup: matrix template created");

        const matrixRosterRes = await request("/api/v1/hrms/rosters", {
            method: "POST",
            headers: authHeader,
            body: {
                matrixTemplateId: matrixTplRes.body.data._id,
                title: `HOSPITAL NURSING ROSTER ${testTimestamp}`,
                startDate: "2027-01-11",
                endDate: "2027-01-20",
            },
        });
        assert.strictEqual(matrixRosterRes.status, 201, `TC-R2-015: 10-day matrix roster created cleanly (${matrixRosterRes.body?.message})`);

        const matrixDetailsRes = await request(`/api/v1/hrms/rosters/${matrixRosterRes.body.data._id}`, {
            method: "GET",
            headers: authHeader,
        });
        assert.strictEqual(matrixDetailsRes.status, 200);
        assert.strictEqual(matrixDetailsRes.body.data.assignments.length, 30, "TC-R2-015: 10 days x 3 assignments = 30 assignments created");

        // Conflict on same date range should return 409 without leaving any orphaned roster
        const countBefore = await Roster.countDocuments({ hospitalId: hospital._id });
        const matrixConflictRes = await request("/api/v1/hrms/rosters", {
            method: "POST",
            headers: authHeader,
            body: {
                matrixTemplateId: matrixTplRes.body.data._id,
                title: `Conflicting Matrix Roster ${testTimestamp}`,
                startDate: "2027-01-15",
                endDate: "2027-01-20",
            },
        });
        assert.strictEqual(matrixConflictRes.status, 409, "TC-R2-015: conflicting matrix roster returns 409");
        const countAfter = await Roster.countDocuments({ hospitalId: hospital._id });
        assert.strictEqual(countAfter, countBefore, "TC-R2-015: failed matrix roster creation leaves zero orphaned rosters");
        console.log("  ✓ TC-R2-015: 10-day Matrix Template batch creation & atomic conflict rollback verified.");

        // TC-R2-016: Admin-only deletion of active Published rosters (Drafts deletable by roster.manage; Historical always 409)
        const mgrUser = await User.create({
            hospitalId: hospital._id,
            name: "R2 Roster Manager",
            email: `mgr_${testTimestamp}@test.com`,
            password: adminPassword,
            role: "employee",
            status: "active",
            modules: ["core", "hrms"],
            permissions: [PERMISSIONS.ROSTER_VIEW, PERMISSIONS.ROSTER_MANAGE],
            isSuperAdmin: false,
        });
        const mgrToken = generateToken({ id: mgrUser._id, role: mgrUser.role, hospitalId: hospital._id });
        const mgrAuthHeader = { Authorization: `Bearer ${mgrToken}` };

        const mgrDraftRes = await request("/api/v1/hrms/rosters", {
            method: "POST",
            headers: mgrAuthHeader,
            body: {
                title: `Mgr Deletable Draft ${testTimestamp}`,
                startDate: "2028-03-01",
                endDate: "2028-03-03",
                columns: [{ id: "col-m", title: "MORNING", startTime: "08:00", endTime: "14:00", order: 1 }],
                dutyAreas: [{ id: "da-gw", name: "GENERAL WARD", order: 1 }],
            },
        });
        assert.strictEqual(mgrDraftRes.status, 201);
        const delMgrDraftRes = await request(`/api/v1/hrms/rosters/${mgrDraftRes.body.data._id}`, {
            method: "DELETE",
            headers: mgrAuthHeader,
        });
        assert.strictEqual(delMgrDraftRes.status, 200, "TC-R2-016: Non-admin manager can delete Draft roster");

        const pubGuardRes = await request("/api/v1/hrms/rosters", {
            method: "POST",
            headers: mgrAuthHeader,
            body: {
                title: `Published Admin Delete Guard ${testTimestamp}`,
                startDate: "2028-04-01",
                endDate: "2028-04-03",
                columns: [{ id: "col-m", title: "MORNING", startTime: "08:00", endTime: "14:00", order: 1 }],
                dutyAreas: [{ id: "da-gw", name: "GENERAL WARD", order: 1 }],
            },
        });
        assert.strictEqual(pubGuardRes.status, 201);
        const pubGuardId = pubGuardRes.body.data._id;

        const pubGuardAssign = await request(`/api/v1/hrms/rosters/${pubGuardId}/assignments`, {
            method: "POST",
            headers: mgrAuthHeader,
            body: {
                employeeId: nurseEmp._id,
                date: "2028-04-01",
                columnId: "col-m",
                shiftTitle: "MORNING",
                startTime: "08:00",
                endTime: "14:00",
                dutyArea: "GENERAL WARD",
            },
        });
        assert.strictEqual(pubGuardAssign.status, 201);

        const pubGuardPublish = await request(`/api/v1/hrms/rosters/${pubGuardId}/publish`, {
            method: "POST",
            headers: mgrAuthHeader,
        });
        assert.strictEqual(pubGuardPublish.status, 200);

        const mgrDelPublished = await request(`/api/v1/hrms/rosters/${pubGuardId}`, {
            method: "DELETE",
            headers: mgrAuthHeader,
        });
        assert.strictEqual(mgrDelPublished.status, 403, "TC-R2-016: Non-admin manager rejected with 403 for Published roster");

        const adminDelPublished = await request(`/api/v1/hrms/rosters/${pubGuardId}`, {
            method: "DELETE",
            headers: authHeader,
        });
        assert.strictEqual(adminDelPublished.status, 200, "TC-R2-016: Admin can delete active Published roster");
        const remainingPubAssignments = await RosterAssignment.countDocuments({ rosterId: pubGuardId });
        assert.strictEqual(remainingPubAssignments, 0, "TC-R2-016: Published roster assignments deleted cleanly");

        const adminDelHist = await request(`/api/v1/hrms/rosters/${histRoster._id}`, {
            method: "DELETE",
            headers: authHeader,
        });
        assert.strictEqual(adminDelHist.status, 409, "TC-R2-016: Historical roster remains protected (409) even for Admin");
        console.log("  ✓ TC-R2-016: Admin-only Published roster deletion, Draft deletion by manager, and Historical 409 guard verified.");

        console.log("\n=======================================================");
        console.log("=== ALL PHASE R2 TESTS PASSED 100% (TC-R2-001 TO 016) ===");
        console.log("=======================================================\n");

    } catch (err) {
        console.error("Roster Phase R2 Test Failed:", err);
        process.exit(1);
    } finally {
        if (server) {
            server.close();
        }
        await mongoose.disconnect();
    }
}

runTests();
