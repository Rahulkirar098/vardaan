const Roster = require("../roster.model");
const RosterAssignment = require("../rosterAssignment.model");
const {
    isValidObjectId,
    isHistoricalRoster,
    getRosterEligibleEmployee,
    assertEmployeeEmployedOnAssignmentDate,
    assertNoNeighbouringAssignmentConflict,
} = require("./rosterShared.service");

const addAssignment = async ({
    hospitalId,
    userId,
    rosterId,
    employeeId,
    date,
    columnId,
    shiftTitle,
    startTime,
    endTime,
    dutyArea,
    notes,
    touchRoster = true,
    overwriteConflicts = false,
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

    if (!date || !shiftTitle || !startTime || !endTime || !dutyArea) {
        const err = new Error("Date, shift title, times, and duty area are required.");
        err.code = "VALIDATION_ERROR";
        throw err;
    }

    const assignmentDate = new Date(date);
    const rosterStart = new Date(roster.startDate);
    const rosterEnd = new Date(roster.endDate);
    rosterStart.setHours(0, 0, 0, 0);
    rosterEnd.setHours(23, 59, 59, 999);

    if (assignmentDate < rosterStart || assignmentDate > rosterEnd) {
        const err = new Error("Assignment date must fall within the roster start and end date period.");
        err.code = "VALIDATION_ERROR";
        throw err;
    }

    const tz = await assertEmployeeEmployedOnAssignmentDate({
        employee,
        hospitalId,
        date: assignmentDate,
    });

    let resolvedColumnId = columnId ? String(columnId).trim() : null;
    if (Array.isArray(roster.columns) && roster.columns.length > 0) {
        const matchingShift = roster.columns.find(
            (c) => c.title?.toLowerCase() === shiftTitle?.toLowerCase() || c.id === columnId
        );
        if (!matchingShift) {
            const err = new Error("Selected shift does not belong to this roster.");
            err.code = "VALIDATION_ERROR";
            throw err;
        }
        if (!resolvedColumnId) {
            resolvedColumnId = matchingShift.id;
        }
    }
    if (!resolvedColumnId && shiftTitle) {
        resolvedColumnId = String(shiftTitle).toLowerCase().trim().replace(/\s+/g, "_");
    }

    if (Array.isArray(roster.dutyAreas) && roster.dutyAreas.length > 0) {
        const matchingDutyArea = roster.dutyAreas.find(
            (da) => da.name?.toLowerCase() === dutyArea?.toLowerCase() || da.id === dutyArea
        );
        if (!matchingDutyArea) {
            const err = new Error("Selected duty area does not belong to this roster.");
            err.code = "VALIDATION_ERROR";
            throw err;
        }
    }

    await assertNoNeighbouringAssignmentConflict({
        hospitalId,
        employee,
        date: assignmentDate,
        columnId: resolvedColumnId,
        shiftTitle,
        startTime,
        endTime,
        timezone: tz,
        overwriteConflicts,
    });

    const assignment = await RosterAssignment.create({
        rosterId: roster._id,
        hospitalId,
        employeeId: employee._id,
        date: assignmentDate,
        columnId: resolvedColumnId,
        shiftTitle: String(shiftTitle).trim(),
        startTime: String(startTime).trim(),
        endTime: String(endTime).trim(),
        dutyArea: String(dutyArea).trim(),
        notes: notes ? String(notes).trim() : null,
        createdBy: userId,
    });

    if (touchRoster) {
        roster.updatedBy = userId;
        await roster.save();
    }

    const populatedAssignment = await RosterAssignment.findById(assignment._id)
        .populate({
            path: "employeeId",
            select: "employeeId firstName lastName email phone gender avatarUrl positionId employmentStatus",
            populate: { path: "positionId", select: "name" },
        })
        .lean();

    return { assignment: populatedAssignment };
};

const updateAssignment = async ({
    assignmentId,
    hospitalId,
    userId,
    columnId,
    shiftTitle,
    startTime,
    endTime,
    dutyArea,
    notes,
    date,
    employeeId,
    overwriteConflicts = false,
}) => {
    if (!isValidObjectId(assignmentId)) {
        const err = new Error("Invalid assignment ID.");
        err.code = "VALIDATION_ERROR";
        throw err;
    }

    const assignment = await RosterAssignment.findOne({ _id: assignmentId, hospitalId });
    if (!assignment) {
        const err = new Error("Roster assignment not found.");
        err.code = "NOT_FOUND";
        throw err;
    }

    if (await isHistoricalRoster(assignment.rosterId, hospitalId)) {
        const err = new Error("Historical rosters are read-only and cannot be modified.");
        err.code = "BUSINESS_CONFLICT";
        throw err;
    }

    const targetDate = date ? new Date(date) : assignment.date;
    const targetEmployeeId = employeeId || assignment.employeeId;

    const targetEmp = await getRosterEligibleEmployee({
        employeeId: targetEmployeeId,
        hospitalId,
    });

    const tz = await assertEmployeeEmployedOnAssignmentDate({
        employee: targetEmp,
        hospitalId,
        date: targetDate,
    });

    const roster = await Roster.findOne({ _id: assignment.rosterId, hospitalId });
    if (!roster) {
        const err = new Error("Roster not found.");
        err.code = "NOT_FOUND";
        throw err;
    }

    const rosterStart = new Date(roster.startDate);
    const rosterEnd = new Date(roster.endDate);
    rosterStart.setHours(0, 0, 0, 0);
    rosterEnd.setHours(23, 59, 59, 999);

    if (targetDate < rosterStart || targetDate > rosterEnd) {
        const err = new Error("Assignment date must fall within the roster start and end date period.");
        err.code = "VALIDATION_ERROR";
        throw err;
    }

    const finalShiftTitle = shiftTitle !== undefined ? String(shiftTitle).trim() : assignment.shiftTitle;
    const finalColumnId = columnId !== undefined ? columnId : assignment.columnId;
    if (Array.isArray(roster.columns) && roster.columns.length > 0) {
        const matchingShift = roster.columns.find(
            (c) => c.title?.toLowerCase() === finalShiftTitle?.toLowerCase() || c.id === finalColumnId
        );
        if (!matchingShift) {
            const err = new Error("Selected shift does not belong to this roster.");
            err.code = "VALIDATION_ERROR";
            throw err;
        }
    }

    const finalDutyArea = dutyArea !== undefined ? String(dutyArea).trim() : assignment.dutyArea;
    if (Array.isArray(roster.dutyAreas) && roster.dutyAreas.length > 0) {
        const matchingDutyArea = roster.dutyAreas.find(
            (da) => da.name?.toLowerCase() === finalDutyArea?.toLowerCase() || da.id === finalDutyArea
        );
        if (!matchingDutyArea) {
            const err = new Error("Selected duty area does not belong to this roster.");
            err.code = "VALIDATION_ERROR";
            throw err;
        }
    }

    const newStartTime = startTime !== undefined ? String(startTime).trim() : assignment.startTime;
    const newEndTime = endTime !== undefined ? String(endTime).trim() : assignment.endTime;
    const newShiftTitle = shiftTitle !== undefined ? String(shiftTitle).trim() : assignment.shiftTitle;
    let newColumnId = columnId !== undefined ? String(columnId).trim() : assignment.columnId;
    if (!newColumnId && Array.isArray(roster.columns)) {
        const matchingShift = roster.columns.find(
            (c) => c.title?.toLowerCase() === newShiftTitle?.toLowerCase() || c.id === newColumnId
        );
        if (matchingShift) newColumnId = matchingShift.id;
    }
    if (!newColumnId && newShiftTitle) {
        newColumnId = newShiftTitle.toLowerCase().trim().replace(/\s+/g, "_");
    }

    await assertNoNeighbouringAssignmentConflict({
        excludeAssignmentId: assignment._id,
        hospitalId,
        employee: targetEmp,
        date: targetDate,
        columnId: newColumnId,
        shiftTitle: newShiftTitle,
        startTime: newStartTime,
        endTime: newEndTime,
        timezone: tz,
        overwriteConflicts,
    });

    if (date !== undefined) assignment.date = targetDate;
    if (employeeId !== undefined) assignment.employeeId = targetEmployeeId;
    if (newColumnId) assignment.columnId = newColumnId;
    if (shiftTitle !== undefined) assignment.shiftTitle = String(shiftTitle).trim();
    if (startTime !== undefined) assignment.startTime = String(startTime).trim();
    if (endTime !== undefined) assignment.endTime = String(endTime).trim();
    if (dutyArea !== undefined) assignment.dutyArea = String(dutyArea).trim();
    if (notes !== undefined) assignment.notes = notes ? String(notes).trim() : null;
    assignment.isOverride = true;

    await assignment.save();
    await Roster.updateOne({ _id: assignment.rosterId }, { updatedBy: userId });

    return RosterAssignment.findById(assignment._id)
        .populate({
            path: "employeeId",
            select: "employeeId firstName lastName email phone gender avatarUrl positionId employmentStatus",
            populate: { path: "positionId", select: "name" },
        })
        .lean();
};

const deleteAssignment = async ({ assignmentId, hospitalId, userId, scope = "THIS_DATE" }) => {
    if (!isValidObjectId(assignmentId)) {
        const err = new Error("Invalid assignment ID.");
        err.code = "VALIDATION_ERROR";
        throw err;
    }

    const validScopes = ["THIS_DATE", "FROM_DATE_TO_ROSTER_END", "ALL_APPLICABLE_DATES"];
    const normalizedScope = (scope || "THIS_DATE").toUpperCase();
    if (!validScopes.includes(normalizedScope)) {
        const err = new Error("Invalid removal scope. Allowed values: THIS_DATE, FROM_DATE_TO_ROSTER_END");
        err.code = "VALIDATION_ERROR";
        throw err;
    }

    const assignment = await RosterAssignment.findOne({ _id: assignmentId, hospitalId });
    if (!assignment) {
        const err = new Error("Roster assignment not found.");
        err.code = "NOT_FOUND";
        throw err;
    }

    const roster = await Roster.findOne({ _id: assignment.rosterId, hospitalId });
    if (!roster) {
        const err = new Error("Roster not found.");
        err.code = "NOT_FOUND";
        throw err;
    }

    if (await isHistoricalRoster(assignment.rosterId, hospitalId)) {
        const err = new Error("Historical rosters are read-only and cannot be modified.");
        err.code = "BUSINESS_CONFLICT";
        throw err;
    }

    if (normalizedScope === "FROM_DATE_TO_ROSTER_END" || normalizedScope === "ALL_APPLICABLE_DATES") {
        const deleteQuery = {
            rosterId: assignment.rosterId,
            hospitalId,
            employeeId: assignment.employeeId,
            shiftTitle: assignment.shiftTitle,
            dutyArea: assignment.dutyArea,
        };

        const rosterEndUtc = new Date(roster.endDate);
        rosterEndUtc.setUTCHours(23, 59, 59, 999);
        const rosterEndLocal = new Date(roster.endDate);
        rosterEndLocal.setHours(23, 59, 59, 999);
        const maxEndBound = new Date(Math.max(rosterEndUtc.getTime(), rosterEndLocal.getTime()));

        if (normalizedScope === "ALL_APPLICABLE_DATES") {
            const rosterStartUtc = new Date(roster.startDate);
            rosterStartUtc.setUTCHours(0, 0, 0, 0);
            const rosterStartLocal = new Date(roster.startDate);
            rosterStartLocal.setHours(0, 0, 0, 0);
            const minStartBound = new Date(Math.min(rosterStartUtc.getTime(), rosterStartLocal.getTime()));

            deleteQuery.date = { $gte: minStartBound, $lte: maxEndBound };
        } else {
            const assStartUtc = new Date(assignment.date);
            assStartUtc.setUTCHours(0, 0, 0, 0);
            const assStartLocal = new Date(assignment.date);
            assStartLocal.setHours(0, 0, 0, 0);
            const minStartBound = new Date(Math.min(assStartUtc.getTime(), assStartLocal.getTime()));

            deleteQuery.date = { $gte: minStartBound, $lte: maxEndBound };
        }

        await RosterAssignment.deleteMany(deleteQuery);
    } else {
        await RosterAssignment.deleteOne({ _id: assignment._id, hospitalId });
    }

    if (userId) {
        await Roster.updateOne({ _id: assignment.rosterId }, { updatedBy: userId });
    }

    return { success: true };
};

module.exports = {
    addAssignment,
    updateAssignment,
    deleteAssignment,
};
