const http = require("http");
const mongoose = require("mongoose");
const path = require("path");
const assert = require("assert");

require("dotenv").config({ path: path.join(__dirname, "../.env") });

const app = require("../index");
const User = require("../src/modules/auth/user.model");
const AccountDeletionRequest = require("../src/modules/auth/accountDeletionRequest.model");
const Hospital = require("../src/modules/hospital/hospital.model");
const { hashPassword } = require("../src/utils/password");
const { generateToken } = require("../src/utils/jwt");

let server;
let baseUrl;

let adminUser;
let tokenAdmin;

let hrUser;
let tokenHr;

const testTimestamp = Date.now();

const setupTestEnvironment = async () => {
    if (mongoose.connection.readyState === 0) {
        await mongoose.connect(process.env.MONGODB_URI);
    }

    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, resolve));
    const port = server.address().port;
    baseUrl = `http://127.0.0.1:${port}`;

    const passwordHash = await hashPassword("InitialPass@123");

    // Admin user
    adminUser = await User.create({
        name: `Platform Admin ${testTimestamp}`,
        email: `platform_admin_${testTimestamp}@example.com`,
        password: passwordHash,
        role: "admin",
        status: "active",
    });
    tokenAdmin = generateToken({ id: adminUser._id.toString(), role: "admin" });

    // Employee user
    hrUser = await User.create({
        name: `Platform Employee ${testTimestamp}`,
        email: `platform_emp_${testTimestamp}@example.com`,
        password: passwordHash,
        role: "employee",
        status: "active",
        permissions: ["structure.view"],
    });
    tokenHr = generateToken({ id: hrUser._id.toString(), role: "employee" });
};

const cleanupTestEnvironment = async () => {
    try {
        await User.deleteMany({
            email: {
                $in: [adminUser?.email, hrUser?.email],
            },
        });
        await AccountDeletionRequest.deleteMany({
            email: {
                $in: [hrUser?.email, `external_user_${testTimestamp}@example.com`],
            },
        });
    } catch (e) {
        console.error("Cleanup error:", e.message);
    }

    if (server) {
        await new Promise((resolve) => server.close(resolve));
    }
    if (mongoose.connection.readyState !== 0) {
        await mongoose.disconnect();
    }
};

const apiRequest = async (path, options = {}) => {
    const url = `${baseUrl}${path}`;
    const headers = { "Content-Type": "application/json", ...options.headers };
    const fetchOptions = {
        method: options.method || "GET",
        headers,
    };
    if (options.body) {
        fetchOptions.body = JSON.stringify(options.body);
    }
    const res = await fetch(url, fetchOptions);
    const text = await res.text();
    let data;
    try {
        data = JSON.parse(text);
    } catch {
        data = text;
    }
    return { status: res.status, data };
};

const runTests = async () => {
    console.log("Starting Core Platform Test Suite (Auth, Profile, Password, Modules)...");
    let passed = 0;
    let failed = 0;

    const test = async (name, fn) => {
        try {
            await fn();
            console.log(`  ✓ ${name}`);
            passed++;
        } catch (err) {
            console.error(`  ✗ ${name}`);
            console.error("    Error:", err.message);
            failed++;
        }
    };

    try {
        await setupTestEnvironment();

        await test("Canonical mounts resolve and retain authentication", async () => {
            const canonicalPaths = [
                "/api/v1/auth/me",
                "/api/v1/hospitals/me",
                "/api/v1/hospitals/not-a-hospital-id/floors",
                "/api/v1/super-admin/hospitals",
                "/api/v1/modules",
                "/api/v1/hrms/leaves/my",
                "/api/v1/hrms/attendance/today",
                "/api/v1/hrms/rosters/my-roster",
                "/api/v1/hrms/roster-templates",
                "/api/v1/hrms/employees",
                "/api/v1/positions",
                "/api/v1/access-management/users",
            ];

            for (const path of canonicalPaths) {
                const res = await apiRequest(path);
                assert.strictEqual(res.status, 401, `${path} should resolve and require authentication`);
            }
        });

        await test("Noncanonical and legacy API mounts return 404", async () => {
            const removedPaths = [
                "/api/auth/me",
                "/api/hospitals/me",
                "/api/super-admin/hospitals",
                "/api/modules",
                "/api/hrms/leaves/my",
                "/api/v1/leaves/my",
                "/api/leaves/my",
                "/api/hrms/attendance/today",
                "/api/v1/attendance/today",
                "/api/attendance/today",
                "/api/rosters/my-roster",
                "/api/v1/rosters/my-roster",
                "/api/hrms/rosters/my-roster",
                "/api/roster-templates",
                "/api/v1/roster-templates",
                "/api/hrms/roster-templates",
                "/api/hrms/employees",
                "/api/positions",
                "/api/access-management/users",
            ];

            for (const path of removedPaths) {
                const res = await apiRequest(path);
                assert.strictEqual(res.status, 404, `${path} must not be mounted`);
            }
        });

        // 1. Profile Retrieval (Me)
        await test("TEST 1: GET /api/v1/auth/me returns authenticated profile", async () => {
            const res = await apiRequest("/api/v1/auth/me", {
                headers: { Authorization: `Bearer ${tokenAdmin}` },
            });
            assert.strictEqual(res.status, 200);
            assert.strictEqual(res.data.success, true);
            assert.strictEqual(res.data.data.email, adminUser.email);
            assert.strictEqual(res.data.data.role, "admin");
        });

        // 2. Profile Update (Name, Phone, Aadhar, Registration No, Address)
        await test("TEST 2: PATCH /api/v1/auth/profile updates user profile", async () => {
            const res = await apiRequest("/api/v1/auth/profile", {
                method: "PATCH",
                headers: { Authorization: `Bearer ${tokenAdmin}` },
                body: {
                    name: `Updated Admin Name ${testTimestamp}`,
                    phone: "+91 9876543210",
                    aadharNumber: "1234 5678 9012",
                    registrationNumber: "MCI-778899",
                    address: "120 Residency Road, Indore, MP",
                },
            });
            assert.strictEqual(res.status, 200);
            assert.strictEqual(res.data.success, true);
            assert.strictEqual(res.data.data.name, `Updated Admin Name ${testTimestamp}`);
            assert.strictEqual(res.data.data.phone, "+91 9876543210");
            assert.strictEqual(res.data.data.aadharNumber, "123456789012");
            assert.strictEqual(res.data.data.registrationNumber, "MCI-778899");
            assert.strictEqual(res.data.data.address, "120 Residency Road, Indore, MP");

            const meRes = await apiRequest("/api/v1/auth/me", {
                headers: { Authorization: `Bearer ${tokenAdmin}` },
            });
            assert.strictEqual(meRes.status, 200);
            assert.strictEqual(meRes.data.data.aadharNumber, "123456789012");
            assert.strictEqual(meRes.data.data.registrationNumber, "MCI-778899");
            assert.strictEqual(meRes.data.data.address, "120 Residency Road, Indore, MP");
        });

        // 2B. Profile Update Validation (Invalid Aadhar Number)
        await test("TEST 2B: PATCH /api/v1/auth/profile rejects non-12-digit aadharNumber with 400", async () => {
            const res = await apiRequest("/api/v1/auth/profile", {
                method: "PATCH",
                headers: { Authorization: `Bearer ${tokenAdmin}` },
                body: {
                    aadharNumber: "12345",
                },
            });
            assert.strictEqual(res.status, 400);
            assert.strictEqual(res.data.success, false);
        });

        // 3. Profile Update Validation (Empty Name)
        await test("TEST 3: PATCH /api/v1/auth/profile rejects empty name with 400", async () => {
            const res = await apiRequest("/api/v1/auth/profile", {
                method: "PATCH",
                headers: { Authorization: `Bearer ${tokenAdmin}` },
                body: {
                    name: "   ",
                },
            });
            assert.strictEqual(res.status, 400);
            assert.strictEqual(res.data.success, false);
        });

        // 4. Password Change - Incorrect Current Password
        await test("TEST 4: POST /api/v1/auth/change-password fails if current password is wrong", async () => {
            const res = await apiRequest("/api/v1/auth/change-password", {
                method: "POST",
                headers: { Authorization: `Bearer ${tokenAdmin}` },
                body: {
                    currentPassword: "WrongPassword@123",
                    newPassword: "BrandNewPassword@456",
                },
            });
            assert.strictEqual(res.status, 400);
            assert.strictEqual(res.data.success, false);
            assert(res.data.message.includes("does not match"));
        });

        // 5. Password Change - Short New Password (< 6 chars)
        await test("TEST 5: POST /api/v1/auth/change-password rejects new password < 6 chars", async () => {
            const res = await apiRequest("/api/v1/auth/change-password", {
                method: "POST",
                headers: { Authorization: `Bearer ${tokenAdmin}` },
                body: {
                    currentPassword: "InitialPass@123",
                    newPassword: "123",
                },
            });
            assert.strictEqual(res.status, 400);
            assert.strictEqual(res.data.success, false);
            assert(res.data.message.includes("at least 6 characters"));
        });

        // 6. Password Change - Successful
        await test("TEST 6: POST /api/v1/auth/change-password successfully updates password", async () => {
            const res = await apiRequest("/api/v1/auth/change-password", {
                method: "POST",
                headers: { Authorization: `Bearer ${tokenAdmin}` },
                body: {
                    currentPassword: "InitialPass@123",
                    newPassword: "BrandNewPassword@456",
                },
            });
            assert.strictEqual(res.status, 200);
            assert.strictEqual(res.data.success, true);
            assert(res.data.message.includes("successfully"));
        });

        // 7. Login with New Password
        await test("TEST 7: User can log in with new password", async () => {
            const res = await apiRequest("/api/v1/auth/login", {
                method: "POST",
                body: {
                    email: adminUser.email,
                    password: "BrandNewPassword@456",
                },
            });
            assert.strictEqual(res.status, 200);
            assert.strictEqual(res.data.success, true);
            assert(res.data.data.token, "Must receive auth token");
        });

        // 8. Module Foundation - GET /api/v1/modules
        await test("TEST 8: GET /api/v1/modules returns catalog with core, hospital_structure, and hrms enabled", async () => {
            const res = await apiRequest("/api/v1/modules", {
                headers: { Authorization: `Bearer ${tokenAdmin}` },
            });
            assert.strictEqual(res.status, 200);
            assert.strictEqual(res.data.success, true);
            const { modules, totalCount, activeModulesCount } = res.data.data;
            assert.strictEqual(totalCount, 4);
            assert.strictEqual(activeModulesCount, 3); // core + hospital_structure + hrms (all enabled for Phase 1)

            const coreMod = modules.find((m) => m.key === "core");
            assert(coreMod, "Core module must exist");
            assert.strictEqual(coreMod.isEnabled, true);
            assert.strictEqual(coreMod.isAccessible, true);

            const hrmsMod = modules.find((m) => m.key === "hrms");
            assert(hrmsMod, "HRMS module must exist in foundation");
            assert.strictEqual(hrmsMod.isEnabled, true); // Phase 1: hrms is now enabled
        });

        // 9. Module Foundation - Permission-aware accessibility for HR
        await test("TEST 9: Module accessibility reflects HR permissions (structure.view)", async () => {
            const res = await apiRequest("/api/v1/modules", {
                headers: { Authorization: `Bearer ${tokenHr}` },
            });
            assert.strictEqual(res.status, 200);
            const { modules } = res.data.data;
            const structMod = modules.find((m) => m.key === "hospital_structure");
            assert.strictEqual(structMod.isAccessible, true, "HR with structure.view should have structure accessible");
        });

        // 10. Module Foundation - GET /api/v1/modules/:moduleKey
        await test("TEST 10: GET /api/v1/modules/:moduleKey returns single module metadata", async () => {
            const res = await apiRequest("/api/v1/modules/core", {
                headers: { Authorization: `Bearer ${tokenAdmin}` },
            });
            assert.strictEqual(res.status, 200);
            assert.strictEqual(res.data.success, true);
            assert.strictEqual(res.data.data.key, "core");
            assert.strictEqual(res.data.data.isCore, true);
        });

        // 11. Module Foundation - Non-existent module returns 404
        await test("TEST 11: GET /api/v1/modules/non_existent returns 404", async () => {
            const res = await apiRequest("/api/v1/modules/non_existent", {
                headers: { Authorization: `Bearer ${tokenAdmin}` },
            });
            assert.strictEqual(res.status, 404);
            assert.strictEqual(res.data.success, false);
        });

        // 12. Unauthenticated request to /api/v1/modules returns 401
        await test("TEST 12: Unauthenticated GET /api/v1/modules returns 401", async () => {
            const res = await apiRequest("/api/v1/modules");
            assert.strictEqual(res.status, 401);
        });

        // 13. Account Deletion Request - Validation fails without confirmation or invalid email
        await test("TEST 13: POST /api/v1/auth/delete-account-request enforces confirmation and valid email", async () => {
            const missingConfirm = await apiRequest("/api/v1/auth/delete-account-request", {
                method: "POST",
                body: { fullName: "Test User", email: hrUser.email, confirmed: false },
            });
            assert.strictEqual(missingConfirm.status, 400);

            const invalidEmail = await apiRequest("/api/v1/auth/delete-account-request", {
                method: "POST",
                body: { fullName: "Test User", email: "bad-email", confirmed: true },
            });
            assert.strictEqual(invalidEmail.status, 400);
        });

        // 14. Account Deletion Request - Persists request and links existing user safely
        await test("TEST 14: POST /api/v1/auth/delete-account-request persists request with reference ID", async () => {
            const res = await apiRequest("/api/v1/auth/delete-account-request", {
                method: "POST",
                body: {
                    fullName: "Platform Employee",
                    email: hrUser.email,
                    hospitalOrEmployeeId: "EMP-99",
                    reason: "left_organization",
                    confirmed: true,
                },
            });
            assert.strictEqual(res.status, 201);
            assert.strictEqual(res.data.success, true);
            assert.ok(res.data.data.referenceId.startsWith("VDN-DEL-"));
            assert.strictEqual(res.data.data.status, "PENDING");
            assert.strictEqual(res.data.data.processingWindowDays, 30);

            const stored = await AccountDeletionRequest.findOne({
                referenceId: res.data.data.referenceId,
            }).lean();
            assert.ok(stored);
            assert.strictEqual(stored.userId.toString(), hrUser._id.toString());

            // Repeat request reuses pending reference idempotently
            const repeat = await apiRequest("/api/v1/auth/delete-account-request", {
                method: "POST",
                body: {
                    fullName: "Platform Employee",
                    email: hrUser.email,
                    confirmed: true,
                },
            });
            assert.strictEqual(repeat.status, 201);
            assert.strictEqual(repeat.data.data.referenceId, res.data.data.referenceId);
        });

        // 15. Account Deletion Request - Non-existent email returns generic success without enumeration leak
        await test("TEST 15: POST /api/v1/auth/delete-account-request handles unknown email safely", async () => {
            const unknownEmail = `external_user_${testTimestamp}@example.com`;
            const res = await apiRequest("/api/v1/auth/delete-account-request", {
                method: "POST",
                body: {
                    fullName: "External Requester",
                    email: unknownEmail,
                    confirmed: true,
                },
            });
            assert.strictEqual(res.status, 201);
            assert.strictEqual(res.data.success, true);
            assert.ok(res.data.data.referenceId.startsWith("VDN-DEL-"));
        });
    } finally {
        await cleanupTestEnvironment();
    }

    console.log(`\nCore Platform Test results: ${passed} passed, ${failed} failed.\n`);
    if (failed > 0) {
        process.exit(1);
    }
};

runTests().catch((err) => {
    console.error("Test fatal error:", err);
    process.exit(1);
});
