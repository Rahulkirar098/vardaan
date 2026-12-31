const mongoose = require("mongoose");

const Floor = require("../modules/structure/floor.model");
const Room = require("../modules/structure/room.model");
const Invitation = require("../modules/auth/invitation.model");
const Position = require("../modules/position/position.model");
const Leave = require("../modules/leave/leave.model");
const Attendance = require("../modules/attendance/attendance.model");
const AttendanceRegularization = require("../modules/attendance/attendanceRegularization.model");
const Roster = require("../modules/roster/roster.model");
const RosterAssignment = require("../modules/roster/rosterAssignment.model");
const RosterTemplate = require("../modules/roster/rosterTemplate.model");

const MONGO_CONNECT_OPTIONS = {
    maxPoolSize: 10,
    minPoolSize: 1,
    serverSelectionTimeoutMS: 8000,
    connectTimeoutMS: 8000,
    socketTimeoutMS: 45000,
};

let isDbConnecting = null;
let indexesMigrated = false;
let indexMigrationPromise = null;

/**
 * Drops the legacy single-shift unique index on `rosterassignments` if present
 * so multi-shift assignments per employee/date are permitted.
 */
const ensureRosterAssignmentIndexes = async () => {
    if (indexesMigrated) return;
    if (indexMigrationPromise) {
        await indexMigrationPromise;
        return;
    }
    indexMigrationPromise = (async () => {
        try {
            const coll = mongoose.connection.db.collection("rosterassignments");
            const indexes = await coll.indexes();
            const legacyIdx = indexes.find((i) => i.name === "hospitalId_1_employeeId_1_date_1");
            if (legacyIdx && legacyIdx.unique) {
                console.log("Dropping legacy unique index hospitalId_1_employeeId_1_date_1 on rosterassignments...");
                await coll.dropIndex("hospitalId_1_employeeId_1_date_1");
                await coll.createIndex(
                    { hospitalId: 1, employeeId: 1, date: 1 },
                    { name: "hospitalId_1_employeeId_1_date_1" }
                );
                console.log("Successfully migrated hospitalId_1_employeeId_1_date_1 to non-unique.");
            }
            indexesMigrated = true;
        } catch {
            // Ignore if collection does not exist yet or index already dropped
        } finally {
            indexMigrationPromise = null;
        }
    })();
    await indexMigrationPromise;
};

/**
 * Lazily connects Mongoose (reusing warm connections in serverless environments).
 */
const connectDB = async () => {
    if (mongoose.connection.readyState === 1) {
        await ensureRosterAssignmentIndexes();
        return;
    }
    if (!isDbConnecting) {
        const mongoUri = process.env.MONGODB_URI;
        if (!mongoUri) {
            throw new Error("MONGODB_URI environment variable is missing");
        }
        isDbConnecting = mongoose.connect(mongoUri, MONGO_CONNECT_OPTIONS).catch((err) => {
            isDbConnecting = null;
            throw err;
        });
    }
    await isDbConnecting;
    await ensureRosterAssignmentIndexes();
};

/**
 * Synchronizes schema indexes on long-running server startup.
 */
const syncAllIndexes = async () => {
    const indexTargets = [
        Floor,
        Room,
        Invitation,
        Position,
        Leave,
        Attendance,
        AttendanceRegularization,
        Roster,
        RosterTemplate,
    ];

    for (const Model of indexTargets) {
        await Model.syncIndexes();
    }
    await ensureRosterAssignmentIndexes();
    await RosterAssignment.syncIndexes();
};

module.exports = {
    MONGO_CONNECT_OPTIONS,
    connectDB,
    ensureRosterAssignmentIndexes,
    syncAllIndexes,
};
