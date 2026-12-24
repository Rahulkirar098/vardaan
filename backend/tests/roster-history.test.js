const assert = require("assert");
const mongoose = require("mongoose");
const Hospital = require("../src/modules/hospital/hospital.model");
const Roster = require("../src/modules/roster/roster.model");
const RosterAssignment = require("../src/modules/roster/rosterAssignment.model");
const Employee = require("../src/modules/employee/employee.model");
const rosterService = require("../src/modules/roster/roster.service");
const { getHospitalTodayDateStr } = require("../src/utils/timezone.utils");

function mockFindByIdLean(model, doc) {
    const orig = model.findById;
    model.findById = () => ({
        select: () => ({ lean: async () => doc }),
        lean: async () => doc,
    });
    return () => {
        model.findById = orig;
    };
}

function mockFindOneLean(model, doc) {
    const orig = model.findOne;
    model.findOne = () => ({
        populate: function () { return this; },
        select: function () { return this; },
        lean: async () => doc,
    });
    return () => {
        model.findOne = orig;
    };
}

function mockFindLean(model, docs) {
    const orig = model.find;
    model.find = () => ({
        populate: function () { return this; },
        select: function () { return this; },
        sort: function () { return this; },
        lean: async () => docs,
    });
    return () => {
        model.find = orig;
    };
}

function addDaysToDateStr(dateStr, deltaDays) {
    const [y, m, d] = dateStr.split("-").map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
    return dt.toISOString().split("T")[0];
}

async function runTests() {
    const cleanups = [];
    const hospitalId = new mongoose.Types.ObjectId();
    const pastRosterId = new mongoose.Types.ObjectId();
    const pastEndOfDayRosterId = new mongoose.Types.ObjectId();
    const todayRosterId = new mongoose.Types.ObjectId();
    const employeeId = new mongoose.Types.ObjectId();
    const userId = new mongoose.Types.ObjectId();

    const tz = "Asia/Kolkata";
    const todayIst = getHospitalTodayDateStr(new Date(), tz);
    const yesterdayIst = addDaysToDateStr(todayIst, -1);
    const twoDaysAgoIst = addDaysToDateStr(todayIst, -2);
    const tomorrowIst = addDaysToDateStr(todayIst, 1);

    try {
        console.log("\n=== Running Roster History Timezone & Cutoff Regression Tests ===");

        cleanups.push(mockFindByIdLean(Hospital, { _id: hospitalId, timezone: tz }));

        // 1. Yesterday published roster stored at 23:59:59.999Z must be historical today in hospital timezone
        const yesterdayEndOfDayRoster = {
            _id: pastEndOfDayRosterId,
            hospitalId,
            title: "Yesterday Ended (23:59:59Z)",
            startDate: new Date(`${twoDaysAgoIst}T00:00:00.000Z`),
            endDate: new Date(`${yesterdayIst}T23:59:59.999Z`),
            status: "PUBLISHED",
            columns: [],
            dutyAreas: [],
        };
        const yesterdayMidnightRoster = {
            _id: pastRosterId,
            hospitalId,
            title: "Yesterday Ended (00:00:00Z)",
            startDate: new Date(`${twoDaysAgoIst}T00:00:00.000Z`),
            endDate: new Date(`${yesterdayIst}T00:00:00.000Z`),
            status: "PUBLISHED",
            columns: [],
            dutyAreas: [],
        };
        const activeRoster = {
            _id: todayRosterId,
            hospitalId,
            title: "Active Roster Ending Today",
            startDate: new Date(`${yesterdayIst}T00:00:00.000Z`),
            endDate: new Date(`${todayIst}T00:00:00.000Z`),
            status: "PUBLISHED",
            columns: [],
            dutyAreas: [],
        };

        cleanups.push(mockFindOneLean(Roster, yesterdayEndOfDayRoster));
        assert.strictEqual(
            await rosterService.isHistoricalRoster(pastEndOfDayRosterId.toString(), hospitalId.toString()),
            true,
            "Yesterday 23:59:59.999Z published roster must be treated as historical today in IST",
        );

        cleanups.push(mockFindOneLean(Roster, activeRoster));
        assert.strictEqual(
            await rosterService.isHistoricalRoster(todayRosterId.toString(), hospitalId.toString()),
            false,
            "Roster ending today in hospital timezone must stay active (not historical)",
        );

        cleanups.push(
            mockFindLean(Roster, [activeRoster, yesterdayEndOfDayRoster, yesterdayMidnightRoster]),
        );
        const historyList = await rosterService.getRosterHistory({ hospitalId: hospitalId.toString() });
        assert.strictEqual(historyList.length, 2, "Only past-dated published rosters should appear in getRosterHistory");
        assert(
            historyList.every((r) => r.isHistorical === true),
            "All returned historical rosters must include isHistorical: true",
        );

        // 2. getRosterById marks yesterday 23:59:59.999Z roster historical
        cleanups.push(mockFindOneLean(Roster, yesterdayEndOfDayRoster));
        cleanups.push(mockFindLean(RosterAssignment, []));
        const fetchedDetails = await rosterService.getRosterById({
            rosterId: pastEndOfDayRosterId.toString(),
            hospitalId: hospitalId.toString(),
            userId: userId.toString(),
            isManager: true,
        });
        assert.strictEqual(fetchedDetails.isHistorical, true, "getRosterById must return isHistorical: true");

        // 3. getMyRoster('history') and getMyRoster('current') split accurately at hospital todayStr
        cleanups.push(mockFindOneLean(Employee, { _id: employeeId, firstName: "Priya", lastName: "Sharma" }));
        cleanups.push(mockFindLean(Roster, [{ _id: activeRoster._id }]));
        cleanups.push(
            mockFindLean(RosterAssignment, [
                {
                    _id: new mongoose.Types.ObjectId(),
                    rosterId: { _id: pastRosterId, title: "Past Roster" },
                    date: new Date(`${yesterdayIst}T00:00:00.000Z`),
                    shiftTitle: "MORNING",
                    startTime: "08:00",
                    endTime: "14:00",
                    dutyArea: "ICU",
                },
                {
                    _id: new mongoose.Types.ObjectId(),
                    rosterId: { _id: todayRosterId, title: "Current Roster" },
                    date: new Date(),
                    shiftTitle: "MORNING_LIVE",
                    startTime: "08:00",
                    endTime: "14:00",
                    dutyArea: "OPD",
                },
                {
                    _id: new mongoose.Types.ObjectId(),
                    rosterId: { _id: todayRosterId, title: "Current Roster" },
                    date: new Date(`${todayIst}T00:00:00.000Z`),
                    shiftTitle: "AFTERNOON",
                    startTime: "14:00",
                    endTime: "20:00",
                    dutyArea: "OPD",
                },
                {
                    _id: new mongoose.Types.ObjectId(),
                    rosterId: { _id: todayRosterId, title: "Current Roster" },
                    date: new Date(`${tomorrowIst}T00:00:00.000Z`),
                    shiftTitle: "NIGHT",
                    startTime: "20:00",
                    endTime: "08:00",
                    dutyArea: "NICU",
                },
            ]),
        );

        const myHistory = await rosterService.getMyRoster({
            userId: userId.toString(),
            hospitalId: hospitalId.toString(),
            tab: "history",
        });
        assert.strictEqual(myHistory.length, 1, "Only shifts strictly before hospital today belong in history");
        assert.strictEqual(myHistory[0].shiftTitle, "MORNING");

        const myCurrent = await rosterService.getMyRoster({
            userId: userId.toString(),
            hospitalId: hospitalId.toString(),
            tab: "current",
        });
        assert.strictEqual(myCurrent.length, 3, "Live today + today UTC midnight + future shifts belong in current");

        console.log("  ✓ All Roster History timezone & cutoff checks passed.");
    } finally {
        while (cleanups.length > 0) {
            cleanups.pop()();
        }
    }
}

runTests().catch((err) => {
    console.error("Roster history regression test failed:", err);
    process.exit(1);
});
