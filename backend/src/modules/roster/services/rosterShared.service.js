const mongoose = require("mongoose");
const Roster = require("../roster.model");
const RosterAssignment = require("../rosterAssignment.model");
const Employee = require("../../employee/employee.model");
const Hospital = require("../../hospital/hospital.model");
const { isEmployeeEmployedOnDate } = require("../../../utils/employment.utils");
const { parseHospitalTimeToDate, getHospitalTodayDateStr } = require("../../../utils/timezone.utils");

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

const findAssignmentConflicts = ({
    candidates,
    employee,
    date,
    columnId,
    shiftTitle,
    startTime,
    endTime,
    timezone,
}) => {
    const targetDateStr = resolveDateInHospitalCalendar(date, timezone);
    const candidateInterval = getShiftIntervalUtc(targetDateStr, startTime, endTime, timezone);
    const fallbackEmpName =
        `${employee.firstName || ""} ${employee.lastName || ""}`.trim() ||
        employee.name ||
        "This employee";

    const conflicts = [];

    for (const ass of candidates) {
        if (!ass.rosterId) continue;

        const assDateStr = ass._calendarDateStr || resolveDateInHospitalCalendar(ass.date, timezone);
        const empName = ass.employeeId && typeof ass.employeeId === "object"
            ? `${ass.employeeId.firstName || ""} ${ass.employeeId.lastName || ""}`.trim() || ass.employeeId.name || fallbackEmpName
            : fallbackEmpName;
        const rosterIdStr = ass.rosterId?._id ? String(ass.rosterId._id) : String(ass.rosterId);
        const rosterTitle = ass.rosterId?.title || null;

        if (assDateStr === targetDateStr) {
            const isSameCol = ass.columnId && columnId && String(ass.columnId) === String(columnId);
            const isSameTitle = ass.shiftTitle?.toLowerCase() === String(shiftTitle).toLowerCase();
            if (isSameCol || isSameTitle) {
                const contextParts = [ass.dutyArea || null, rosterTitle || null].filter(Boolean);
                const contextSuffix = contextParts.length > 0 ? ` (${contextParts.join(", ")})` : "";
                conflicts.push({
                    type: "DUPLICATE_ASSIGNMENT",
                    assignmentId: ass._id,
                    conflictingRosterId: rosterIdStr,
                    rosterTitle,
                    date: assDateStr,
                    shiftTitle,
                    conflictingShiftTitle: ass.shiftTitle,
                    dutyArea: ass.dutyArea,
                    conflictingTimes: `${ass.startTime} - ${ass.endTime}`,
                    message: `${empName} is already assigned to the "${ass.shiftTitle}" shift${contextSuffix} on ${assDateStr}.`,
                });
                continue;
            }
        }

        const assInterval =
            ass._shiftInterval !== undefined
                ? ass._shiftInterval
                : getShiftIntervalUtc(assDateStr, ass.startTime, ass.endTime, timezone);
        if (candidateInterval && assInterval && areShiftsOverlapping(candidateInterval, assInterval)) {
            const contextParts = [
                `${ass.startTime} - ${ass.endTime}`,
                ass.dutyArea || null,
                rosterTitle || null,
            ].filter(Boolean);
            conflicts.push({
                type: "DUPLICATE_ASSIGNMENT",
                assignmentId: ass._id,
                conflictingRosterId: rosterIdStr,
                rosterTitle,
                date: assDateStr,
                shiftTitle,
                conflictingShiftTitle: ass.shiftTitle,
                dutyArea: ass.dutyArea,
                conflictingTimes: `${ass.startTime} - ${ass.endTime}`,
                message: `${empName} has an overlapping shift "${ass.shiftTitle}" (${contextParts.join(", ")}) on ${assDateStr}.`,
            });
        }
    }

    return conflicts;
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
    overwriteConflicts = false,
}) => {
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
        .populate({
            path: "rosterId",
            select: "title status endDate",
        })
        .lean();

    const conflicts = findAssignmentConflicts({
        candidates: neighbouringAssignments,
        employee,
        date,
        columnId,
        shiftTitle,
        startTime,
        endTime,
        timezone,
    });

    if (conflicts.length === 0) {
        return;
    }

    if (overwriteConflicts) {
        const uniqueRosterIds = Array.from(
            new Set(conflicts.map((c) => c.conflictingRosterId).filter(Boolean).map(String)),
        );
        for (const cRosterId of uniqueRosterIds) {
            if (await isHistoricalRoster(cRosterId, hospitalId)) {
                const err = new Error("Cannot overwrite conflicting assignments belonging to a historical roster.");
                err.code = "BUSINESS_CONFLICT";
                throw err;
            }
        }
        const conflictIds = Array.from(
            new Set(conflicts.map((c) => c.assignmentId).filter(Boolean)),
        );
        if (conflictIds.length > 0) {
            await RosterAssignment.deleteMany({ _id: { $in: conflictIds }, hospitalId });
        }
        return;
    }

    const first = conflicts[0];
    const empFallback = `${employee.firstName || ""} ${employee.lastName || ""}`.trim() || "This employee";
    const err = new Error(first.message);
    err.code = "DUPLICATE_ASSIGNMENT";
    err.details = { conflicts };
    err.existingAssignment = {
        employeeName: empFallback,
        date: first.date,
        existingShift: first.conflictingShiftTitle,
        existingDutyArea: first.dutyArea,
        existingRosterId: first.conflictingRosterId,
        existingRosterTitle: first.rosterTitle,
        conflictingTimes: first.conflictingTimes,
    };
    throw err;
};

const prepareBatchRosterAssignments = async ({
    hospitalId,
    userId,
    roster,
    items = [],
    skipOnError = false,
}) => {
    if (!Array.isArray(items) || items.length === 0) {
        return { docsToInsert: [], skippedCount: 0 };
    }

    const uniqueEmpIds = Array.from(
        new Set(
            items
                .map((item) => item.employeeId && String(item.employeeId))
                .filter((id) => isValidObjectId(id)),
        ),
    );

    const parsedDates = items
        .map((item) => new Date(item.date))
        .filter((d) => !isNaN(d.getTime()));
    const minMs = parsedDates.length > 0 ? Math.min(...parsedDates.map((d) => d.getTime())) : Date.now();
    const maxMs = parsedDates.length > 0 ? Math.max(...parsedDates.map((d) => d.getTime())) : Date.now();
    const { start: windowStart } = getCalendarBounds(new Date(minMs - 24 * 3600 * 1000));
    const { end: windowEnd } = getCalendarBounds(new Date(maxMs + 24 * 3600 * 1000));

    const [timezone, employees, existingAssignments] = await Promise.all([
        getHospitalTimezone(hospitalId),
        uniqueEmpIds.length > 0
            ? Employee.find({ _id: { $in: uniqueEmpIds }, hospitalId }).populate("positionId").lean()
            : [],
        uniqueEmpIds.length > 0
            ? RosterAssignment.find({
                  hospitalId,
                  employeeId: { $in: uniqueEmpIds },
                  date: { $gte: windowStart, $lte: windowEnd },
              })
                  .populate({ path: "employeeId", select: "firstName lastName name" })
                  .populate({ path: "rosterId", select: "title status endDate" })
                  .lean()
            : [],
    ]);

    const employeeMap = new Map(employees.map((e) => [String(e._id), e]));
    const byEmployee = new Map();
    for (const ass of existingAssignments) {
        if (!ass.rosterId) continue;
        const empKey = ass.employeeId?._id ? String(ass.employeeId._id) : String(ass.employeeId);
        const assDateStr = resolveDateInHospitalCalendar(ass.date, timezone);
        ass._calendarDateStr = assDateStr;
        ass._shiftInterval = getShiftIntervalUtc(assDateStr, ass.startTime, ass.endTime, timezone);
        if (!byEmployee.has(empKey)) byEmployee.set(empKey, []);
        byEmployee.get(empKey).push(ass);
    }

    const rosterStart = new Date(roster.startDate);
    const rosterEnd = new Date(roster.endDate);
    rosterStart.setHours(0, 0, 0, 0);
    rosterEnd.setHours(23, 59, 59, 999);

    const docsToInsert = [];
    let skippedCount = 0;

    for (const item of items) {
        const failOrSkip = (message, code, extra = {}) => {
            if (skipOnError) {
                skippedCount += 1;
                return;
            }
            const err = new Error(message);
            err.code = code;
            Object.assign(err, extra);
            throw err;
        };

        const empIdStr = item.employeeId ? String(item.employeeId) : "";
        const employee = employeeMap.get(empIdStr);
        if (!employee) {
            failOrSkip("Employee not found in this hospital.", "NOT_FOUND");
            continue;
        }
        if (employee.employmentStatus === "INACTIVE") {
            failOrSkip("Cannot assign inactive employees to roster.", "VALIDATION_ERROR");
            continue;
        }
        if (!employee.positionId || !employee.positionId.rosterEligible) {
            failOrSkip("Employee position is not eligible for roster assignments.", "VALIDATION_ERROR");
            continue;
        }

        const assignmentDate = new Date(item.date);
        if (isNaN(assignmentDate.getTime()) || assignmentDate < rosterStart || assignmentDate > rosterEnd) {
            failOrSkip("Assignment date must fall within the roster start and end date period.", "VALIDATION_ERROR");
            continue;
        }

        if (!isEmployeeEmployedOnDate(employee, assignmentDate, timezone)) {
            failOrSkip("Employee is no longer employed on the selected duty date.", "EMPLOYMENT_ENDED");
            continue;
        }

        let resolvedColumnId = item.columnId ? String(item.columnId).trim() : null;
        if (Array.isArray(roster.columns) && roster.columns.length > 0) {
            const matchingShift = roster.columns.find(
                (c) => c.title?.toLowerCase() === item.shiftTitle?.toLowerCase() || c.id === item.columnId,
            );
            if (!matchingShift) {
                failOrSkip("Selected shift does not belong to this roster.", "VALIDATION_ERROR");
                continue;
            }
            if (!resolvedColumnId) resolvedColumnId = matchingShift.id;
        }
        if (!resolvedColumnId && item.shiftTitle) {
            resolvedColumnId = String(item.shiftTitle).toLowerCase().trim().replace(/\s+/g, "_");
        }

        if (Array.isArray(roster.dutyAreas) && roster.dutyAreas.length > 0) {
            const matchingDutyArea = roster.dutyAreas.find(
                (da) => da.name?.toLowerCase() === item.dutyArea?.toLowerCase() || da.id === item.dutyArea,
            );
            if (!matchingDutyArea) {
                failOrSkip("Selected duty area does not belong to this roster.", "VALIDATION_ERROR");
                continue;
            }
        }

        const empCandidates = byEmployee.get(empIdStr) || [];
        const conflicts = findAssignmentConflicts({
            candidates: empCandidates,
            employee,
            date: assignmentDate,
            columnId: resolvedColumnId,
            shiftTitle: item.shiftTitle,
            startTime: item.startTime,
            endTime: item.endTime,
            timezone,
        });

        if (conflicts.length > 0) {
            const first = conflicts[0];
            const empFallback = `${employee.firstName || ""} ${employee.lastName || ""}`.trim() || "This employee";
            failOrSkip(first.message, "DUPLICATE_ASSIGNMENT", {
                details: { conflicts },
                existingAssignment: {
                    employeeName: empFallback,
                    date: first.date,
                    existingShift: first.conflictingShiftTitle,
                    existingDutyArea: first.dutyArea,
                    existingRosterId: first.conflictingRosterId,
                    existingRosterTitle: first.rosterTitle,
                    conflictingTimes: first.conflictingTimes,
                },
            });
            continue;
        }

        const doc = {
            rosterId: roster._id,
            hospitalId,
            employeeId: employee._id,
            date: assignmentDate,
            columnId: resolvedColumnId,
            shiftTitle: String(item.shiftTitle).trim(),
            startTime: String(item.startTime).trim(),
            endTime: String(item.endTime).trim(),
            dutyArea: String(item.dutyArea).trim(),
            notes: item.notes ? String(item.notes).trim() : null,
            createdBy: userId,
        };
        docsToInsert.push(doc);

        const targetDateStr = resolveDateInHospitalCalendar(assignmentDate, timezone);
        empCandidates.push({
            ...doc,
            rosterId: { _id: roster._id, title: roster.title },
            employeeId: employee,
            _calendarDateStr: targetDateStr,
            _shiftInterval: getShiftIntervalUtc(targetDateStr, doc.startTime, doc.endTime, timezone),
        });
        byEmployee.set(empIdStr, empCandidates);
    }

    return { docsToInsert, skippedCount };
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
    prepareBatchRosterAssignments,
};
