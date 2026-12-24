const mongoose = require("mongoose");
const Roster = require("../../models/roster.model");
const RosterAssignment = require("../../models/rosterAssignment.model");
const Employee = require("../../models/employee.model");
const Hospital = require("../../models/hospital.model");
const { isEmployeeEmployedOnDate } = require("../../utils/employment.utils");
const { parseHospitalTimeToDate, getHospitalTodayDateStr } = require("../../utils/timezone.utils");

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const getShiftIntervalUtc = (baseDateStr, startTime, endTime, timezone = "Asia/Kolkata") => {
    const start = parseHospitalTimeToDate(startTime, baseDateStr, timezone);
    let end = parseHospitalTimeToDate(endTime, baseDateStr, timezone);
    if (!start || !end) return null;
    if (end.getTime() <= start.getTime()) {
        const nextDate = new Date(start.getTime() + 24 * 3600 * 1000);
        const nextDateStr = getHospitalTodayDateStr(nextDate, timezone);
        end = parseHospitalTimeToDate(endTime, nextDateStr, timezone);
    }
    return { start, end };
};

const areShiftsOverlapping = (shiftA, shiftB) => {
    if (!shiftA || !shiftB || !shiftA.start || !shiftA.end || !shiftB.start || !shiftB.end) return false;
    return Math.max(shiftA.start.getTime(), shiftB.start.getTime()) < Math.min(shiftA.end.getTime(), shiftB.end.getTime());
};

const toCalendarDateStr = (dateInput) => {
    if (!dateInput) return "";
    if (typeof dateInput === "string") {
        const match = dateInput.trim().match(/^(\d{4}-\d{2}-\d{2})/);
        if (match) return match[1];
    }
    const d = new Date(dateInput);
    if (isNaN(d.getTime())) return "";
    return d.toISOString().split("T")[0];
};

const getCalendarBounds = (dateInput) => {
    const d = new Date(dateInput);
    if (isNaN(d.getTime())) {
        return { start: new Date(), end: new Date() };
    }
    const localStart = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0);
    const localEnd = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999);
    const utcStart = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 0, 0, 0, 0));
    const utcEnd = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 23, 59, 59, 999));
    const start = new Date(Math.min(localStart.getTime(), utcStart.getTime()));
    const end = new Date(Math.max(localEnd.getTime(), utcEnd.getTime()));
    return { start, end };
};

const attachAssignmentCounts = async (rosters, hospitalId) => {
    if (!Array.isArray(rosters) || rosters.length === 0) return rosters;
    if (mongoose.connection.readyState !== 1 || !isValidObjectId(hospitalId)) {
        return rosters.map((r) => ({
            ...r,
            assignmentCount: typeof r.assignmentCount === "number" ? r.assignmentCount : 0,
        }));
    }
    const rosterIds = rosters.map((r) => r._id).filter((id) => isValidObjectId(id));
    if (rosterIds.length === 0) return rosters;

    const counts = await RosterAssignment.aggregate([
        {
            $match: {
                hospitalId: new mongoose.Types.ObjectId(hospitalId),
                rosterId: { $in: rosterIds },
            },
        },
        {
            $group: {
                _id: "$rosterId",
                count: { $sum: 1 },
            },
        },
    ]);

    const countMap = new Map(counts.map((c) => [String(c._id), c.count]));
    return rosters.map((r) => ({
        ...r,
        assignmentCount: countMap.get(String(r._id)) || 0,
    }));
};

const getHospitalTimezone = async (hospitalId) => {
    if (!hospitalId) return "Asia/Kolkata";
    const hospital = await Hospital.findById(hospitalId).select("timezone").lean();
    return hospital?.timezone || "Asia/Kolkata";
};

const resolveDateInHospitalCalendar = (dateInput, timezone = "Asia/Kolkata") => {
    if (!dateInput) return "";
    if (typeof dateInput === "string") {
        const trimmed = dateInput.trim();
        if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
    }
    const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
    if (isNaN(d.getTime())) return "";

    const utcH = d.getUTCHours();
    const utcM = d.getUTCMinutes();
    const utcS = d.getUTCSeconds();
    if (
        (utcH === 0 && utcM === 0 && utcS === 0 && d.getUTCMilliseconds() === 0) ||
        (utcH === 23 && utcM === 59 && utcS === 59)
    ) {
        return d.toISOString().split("T")[0];
    }

    return getHospitalTodayDateStr(d, timezone);
};

const isRosterEndDateHistorical = (endDate, todayDateStr, timezone = "Asia/Kolkata") => {
    const endDateStr = resolveDateInHospitalCalendar(endDate, timezone);
    if (!endDateStr || !todayDateStr) return false;
    return endDateStr < todayDateStr;
};

const isHistoricalRoster = async (rosterId, hospitalId) => {
    if (!isValidObjectId(rosterId)) return false;
    const [roster, timezone] = await Promise.all([
        Roster.findOne({ _id: rosterId, hospitalId }).lean(),
        getHospitalTimezone(hospitalId),
    ]);
    if (!roster || roster.status !== "PUBLISHED") return false;

    const todayStr = getHospitalTodayDateStr(new Date(), timezone);
    return isRosterEndDateHistorical(roster.endDate, todayStr, timezone);
};

const getRosterEligibleEmployee = async ({ employeeId, hospitalId }) => {
    const employee = await Employee.findOne({ _id: employeeId, hospitalId }).populate("positionId");
    if (!employee) {
        const err = new Error("Employee not found in this hospital.");
        err.code = "NOT_FOUND";
        throw err;
    }

    if (employee.employmentStatus === "INACTIVE") {
        const err = new Error("Cannot assign inactive employees to roster.");
        err.code = "VALIDATION_ERROR";
        throw err;
    }

    if (!employee.positionId || !employee.positionId.rosterEligible) {
        const err = new Error("Employee position is not eligible for roster assignments.");
        err.code = "VALIDATION_ERROR";
        throw err;
    }

    return employee;
};

const assertEmployeeEmployedOnAssignmentDate = async ({ employee, hospitalId, date }) => {
    const tz = await getHospitalTimezone(hospitalId);
    if (!isEmployeeEmployedOnDate(employee, date, tz)) {
        const err = new Error("Employee is no longer employed on the selected duty date.");
        err.code = "EMPLOYMENT_ENDED";
        throw err;
    }
    return tz;
};

const assertNoNeighbouringAssignmentConflict = async ({
    excludeAssignmentId = null,
    hospitalId,
    employee,
    date,
    columnId,
    shiftTitle,
    startTime,
    endTime,
    timezone,
}) => {
    const targetDateStr = toCalendarDateStr(date);
    const candidateInterval = getShiftIntervalUtc(targetDateStr, startTime, endTime, timezone);

    const dayMinus1 = new Date(date.getTime() - 24 * 3600 * 1000);
    const dayPlus1 = new Date(date.getTime() + 24 * 3600 * 1000);
    const { start: windowStart } = getCalendarBounds(dayMinus1);
    const { end: windowEnd } = getCalendarBounds(dayPlus1);

    const findQuery = {
        hospitalId,
        employeeId: employee._id,
        date: { $gte: windowStart, $lte: windowEnd },
    };
    if (excludeAssignmentId) {
        findQuery._id = { $ne: excludeAssignmentId };
    }

    const neighbouringAssignments = await RosterAssignment.find(findQuery)
        .populate({
            path: "employeeId",
            select: "firstName lastName name",
        })
        .lean();

    for (const ass of neighbouringAssignments) {
        const assDateStr = toCalendarDateStr(ass.date);
        const empName = ass.employeeId
            ? `${ass.employeeId.firstName || ""} ${ass.employeeId.lastName || ""}`.trim() || ass.employeeId.name || "This employee"
            : `${employee.firstName || ""} ${employee.lastName || ""}`.trim() || "This employee";

        if (assDateStr === targetDateStr) {
            const isSameCol = ass.columnId && columnId && String(ass.columnId) === String(columnId);
            const isSameTitle = ass.shiftTitle?.toLowerCase() === String(shiftTitle).toLowerCase();
            if (isSameCol || isSameTitle) {
                const err = new Error(`${empName} is already assigned to the "${ass.shiftTitle}" shift on this date.`);
                err.code = "DUPLICATE_ASSIGNMENT";
                err.existingAssignment = {
                    employeeName: empName,
                    date: ass.date,
                    existingShift: ass.shiftTitle,
                    existingDutyArea: ass.dutyArea,
                };
                throw err;
            }
        }

        const assInterval = getShiftIntervalUtc(assDateStr, ass.startTime, ass.endTime, timezone);
        if (candidateInterval && assInterval && areShiftsOverlapping(candidateInterval, assInterval)) {
            const err = new Error(`${empName} has an overlapping shift "${ass.shiftTitle}" (${ass.startTime} - ${ass.endTime}) on ${assDateStr}.`);
            err.code = "DUPLICATE_ASSIGNMENT";
            err.existingAssignment = {
                employeeName: empName,
                date: ass.date,
                existingShift: ass.shiftTitle,
                existingDutyArea: ass.dutyArea,
                conflictingTime: `${ass.startTime} - ${ass.endTime}`,
            };
            throw err;
        }
    }
};

module.exports = {
    isValidObjectId,
    getShiftIntervalUtc,
    areShiftsOverlapping,
    toCalendarDateStr,
    getCalendarBounds,
    attachAssignmentCounts,
    getHospitalTimezone,
    resolveDateInHospitalCalendar,
    isRosterEndDateHistorical,
    isHistoricalRoster,
    getRosterEligibleEmployee,
    assertEmployeeEmployedOnAssignmentDate,
    assertNoNeighbouringAssignmentConflict,
};
