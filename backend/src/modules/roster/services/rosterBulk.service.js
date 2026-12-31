const Roster = require("../roster.model");
const RosterAssignment = require("../rosterAssignment.model");
const { isEmployeeEmployedOnDate } = require("../../../utils/employment.utils");
const {
    isValidObjectId,
    getShiftIntervalUtc,
    areShiftsOverlapping,
    toCalendarDateStr,
    getCalendarBounds,
    getHospitalTimezone,
    isHistoricalRoster,
    getRosterEligibleEmployee,
} = require("./rosterShared.service");

const addBulkRangeAssignments = async ({
    hospitalId,
    userId,
    rosterId,
    employeeId,
    startDate,
    endDate,
    dates,
    shiftColumnIds,
    shifts,
    columnId,
    shiftTitle,
    startTime,
    endTime,
    dutyArea,
    notes,
    overwriteConflicts = false,
    allOrNothing = false,
}) => {
    if (!isValidObjectId(rosterId)) {
        const err = new Error("Invalid roster ID.");
        err.code = "VALIDATION_ERROR";
        throw err;
    }

    if (!isValidObjectId(employeeId)) {
        const err = new Error("Invalid employee ID.");
        err.code = "VALIDATION_ERROR";
        throw err;
    }

    const roster = await Roster.findOne({ _id: rosterId, hospitalId });
    if (!roster) {
        const err = new Error("Roster not found.");
        err.code = "NOT_FOUND";
        throw err;
    }

    if (await isHistoricalRoster(rosterId, hospitalId)) {
        const err = new Error("Historical rosters are read-only and cannot be modified.");
        err.code = "BUSINESS_CONFLICT";
        throw err;
    }

    const employee = await getRosterEligibleEmployee({ employeeId, hospitalId });
    const tz = await getHospitalTimezone(hospitalId);
    const empName = `${employee.firstName || ""} ${employee.lastName || ""}`.trim() || "Employee";

    const { start: rosterStartBounds } = getCalendarBounds(roster.startDate);
    const { end: rosterEndBounds } = getCalendarBounds(roster.endDate);

    const defaultDutyArea =
        dutyArea ||
        (Array.isArray(roster.dutyAreas) && roster.dutyAreas.length > 0
            ? roster.dutyAreas[0].name
            : "General Ward");
    if (dutyArea && Array.isArray(roster.dutyAreas) && roster.dutyAreas.length > 0) {
        const matchingDutyArea = roster.dutyAreas.find(
            (da) => da.name?.toLowerCase() === dutyArea?.toLowerCase() || da.id === dutyArea
        );
        if (!matchingDutyArea) {
            const err = new Error("Selected duty area does not belong to this roster.");
            err.code = "VALIDATION_ERROR";
            throw err;
        }
    }

    let resolvedShifts = [];
    if (Array.isArray(shifts) && shifts.length > 0) {
        resolvedShifts = shifts.map((s) => {
            const col = Array.isArray(roster.columns)
                ? roster.columns.find(
                      (c) =>
                          (s.columnId && c.id === s.columnId) ||
                          (s.columnId && c._id && String(c._id) === String(s.columnId)) ||
                          (s.shiftTitle && c.title?.toLowerCase() === s.shiftTitle?.toLowerCase())
                  )
                : null;
            return {
                columnId: s.columnId || col?.id || (col?._id ? String(col._id) : null),
                shiftTitle: s.shiftTitle || col?.title || "Duty",
                startTime: s.startTime || col?.startTime || "08:00",
                endTime: s.endTime || col?.endTime || "16:00",
                dutyArea: s.dutyArea || defaultDutyArea,
            };
        });
    } else if (Array.isArray(shiftColumnIds) && shiftColumnIds.length > 0) {
        for (const colId of shiftColumnIds) {
            const col = Array.isArray(roster.columns)
                ? roster.columns.find((c) => c.id === colId || (c._id && String(c._id) === String(colId)))
                : null;
            if (!col) {
                const err = new Error(`Shift column "${colId}" does not belong to this roster.`);
                err.code = "VALIDATION_ERROR";
                throw err;
            }
            resolvedShifts.push({
                columnId: col.id || (col._id ? String(col._id) : colId),
                shiftTitle: col.title,
                startTime: col.startTime || "08:00",
                endTime: col.endTime || "16:00",
                dutyArea: defaultDutyArea,
            });
        }
    } else if (shiftTitle) {
        let resolvedColId = columnId || null;
        if (Array.isArray(roster.columns) && roster.columns.length > 0) {
            const matchingShift = roster.columns.find(
                (c) => c.title?.toLowerCase() === shiftTitle?.toLowerCase() || (columnId && c.id === columnId)
            );
            if (!matchingShift) {
                const err = new Error("Selected shift does not belong to this roster.");
                err.code = "VALIDATION_ERROR";
                throw err;
            }
            resolvedColId = matchingShift.id || (matchingShift._id ? String(matchingShift._id) : columnId);
        }
        resolvedShifts.push({
            columnId: resolvedColId,
            shiftTitle: String(shiftTitle).trim(),
            startTime: String(startTime || "08:00").trim(),
            endTime: String(endTime || "16:00").trim(),
            dutyArea: String(dutyArea || defaultDutyArea).trim(),
        });
    }

    if (resolvedShifts.length === 0) {
        const err = new Error("At least one valid shift must be selected.");
        err.code = "VALIDATION_ERROR";
        throw err;
    }

    if (resolvedShifts.length > 1) {
        for (let i = 0; i < resolvedShifts.length; i++) {
            for (let j = i + 1; j < resolvedShifts.length; j++) {
                const sA = resolvedShifts[i];
                const sB = resolvedShifts[j];
                if (sA.columnId && sB.columnId && sA.columnId === sB.columnId) {
                    const err = new Error(`Exact duplicate shift "${sA.shiftTitle}" selected multiple times.`);
                    err.code = "DUPLICATE_ASSIGNMENT";
                    throw err;
                }
                const intA = getShiftIntervalUtc("2026-01-01", sA.startTime, sA.endTime, tz);
                const intB = getShiftIntervalUtc("2026-01-01", sB.startTime, sB.endTime, tz);
                if (intA && intB && areShiftsOverlapping(intA, intB)) {
                    const err = new Error(`Selected shifts "${sA.shiftTitle}" (${sA.startTime} - ${sA.endTime}) and "${sB.shiftTitle}" (${sB.startTime} - ${sB.endTime}) overlap with each other.`);
                    err.code = "SHIFT_OVERLAP";
                    throw err;
                }
            }
        }
    }

    const datesList = [];
    const parseNoonDate = (dInput) => {
        const dObj = new Date(dInput);
        return new Date(dObj.getFullYear(), dObj.getMonth(), dObj.getDate(), 12, 0, 0, 0);
    };

    if (Array.isArray(dates) && dates.length > 0) {
        for (const dateItem of dates) {
            const dObj = new Date(dateItem);
            if (isNaN(dObj.getTime())) {
                const err = new Error(`Invalid date format in dates list: ${dateItem}`);
                err.code = "VALIDATION_ERROR";
                throw err;
            }
            const { start: dateBounds } = getCalendarBounds(dObj);
            if (dateBounds < rosterStartBounds || dateBounds > rosterEndBounds) {
                const err = new Error(`Date ${toCalendarDateStr(dObj)} is outside the roster date range.`);
                err.code = "VALIDATION_ERROR";
                throw err;
            }
            datesList.push(new Date(dObj.getFullYear(), dObj.getMonth(), dObj.getDate(), 12, 0, 0, 0));
        }
        datesList.sort((a, b) => a.getTime() - b.getTime());
    } else {
        if (!startDate || !endDate) {
            const err = new Error("Start date, end date, shift title, times, and duty area are required.");
            err.code = "VALIDATION_ERROR";
            throw err;
        }

        const startRange = new Date(startDate);
        const endRange = new Date(endDate);
        if (isNaN(startRange.getTime()) || isNaN(endRange.getTime())) {
            const err = new Error("Invalid date format.");
            err.code = "VALIDATION_ERROR";
            throw err;
        }

        const { start: rangeStartBounds } = getCalendarBounds(startRange);
        const { end: rangeEndBounds } = getCalendarBounds(endRange);

        if (rangeStartBounds < rosterStartBounds || rangeEndBounds > rosterEndBounds) {
            const err = new Error("Assignment date range must fall within the roster start and end date period.");
            err.code = "VALIDATION_ERROR";
            throw err;
        }

        if (rangeStartBounds > rangeEndBounds) {
            const err = new Error("Start date must be less than or equal to end date.");
            err.code = "VALIDATION_ERROR";
            throw err;
        }

        const curr = parseNoonDate(startDate);
        const lastDate = parseNoonDate(endDate);

        while (curr <= lastDate) {
            datesList.push(new Date(curr));
            curr.setDate(curr.getDate() + 1);
        }
    }

    if (datesList.length === 0) {
        const err = new Error("No valid dates provided for assignment.");
        err.code = "VALIDATION_ERROR";
        throw err;
    }

    const minDate = datesList[0];
    const maxDate = datesList[datesList.length - 1];
    const { start: minDateBounds } = getCalendarBounds(minDate);
    const { end: maxDateBounds } = getCalendarBounds(maxDate);

    const searchStart = new Date(minDateBounds.getTime() - 24 * 3600 * 1000);
    const searchEnd = new Date(maxDateBounds.getTime() + 24 * 3600 * 1000);

    const rawExistingAssignments = await RosterAssignment.find({
        hospitalId,
        employeeId: employee._id,
        date: { $gte: searchStart, $lte: searchEnd },
    })
        .populate({ path: "rosterId", select: "title" })
        .lean();

    const existingAssignments = rawExistingAssignments.filter((ass) => Boolean(ass.rosterId));

    const isPhase2MultiShift =
        Array.isArray(shiftColumnIds) ||
        Array.isArray(shifts) ||
        resolvedShifts.length > 1 ||
        allOrNothing === true;

    if (isPhase2MultiShift) {
        const conflicts = [];

        for (const d of datesList) {
            const dateStr = toCalendarDateStr(d);

            if (!isEmployeeEmployedOnDate(employee, d, tz)) {
                conflicts.push({
                    type: "EMPLOYMENT_ENDED",
                    date: dateStr,
                    message: `${empName} is no longer employed on ${dateStr}.`,
                });
                continue;
            }

            for (const s of resolvedShifts) {
                const candidateInterval = getShiftIntervalUtc(dateStr, s.startTime, s.endTime, tz);

                const dupAss = existingAssignments.find((a) => {
                    const aDateStr = toCalendarDateStr(a.date);
                    if (aDateStr !== dateStr) return false;
                    if (s.columnId && a.columnId && String(s.columnId) === String(a.columnId)) return true;
                    if (a.shiftTitle?.toLowerCase() === s.shiftTitle?.toLowerCase()) return true;
                    return false;
                });
                if (dupAss) {
                    const cRosterId = dupAss.rosterId?._id ? String(dupAss.rosterId._id) : String(dupAss.rosterId);
                    const cRosterTitle = dupAss.rosterId?.title || null;
                    const cSuffix = [dupAss.dutyArea, cRosterTitle].filter(Boolean).join(", ");
                    conflicts.push({
                        type: "DUPLICATE_ASSIGNMENT",
                        assignmentId: dupAss._id,
                        conflictingRosterId: cRosterId,
                        rosterTitle: cRosterTitle,
                        date: dateStr,
                        shiftTitle: s.shiftTitle,
                        conflictingShiftTitle: dupAss.shiftTitle,
                        dutyArea: dupAss.dutyArea,
                        message: `${empName} is already assigned to the "${s.shiftTitle}" shift${cSuffix ? ` (${cSuffix})` : ""} on this date.`,
                    });
                    continue;
                }

                for (const a of existingAssignments) {
                    const aDateStr = toCalendarDateStr(a.date);
                    const assInterval = getShiftIntervalUtc(aDateStr, a.startTime, a.endTime, tz);
                    if (candidateInterval && assInterval && areShiftsOverlapping(candidateInterval, assInterval)) {
                        const cRosterId = a.rosterId?._id ? String(a.rosterId._id) : String(a.rosterId);
                        const cRosterTitle = a.rosterId?.title || null;
                        conflicts.push({
                            type: "SHIFT_OVERLAP",
                            assignmentId: a._id,
                            conflictingRosterId: cRosterId,
                            rosterTitle: cRosterTitle,
                            date: dateStr,
                            shiftTitle: s.shiftTitle,
                            conflictingShiftTitle: a.shiftTitle,
                            dutyArea: a.dutyArea,
                            conflictingTimes: `${a.startTime} - ${a.endTime}`,
                            conflictingDate: aDateStr,
                            message: `${empName} has an overlapping shift "${a.shiftTitle}" (${a.startTime} - ${a.endTime}) on ${aDateStr}.`,
                        });
                        break;
                    }
                }
            }
        }

        if (conflicts.length > 0) {
            const employmentBlocked = conflicts.find((c) => c.type === "EMPLOYMENT_ENDED");
            if (!overwriteConflicts || employmentBlocked) {
                const firstConflict = employmentBlocked || conflicts[0];
                const err = new Error(firstConflict.message);
                err.code = firstConflict.type;
                err.details = {
                    employeeId: employee._id,
                    employeeName: empName,
                    conflicts,
                    summary: {
                        totalRequested: datesList.length * resolvedShifts.length,
                        totalConflicts: conflicts.length,
                        affectedDates: Array.from(new Set(conflicts.map((c) => c.date))),
                    },
                };
                err.existingAssignment = {
                    employeeName: empName,
                    conflicts: conflicts.map((c) => ({
                        date: c.date,
                        existingShift: c.conflictingShiftTitle || c.shiftTitle,
                        reason: c.message,
                    })),
                };
                throw err;
            }

            const uniqueRosterIds = Array.from(new Set(conflicts.map((c) => c.conflictingRosterId).filter(Boolean).map(String)));
            for (const cRosterId of uniqueRosterIds) {
                if (await isHistoricalRoster(cRosterId, hospitalId)) {
                    const err = new Error("Cannot overwrite conflicting assignments belonging to a historical roster.");
                    err.code = "BUSINESS_CONFLICT";
                    throw err;
                }
            }
            const conflictIds = Array.from(new Set(conflicts.map((c) => c.assignmentId).filter(Boolean)));
            if (conflictIds.length > 0) {
                await RosterAssignment.deleteMany({ _id: { $in: conflictIds }, hospitalId });
            }
        }

        const docsToInsert = [];
        for (const d of datesList) {
            for (const s of resolvedShifts) {
                docsToInsert.push({
                    rosterId: roster._id,
                    hospitalId,
                    employeeId: employee._id,
                    date: d,
                    columnId: s.columnId || null,
                    shiftTitle: String(s.shiftTitle).trim(),
                    startTime: String(s.startTime).trim(),
                    endTime: String(s.endTime).trim(),
                    dutyArea: String(s.dutyArea || defaultDutyArea).trim(),
                    notes: notes ? String(notes).trim() : null,
                    isOverride: false,
                    createdBy: userId,
                });
            }
        }

        let createdAssignments = [];
        if (docsToInsert.length > 0) {
            try {
                createdAssignments = await RosterAssignment.insertMany(docsToInsert, { ordered: true });
            } catch (insertErr) {
                if (insertErr.insertedDocs && insertErr.insertedDocs.length) {
                    await RosterAssignment.deleteMany({ _id: { $in: insertErr.insertedDocs.map((x) => x._id) } });
                }
                if (insertErr.code === 11000) {
                    const err = new Error("This employee is already assigned to this shift on one of the requested dates.");
                    err.code = "DUPLICATE_ASSIGNMENT";
                    throw err;
                }
                throw insertErr;
            }
        }

        roster.updatedBy = userId;
        await roster.save();

        const populatedCreatedAssignments = createdAssignments.length > 0
            ? await RosterAssignment.find({ _id: { $in: createdAssignments.map((a) => a._id) } })
                .populate({
                    path: "employeeId",
                    select: "employeeId firstName lastName email phone gender avatarUrl positionId employmentStatus",
                    populate: { path: "positionId", select: "name" },
                })
                .lean()
            : [];

        return {
            createdCount: createdAssignments.length,
            createdAssignments: populatedCreatedAssignments,
            conflicts: [],
        };
    }

    const existingMap = new Map();
    existingAssignments.forEach((ass) => {
        const dateKey = ass.date.toISOString().split("T")[0];
        existingMap.set(dateKey, ass);
    });

    const conflicts = [];
    const employmentConflicts = [];
    const createdAssignments = [];

    if (!overwriteConflicts && existingAssignments.length === datesList.length && datesList.length > 0) {
        const err = new Error(`${empName} already has assignments for all dates in this range.`);
        err.code = "DUPLICATE_ASSIGNMENT";
        err.existingAssignment = {
            employeeName: empName,
            conflicts: existingAssignments.map((a) => ({
                date: a.date.toISOString().split("T")[0],
                existingShift: a.shiftTitle,
                existingDutyArea: a.dutyArea,
            })),
        };
        throw err;
    }

    const idsToDelete = [];
    const docsToInsert = [];
    const s = resolvedShifts[0];

    for (const d of datesList) {
        const dateKey = d.toISOString().split("T")[0];

        if (!isEmployeeEmployedOnDate(employee, d, tz)) {
            employmentConflicts.push({
                date: dateKey,
                reason: "EMPLOYMENT_ENDED",
                message: `Employee is no longer employed on ${dateKey}.`,
            });
            continue;
        }

        const existing = existingMap.get(dateKey);

        if (existing) {
            if (!overwriteConflicts) {
                conflicts.push({
                    date: dateKey,
                    existingShift: existing.shiftTitle,
                    existingDutyArea: existing.dutyArea,
                    isOverride: !!existing.isOverride,
                    message: `Existing assignment on ${dateKey} kept (${existing.shiftTitle} - ${existing.dutyArea}).`,
                });
                continue;
            }
            idsToDelete.push(existing._id);
        }

        docsToInsert.push({
            rosterId: roster._id,
            hospitalId,
            employeeId: employee._id,
            date: d,
            columnId: s.columnId || null,
            shiftTitle: String(s.shiftTitle).trim(),
            startTime: String(s.startTime).trim(),
            endTime: String(s.endTime).trim(),
            dutyArea: String(s.dutyArea).trim(),
            notes: notes ? String(notes).trim() : null,
            isOverride: false,
            createdBy: userId,
        });
    }

    if (idsToDelete.length > 0) {
        await RosterAssignment.deleteMany({ _id: { $in: idsToDelete }, hospitalId });
    }

    if (docsToInsert.length > 0) {
        try {
            const inserted = await RosterAssignment.insertMany(docsToInsert, { ordered: true });
            createdAssignments.push(...inserted);
        } catch (insertErr) {
            if (insertErr.insertedDocs && insertErr.insertedDocs.length) {
                await RosterAssignment.deleteMany({ _id: { $in: insertErr.insertedDocs.map((x) => x._id) } });
            }
            if (insertErr.code === 11000) {
                const err = new Error("This employee is already assigned to this shift on one of the requested dates.");
                err.code = "DUPLICATE_ASSIGNMENT";
                throw err;
            }
            throw insertErr;
        }
    }

    if (createdAssignments.length === 0 && employmentConflicts.length > 0) {
        const hasEmploymentEnded = employmentConflicts.some((c) => c.reason === "EMPLOYMENT_ENDED");
        if (hasEmploymentEnded) {
            const blockedDatesStr = employmentConflicts.map((c) => c.date).join(", ");
            const err = new Error(`${empName} is no longer employed on the selected duty dates (${blockedDatesStr}).`);
            err.code = "EMPLOYMENT_ENDED";
            err.details = {
                employeeId: employee._id,
                employeeName: empName,
                conflicts: employmentConflicts,
            };
            throw err;
        }
    }

    roster.updatedBy = userId;
    await roster.save();

    const populatedCreatedAssignments = createdAssignments.length > 0
        ? await RosterAssignment.find({ _id: { $in: createdAssignments.map((a) => a._id) } })
            .populate({
                path: "employeeId",
                select: "employeeId firstName lastName email phone gender avatarUrl positionId employmentStatus",
                populate: { path: "positionId", select: "name" },
            })
            .lean()
        : [];

    return {
        createdCount: createdAssignments.length,
        createdAssignments: populatedCreatedAssignments,
        conflicts,
        employmentConflicts,
    };
};

module.exports = {
    addBulkRangeAssignments,
};
