const Roster = require("../roster.model");
const RosterAssignment = require("../rosterAssignment.model");
const RosterTemplate = require("../rosterTemplate.model");
const RosterMatrixTemplate = require("../rosterMatrixTemplate.model");
const Employee = require("../../employee/employee.model");
const User = require("../../auth/user.model");
const { hasPermission } = require("../../../config/rolePermissions");
const { PERMISSIONS } = require("../../../config/permissions");
const { getHospitalTodayDateStr } = require("../../../utils/timezone.utils");
const {
    isValidObjectId,
    toCalendarDateStr,
    attachAssignmentCounts,
    getHospitalTimezone,
    resolveDateInHospitalCalendar,
    isRosterEndDateHistorical,
    isHistoricalRoster,
    prepareBatchRosterAssignments,
} = require("./rosterShared.service");

const listRosters = async ({ hospitalId, status, userId, isManager }) => {
    const query = { hospitalId };

    if (status && ["DRAFT", "PUBLISHED"].includes(String(status).toUpperCase())) {
        query.status = String(status).toUpperCase();
    }

    if (!isManager) {
        query.$or = [
            { status: "PUBLISHED" },
            { status: "DRAFT", sharedWith: userId },
        ];
    }

    const rosters = await Roster.find(query)
        .populate("createdBy", "name email")
        .populate("publishedBy", "name email")
        .populate("sharedWith", "name email")
        .sort({ startDate: -1 })
        .lean();

    return attachAssignmentCounts(rosters, hospitalId);
};

const getRosterHistory = async ({ hospitalId }) => {
    const [timezone, publishedRosters] = await Promise.all([
        getHospitalTimezone(hospitalId),
        Roster.find({
            hospitalId,
            status: "PUBLISHED",
        })
            .populate("createdBy", "name email")
            .populate("publishedBy", "name email")
            .sort({ endDate: -1, publishedAt: -1, createdAt: -1 })
            .lean(),
    ]);

    const todayStr = getHospitalTodayDateStr(new Date(), timezone);

    const historicalRosters = publishedRosters
        .filter((r) => isRosterEndDateHistorical(r.endDate, todayStr, timezone))
        .map((r) => ({
            ...r,
            isHistorical: true,
        }));

    return attachAssignmentCounts(historicalRosters, hospitalId);
};

const getRosterById = async ({ rosterId, hospitalId, userId, isManager }) => {
    if (!isValidObjectId(rosterId)) return null;

    const [roster, timezone] = await Promise.all([
        Roster.findOne({ _id: rosterId, hospitalId })
            .populate("createdBy", "name email")
            .populate("publishedBy", "name email")
            .populate("sharedWith", "name email employeeId")
            .populate("comments.userId", "name email")
            .lean(),
        getHospitalTimezone(hospitalId),
    ]);

    if (!roster) return null;

    if (!isManager && roster.status === "DRAFT") {
        const isShared =
            Array.isArray(roster.sharedWith) &&
            roster.sharedWith.some((u) => u._id.toString() === userId.toString());

        if (!isShared) {
            const err = new Error("You do not have permission to view this draft roster.");
            err.code = "FORBIDDEN";
            throw err;
        }
    }

    const todayStr = getHospitalTodayDateStr(new Date(), timezone);
    const isHistorical =
        roster.status === "PUBLISHED" &&
        isRosterEndDateHistorical(roster.endDate, todayStr, timezone);

    const assignments = await RosterAssignment.find({ rosterId: roster._id, hospitalId })
        .populate({
            path: "employeeId",
            select: "employeeId firstName lastName email phone gender avatarUrl positionId employmentStatus",
            populate: { path: "positionId", select: "name" },
        })
        .sort({ date: 1, startTime: 1 })
        .lean();

    return {
        ...roster,
        isHistorical: !!isHistorical,
        assignments,
    };
};

const createRoster = async ({
    hospitalId,
    userId,
    title,
    startDate,
    endDate,
    columns = [],
    dutyAreas = [],
    templateId = null,
    matrixTemplateId = null,
}) => {
    if (!title || !String(title).trim()) {
        const err = new Error("Roster title is required.");
        err.code = "VALIDATION_ERROR";
        throw err;
    }

    if (!startDate || !endDate) {
        const err = new Error("Start date and end date are required.");
        err.code = "VALIDATION_ERROR";
        throw err;
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    if (start > end) {
        const err = new Error("Start date must be less than or equal to end date.");
        err.code = "VALIDATION_ERROR";
        throw err;
    }

    let finalColumns = Array.isArray(columns) ? columns : [];
    let finalDutyAreas = Array.isArray(dutyAreas) ? dutyAreas : [];
    let matrixTemplate = null;

    if (matrixTemplateId) {
        if (!isValidObjectId(matrixTemplateId)) {
            const err = new Error("Invalid matrix template ID.");
            err.code = "VALIDATION_ERROR";
            throw err;
        }
        matrixTemplate = await RosterMatrixTemplate.findOne({ _id: matrixTemplateId, hospitalId, isActive: true }).lean();
        if (!matrixTemplate) {
            const err = new Error("Matrix template not found or inactive.");
            err.code = "NOT_FOUND";
            throw err;
        }
        finalColumns = matrixTemplate.columns || [];
        finalDutyAreas = matrixTemplate.dutyAreas || [];
    }

    if (!matrixTemplate && templateId && isValidObjectId(templateId)) {
        const template = await RosterTemplate.findOne({ _id: templateId, hospitalId, isActive: true }).lean();
        if (template) {
            if (finalColumns.length === 0 && Array.isArray(template.columns)) {
                finalColumns = template.columns.map((c) => ({
                    id: c.id,
                    title: c.title,
                    startTime: c.startTime,
                    endTime: c.endTime,
                    order: c.order,
                }));
            }
            if (finalDutyAreas.length === 0 && Array.isArray(template.dutyAreas)) {
                finalDutyAreas = template.dutyAreas.map((da) => ({
                    id: da.id,
                    name: da.name,
                    order: da.order,
                }));
            }
        }
    }

    const roster = await Roster.create({
        hospitalId,
        title: String(title).trim(),
        startDate: start,
        endDate: end,
        status: "DRAFT",
        columns: finalColumns,
        dutyAreas: finalDutyAreas,
        createdBy: userId,
    });

    if (matrixTemplate?.assignments?.length) {
        const startKey = toCalendarDateStr(start) || toCalendarDateStr(startDate);
        const endKey = toCalendarDateStr(end) || toCalendarDateStr(endDate);
        const base = new Date(`${startKey}T00:00:00.000Z`);
        const endLimit = new Date(`${endKey}T23:59:59.999Z`);
        const matrixCells = new Map();
        matrixTemplate.assignments.forEach((item) => {
            const key = `${item.employeeId}:${item.columnId}:${item.dutyAreaId}`;
            if (!matrixCells.has(key)) matrixCells.set(key, item);
        });
        const assignmentsToCreate = [];
        for (const date = new Date(base); date <= endLimit; date.setUTCDate(date.getUTCDate() + 1)) {
            for (const item of matrixCells.values()) {
                const column = finalColumns.find((entry) => entry.id === item.columnId);
                const area = finalDutyAreas.find((entry) => entry.id === item.dutyAreaId);
                if (!column || !area) continue;
                assignmentsToCreate.push({
                    employeeId: item.employeeId,
                    date: new Date(date),
                    columnId: column.id,
                    shiftTitle: column.title,
                    startTime: column.startTime,
                    endTime: column.endTime,
                    dutyArea: area.name,
                    notes: item.notes || null,
                });
            }
        }
        try {
            const { docsToInsert } = await prepareBatchRosterAssignments({
                hospitalId,
                userId,
                roster,
                items: assignmentsToCreate,
                skipOnError: false,
            });
            if (docsToInsert.length > 0) {
                await RosterAssignment.insertMany(docsToInsert, { ordered: true });
            }

            const rosterStillExists = await Roster.exists({ _id: roster._id, hospitalId });
            if (!rosterStillExists) {
                const err = new Error("Roster was removed while its matrix assignments were being created.");
                err.code = "NOT_FOUND";
                throw err;
            }
        } catch (error) {
            await Promise.all([
                RosterAssignment.deleteMany({ rosterId: roster._id, hospitalId }),
                Roster.deleteOne({ _id: roster._id, hospitalId }),
            ]);
            throw error;
        }
    }

    return roster;
};

const updateRosterDraft = async ({ rosterId, hospitalId, userId, title, startDate, endDate, columns, dutyAreas }) => {
    if (!isValidObjectId(rosterId)) {
        const err = new Error("Invalid roster ID.");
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

    const targetStart = startDate ? new Date(startDate) : roster.startDate;
    const targetEnd = endDate ? new Date(endDate) : roster.endDate;

    if (targetStart > targetEnd) {
        const err = new Error("Start date must be less than or equal to end date.");
        err.code = "VALIDATION_ERROR";
        throw err;
    }

    const existingAssignments = await RosterAssignment.find({ rosterId: roster._id }).lean();
    if (existingAssignments.length > 0) {
        if (startDate || endDate) {
            const rangeStart = new Date(targetStart);
            const rangeEnd = new Date(targetEnd);
            rangeStart.setHours(0, 0, 0, 0);
            rangeEnd.setHours(23, 59, 59, 999);

            const invalidDateAssignments = existingAssignments.filter((a) => {
                const assDate = new Date(a.date);
                return assDate < rangeStart || assDate > rangeEnd;
            });

            if (invalidDateAssignments.length > 0) {
                const err = new Error(
                    `Cannot modify roster date range because ${invalidDateAssignments.length} existing assignment(s) would fall outside the new period.`
                );
                err.code = "BUSINESS_CONFLICT";
                throw err;
            }
        }

        if (Array.isArray(columns)) {
            const targetCols = columns;
            const invalidShiftAssignments = existingAssignments.filter((a) => {
                if (!a.columnId && !a.shiftTitle) return false;
                const match = targetCols.some(
                    (c) =>
                        (a.columnId && String(c.id) === String(a.columnId)) ||
                        (a.shiftTitle && c.title?.toLowerCase() === a.shiftTitle?.toLowerCase())
                );
                return !match;
            });

            if (invalidShiftAssignments.length > 0) {
                const err = new Error(
                    `Cannot remove shift configuration because ${invalidShiftAssignments.length} existing assignment(s) reference it.`
                );
                err.code = "BUSINESS_CONFLICT";
                throw err;
            }
        }

        if (Array.isArray(dutyAreas)) {
            const targetDAs = dutyAreas;
            const invalidDutyAssignments = existingAssignments.filter((a) => {
                if (!a.dutyArea) return false;
                const match = targetDAs.some(
                    (da) =>
                        (da.id && String(da.id) === String(a.dutyArea)) ||
                        (da.name && da.name?.toLowerCase() === a.dutyArea?.toLowerCase())
                );
                return !match;
            });

            if (invalidDutyAssignments.length > 0) {
                const err = new Error(
                    `Cannot remove duty area because ${invalidDutyAssignments.length} existing assignment(s) reference it.`
                );
                err.code = "BUSINESS_CONFLICT";
                throw err;
            }
        }
    }

    if (title !== undefined) roster.title = String(title).trim();
    if (startDate) roster.startDate = targetStart;
    if (endDate) roster.endDate = targetEnd;
    if (Array.isArray(columns)) roster.columns = columns;
    if (Array.isArray(dutyAreas)) roster.dutyAreas = dutyAreas;
    roster.updatedBy = userId;

    await roster.save();
    return roster;
};

const deleteRosterDraft = async ({ rosterId, hospitalId, userRole }) => {
    if (!isValidObjectId(rosterId)) {
        const err = new Error("Invalid roster ID.");
        err.code = "VALIDATION_ERROR";
        throw err;
    }

    const roster = await Roster.findOne({ _id: rosterId, hospitalId });
    if (!roster) {
        const err = new Error("Roster not found.");
        err.code = "NOT_FOUND";
        throw err;
    }

    if (roster.status === "PUBLISHED") {
        const isHist = await isHistoricalRoster(roster._id, hospitalId);
        if (isHist) {
            const err = new Error("Historical rosters are read-only and cannot be deleted.");
            err.code = "BUSINESS_CONFLICT";
            throw err;
        }
        if (String(userRole || "").toLowerCase() !== "admin") {
            const err = new Error("Only hospital administrators can delete published rosters.");
            err.code = "FORBIDDEN";
            throw err;
        }
    }

    await Promise.all([
        Roster.deleteOne({ _id: roster._id }),
        RosterAssignment.deleteMany({ rosterId: roster._id }),
    ]);

    return { success: true, status: roster.status };
};

const publishRoster = async ({ rosterId, hospitalId, userId }) => {
    if (!isValidObjectId(rosterId)) {
        const err = new Error("Invalid roster ID.");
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
        const err = new Error("Historical rosters cannot be published again.");
        err.code = "BUSINESS_CONFLICT";
        throw err;
    }

    if (!roster.title || !String(roster.title).trim()) {
        const err = new Error("Cannot publish roster: Title is missing.");
        err.code = "VALIDATION_ERROR";
        throw err;
    }

    if (!roster.startDate || !roster.endDate) {
        const err = new Error("Cannot publish roster: Start and end dates are required.");
        err.code = "VALIDATION_ERROR";
        throw err;
    }

    const rosterStart = new Date(roster.startDate);
    const rosterEnd = new Date(roster.endDate);
    if (rosterStart > rosterEnd) {
        const err = new Error("Cannot publish roster: Start date must be less than or equal to end date.");
        err.code = "VALIDATION_ERROR";
        throw err;
    }

    if (!Array.isArray(roster.columns) || roster.columns.length === 0) {
        const err = new Error("Cannot publish roster: At least one shift column must be configured.");
        err.code = "VALIDATION_ERROR";
        throw err;
    }

    for (const col of roster.columns) {
        if (!col.title || !col.startTime || !col.endTime) {
            const err = new Error("Cannot publish roster: All shift columns must have title, start time, and end time.");
            err.code = "VALIDATION_ERROR";
            throw err;
        }
    }

    if (Array.isArray(roster.dutyAreas)) {
        for (const da of roster.dutyAreas) {
            if (!da.name || !String(da.name).trim()) {
                const err = new Error("Cannot publish roster: All configured duty areas must have valid names.");
                err.code = "VALIDATION_ERROR";
                throw err;
            }
        }
    }

    const assignments = await RosterAssignment.find({ rosterId: roster._id, hospitalId })
        .populate({
            path: "employeeId",
            populate: { path: "positionId" },
        });

    rosterStart.setHours(0, 0, 0, 0);
    rosterEnd.setHours(23, 59, 59, 999);

    for (const ass of assignments) {
        const assDate = new Date(ass.date);
        if (assDate < rosterStart || assDate > rosterEnd) {
            const err = new Error(`Cannot publish roster: Assignment on ${ass.date.toISOString().split("T")[0]} falls outside the roster period.`);
            err.code = "VALIDATION_ERROR";
            throw err;
        }

        const emp = ass.employeeId;
        if (!emp || emp.hospitalId?.toString() !== hospitalId.toString()) {
            const err = new Error("Cannot publish roster: Contains assignment for an invalid employee.");
            err.code = "VALIDATION_ERROR";
            throw err;
        }

        if (emp.employmentStatus !== "ACTIVE") {
            const err = new Error(`Cannot publish roster: Assigned employee ${emp.firstName || ""} ${emp.lastName || ""} is inactive.`);
            err.code = "VALIDATION_ERROR";
            throw err;
        }

        if (!emp.positionId || !emp.positionId.rosterEligible) {
            const err = new Error(`Cannot publish roster: Assigned employee ${emp.firstName || ""} ${emp.lastName || ""} is not roster eligible.`);
            err.code = "VALIDATION_ERROR";
            throw err;
        }

        const matchingShift = roster.columns.find(
            (c) => c.title?.toLowerCase() === ass.shiftTitle?.toLowerCase() || c.id === ass.columnId
        );
        if (!matchingShift) {
            const err = new Error(`Cannot publish roster: Assignment has shift '${ass.shiftTitle}' which is not configured in this roster.`);
            err.code = "VALIDATION_ERROR";
            throw err;
        }

        if (Array.isArray(roster.dutyAreas) && roster.dutyAreas.length > 0) {
            const matchingDutyArea = roster.dutyAreas.find(
                (da) => da.name?.toLowerCase() === ass.dutyArea?.toLowerCase() || da.id === ass.dutyArea
            );
            if (!matchingDutyArea) {
                const err = new Error(`Cannot publish roster: Assignment has duty area '${ass.dutyArea}' which is not configured in this roster.`);
                err.code = "VALIDATION_ERROR";
                throw err;
            }
        }
    }

    roster.status = "PUBLISHED";
    roster.publishedBy = userId;
    roster.publishedAt = new Date();
    roster.updatedBy = userId;
    await roster.save();

    return roster;
};

const shareRosterForReview = async ({ rosterId, hospitalId, userIds, userId }) => {
    if (!isValidObjectId(rosterId)) {
        const err = new Error("Invalid roster ID.");
        err.code = "VALIDATION_ERROR";
        throw err;
    }

    const roster = await Roster.findOne({ _id: rosterId, hospitalId });
    if (!roster) {
        const err = new Error("Roster not found.");
        err.code = "NOT_FOUND";
        throw err;
    }

    const requestedUserIds = (userIds || []).filter((id) => isValidObjectId(id));
    if (requestedUserIds.length > 0) {
        const candidateUsers = await User.find({
            _id: { $in: requestedUserIds },
            hospitalId,
            status: "active",
        })
            .select("_id role status permissions employeeId")
            .populate("employeeId", "employmentStatus")
            .lean();

        roster.sharedWith = candidateUsers
            .filter((candidate) => {
                const isInactiveEmployee = candidate.employeeId && candidate.employeeId.employmentStatus === "INACTIVE";
                if (isInactiveEmployee) return false;
                return (
                    hasPermission(candidate, PERMISSIONS.ROSTER_VIEW) ||
                    hasPermission(candidate, PERMISSIONS.ROSTER_MANAGE)
                );
            })
            .map((candidate) => candidate._id);
    } else {
        roster.sharedWith = [];
    }
    roster.updatedBy = userId;
    await roster.save();

    return Roster.findById(roster._id)
        .populate("sharedWith", "name email")
        .lean();
};

const addReviewComment = async ({ rosterId, hospitalId, userId, comment, isManager = false }) => {
    if (!isValidObjectId(rosterId)) {
        const err = new Error("Invalid roster ID.");
        err.code = "VALIDATION_ERROR";
        throw err;
    }

    if (!comment || !String(comment).trim()) {
        const err = new Error("Comment text is required.");
        err.code = "VALIDATION_ERROR";
        throw err;
    }

    const roster = await Roster.findOne({ _id: rosterId, hospitalId });
    if (!roster) {
        const err = new Error("Roster not found.");
        err.code = "NOT_FOUND";
        throw err;
    }

    if (roster.status === "DRAFT" && !isManager) {
        const isSharedReviewer =
            Array.isArray(roster.sharedWith) &&
            roster.sharedWith.some((reviewerId) => reviewerId.toString() === userId.toString());
        if (!isSharedReviewer) {
            const err = new Error("This draft roster has not been shared with you for review.");
            err.code = "FORBIDDEN";
            throw err;
        }
    }

    roster.comments.push({
        userId,
        comment: String(comment).trim(),
        createdAt: new Date(),
    });

    await roster.save();

    return Roster.findById(roster._id)
        .populate("comments.userId", "name email")
        .lean();
};

const resolveReviewComment = async ({ rosterId, commentId, hospitalId, userId }) => {
    if (!isValidObjectId(rosterId) || !isValidObjectId(commentId)) {
        const err = new Error("Invalid roster or comment ID.");
        err.code = "VALIDATION_ERROR";
        throw err;
    }

    const roster = await Roster.findOne({ _id: rosterId, hospitalId });
    if (!roster) {
        const err = new Error("Roster not found.");
        err.code = "NOT_FOUND";
        throw err;
    }

    const commentItem = roster.comments.id(commentId);
    if (!commentItem) {
        const err = new Error("Review comment not found.");
        err.code = "NOT_FOUND";
        throw err;
    }

    commentItem.resolved = true;
    commentItem.resolvedBy = userId;
    commentItem.resolvedAt = new Date();
    await roster.save();

    return Roster.findById(roster._id)
        .populate("comments.userId", "name email")
        .lean();
};

const getMyRoster = async ({ userId, hospitalId, employeeId: paramEmployeeId, tab = "current" }) => {
    let employee = null;
    if (paramEmployeeId && isValidObjectId(paramEmployeeId)) {
        employee = await Employee.findOne({ _id: paramEmployeeId, hospitalId }).lean();
    }
    if (!employee && paramEmployeeId && typeof paramEmployeeId === "object") {
        const empId = paramEmployeeId._id || paramEmployeeId.id;
        if (empId && isValidObjectId(empId)) {
            employee = await Employee.findOne({ _id: empId, hospitalId }).lean();
        }
    }
    if (!employee && userId) {
        employee = await Employee.findOne({ userId, hospitalId }).lean();
    }

    if (!employee) {
        return [];
    }

    const [timezone, publishedRosters] = await Promise.all([
        getHospitalTimezone(hospitalId),
        Roster.find({ hospitalId, status: "PUBLISHED" })
            .select("_id title startDate endDate")
            .lean(),
    ]);

    const publishedRosterIds = publishedRosters.map((r) => r._id);
    if (publishedRosterIds.length === 0) {
        return [];
    }

    const normalizedTab = String(tab).toLowerCase();
    const sortOrder = normalizedTab === "history" ? { date: -1, startTime: 1 } : { date: 1, startTime: 1 };

    const allAssignments = await RosterAssignment.find({
        hospitalId,
        employeeId: employee._id,
        rosterId: { $in: publishedRosterIds },
    })
        .populate("rosterId", "title startDate endDate status")
        .sort(sortOrder)
        .lean();

    const todayStr = getHospitalTodayDateStr(new Date(), timezone);
    const assignments = allAssignments.filter((a) => {
        const assDateStr = resolveDateInHospitalCalendar(a.date, timezone);
        if (!assDateStr) return false;
        if (normalizedTab === "history") return assDateStr < todayStr;
        if (normalizedTab === "all") return true;
        return assDateStr >= todayStr;
    });

    return assignments.map((a) => ({
        id: a._id,
        _id: a._id,
        rosterId: a.rosterId?._id || a.rosterId,
        rosterTitle: a.rosterId?.title || "Published Roster",
        date: a.date,
        shiftTitle: a.shiftTitle,
        startTime: a.startTime,
        endTime: a.endTime,
        dutyArea: a.dutyArea,
        notes: a.notes,
        isOverride: !!a.isOverride,
        employeeName: `${employee.firstName} ${employee.lastName}`.trim(),
    }));
};

const duplicateRoster = async ({
    rosterId,
    hospitalId,
    userId,
    title,
    startDate,
    endDate,
    includeAssignments = false,
}) => {
    if (!isValidObjectId(rosterId)) {
        const err = new Error("Invalid roster ID.");
        err.code = "VALIDATION_ERROR";
        throw err;
    }

    const sourceRoster = await Roster.findOne({ _id: rosterId, hospitalId }).lean();
    if (!sourceRoster) {
        const err = new Error("Source roster not found.");
        err.code = "NOT_FOUND";
        throw err;
    }

    const targetTitle = title && String(title).trim()
        ? String(title).trim()
        : `${sourceRoster.title} (Copy)`;

    if (!startDate || !endDate) {
        const err = new Error("Start date and end date are required to clone a roster.");
        err.code = "VALIDATION_ERROR";
        throw err;
    }

    const targetStart = new Date(startDate);
    const targetEnd = new Date(endDate);
    if (isNaN(targetStart.getTime()) || isNaN(targetEnd.getTime())) {
        const err = new Error("Invalid date format.");
        err.code = "VALIDATION_ERROR";
        throw err;
    }
    if (targetStart > targetEnd) {
        const err = new Error("Start date must be less than or equal to end date.");
        err.code = "VALIDATION_ERROR";
        throw err;
    }

    const clonedRoster = await Roster.create({
        hospitalId,
        title: targetTitle,
        startDate: targetStart,
        endDate: targetEnd,
        status: "DRAFT",
        columns: Array.isArray(sourceRoster.columns) ? sourceRoster.columns : [],
        dutyAreas: Array.isArray(sourceRoster.dutyAreas) ? sourceRoster.dutyAreas : [],
        createdBy: userId,
    });

    let copiedCount = 0;
    let skippedCount = 0;

    if (includeAssignments) {
        const sourceAssignments = await RosterAssignment.find({
            rosterId: sourceRoster._id,
            hospitalId,
        })
            .sort({ date: 1, startTime: 1 })
            .lean();

        const srcStartStr = toCalendarDateStr(sourceRoster.startDate);
        const tgtStartStr = toCalendarDateStr(targetStart);
        const tgtEndStr = toCalendarDateStr(targetEnd);
        const srcStartUtc = new Date(`${srcStartStr}T12:00:00.000Z`);
        const tgtStartUtc = new Date(`${tgtStartStr}T12:00:00.000Z`);

        const cloneCandidates = [];
        for (const ass of sourceAssignments) {
            const assDateStr = toCalendarDateStr(ass.date);
            if (!assDateStr) continue;
            const assUtc = new Date(`${assDateStr}T12:00:00.000Z`);
            const offsetDays = Math.round((assUtc.getTime() - srcStartUtc.getTime()) / (24 * 3600 * 1000));
            const mappedUtc = new Date(tgtStartUtc.getTime() + offsetDays * 24 * 3600 * 1000);
            const mappedDateStr = mappedUtc.toISOString().split("T")[0];

            if (mappedDateStr < tgtStartStr || mappedDateStr > tgtEndStr) {
                skippedCount += 1;
                continue;
            }

            cloneCandidates.push({
                employeeId: ass.employeeId,
                date: mappedUtc,
                columnId: ass.columnId,
                shiftTitle: ass.shiftTitle,
                startTime: ass.startTime,
                endTime: ass.endTime,
                dutyArea: ass.dutyArea,
                notes: ass.notes,
            });
        }

        const { docsToInsert, skippedCount: batchSkipped } = await prepareBatchRosterAssignments({
            hospitalId,
            userId,
            roster: clonedRoster,
            items: cloneCandidates,
            skipOnError: true,
        });
        skippedCount += batchSkipped;

        if (docsToInsert.length > 0) {
            const inserted = await RosterAssignment.insertMany(docsToInsert, { ordered: false }).catch((err) => {
                if (Array.isArray(err?.insertedDocs)) {
                    skippedCount += Math.max(0, docsToInsert.length - err.insertedDocs.length);
                    return err.insertedDocs;
                }
                skippedCount += docsToInsert.length;
                return [];
            });
            copiedCount += inserted.length;
        }
    }

    return {
        ...clonedRoster.toObject(),
        assignmentCount: copiedCount,
        copiedCount,
        skippedCount,
    };
};

module.exports = {
    listRosters,
    getRosterById,
    getRosterHistory,
    createRoster,
    duplicateRoster,
    updateRosterDraft,
    deleteRosterDraft,
    publishRoster,
    shareRosterForReview,
    addReviewComment,
    resolveReviewComment,
    getMyRoster,
};
