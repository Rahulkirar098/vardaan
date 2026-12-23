const mongoose = require("mongoose");
const Leave = require("../models/leave.model");
const Employee = require("../models/employee.model");
const Hospital = require("../models/hospital.model");
const { LEAVE_STATUSES } = require("../constants/leave.constants");
const { PERMISSIONS } = require("../config/permissions");
const { hasPermission } = require("../config/rolePermissions");
const { isEmployeeEmployedOnDate } = require("../utils/employment.utils");
const { parsePagination, buildPaginationMeta } = require("../utils/pagination.util");
const { getHospitalTodayDateStr, isValidTimezone } = require("../utils/timezone.utils");
const { parseDate } = require("../validators/leave.validator");

const WORKFORCE_CALENDAR_PERMISSIONS = [
    PERMISSIONS.LEAVE_VIEW_WORKFORCE,
    PERMISSIONS.LEAVE_VIEW,
    PERMISSIONS.LEAVE_MANAGE,
];

const WORKFORCE_READ_PERMISSIONS = [
    ...WORKFORCE_CALENDAR_PERMISSIONS,
    PERMISSIONS.LEAVE_APPROVE,
    PERMISSIONS.LEAVE_REJECT,
];

const createServiceError = (message, code) => {
    const err = new Error(message);
    err.code = code;
    return err;
};

const getUserId = (user) => user?.id || user?._id || null;

const hasAnyLeavePermission = (user, permissions = []) => {
    if (!user) return false;
    if (user.role === "admin" || user.role === "super_admin") return true;
    return permissions.some((permission) => hasPermission(user, permission));
};

/**
 * Resolves a hospital's effective IANA timezone (defaults to Asia/Kolkata).
 */
const getHospitalTimezone = async (hospitalId) => {
    if (!hospitalId) return "Asia/Kolkata";
    const hospitalObj = await Hospital.findById(hospitalId).select("timezone").lean();
    return isValidTimezone(hospitalObj?.timezone) ? hospitalObj.timezone : "Asia/Kolkata";
};

/**
 * Resolves a date input into a canonical hospital calendar date string (`YYYY-MM-DD`).
 * Date-only `YYYY-MM-DD` strings preserve their calendar date; timestamps convert in `timezone`.
 */
const resolveDateStrInTimezone = (dateVal, timezone = "Asia/Kolkata") => {
    if (!dateVal) return null;
    if (typeof dateVal === "string") {
        const trimmed = dateVal.trim();
        const ymdMatch = trimmed.match(/^(\d{4}-\d{2}-\d{2})$/);
        if (ymdMatch) {
            return parseDate(trimmed) ? ymdMatch[1] : null;
        }
    }
    const parsed = parseDate(dateVal);
    if (!parsed) return null;
    return getHospitalTodayDateStr(parsed, timezone);
};

/**
 * Converts a canonical `YYYY-MM-DD` date string (or date input) into start/end UTC day boundaries.
 */
const normalizeToMidnight = (dateVal, isEndOfDay = false, timezone = "Asia/Kolkata") => {
    const dateStr = resolveDateStrInTimezone(dateVal, timezone);
    if (!dateStr) {
        return new Date(NaN);
    }
    return new Date(`${dateStr}T${isEndOfDay ? "23:59:59.999" : "00:00:00.000"}Z`);
};

/**
 * Calculates total calendar days inclusively between two dates using UTC calendar days.
 */
const calculateTotalDays = (startDate, endDate, options = {}) => {
    const startStr = resolveDateStrInTimezone(startDate);
    const endStr = resolveDateStrInTimezone(endDate);

    let startUTC;
    let endUTC;

    if (startStr && endStr) {
        const [sy, sm, sd] = startStr.split("-").map(Number);
        const [ey, em, ed] = endStr.split("-").map(Number);
        startUTC = Date.UTC(sy, sm - 1, sd);
        endUTC = Date.UTC(ey, em - 1, ed);
    } else {
        const start = new Date(startDate);
        const end = new Date(endDate);
        startUTC = Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate());
        endUTC = Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), end.getUTCDate());
    }

    const diffDays = Math.floor((endUTC - startUTC) / (1000 * 60 * 60 * 24)) + 1;
    if (diffDays <= 0) return 0.5;

    if (diffDays === 1 && options.isHalfDay) {
        return 0.5;
    }

    if (diffDays > 1 && options.isHalfDay) {
        return diffDays - 0.5;
    }

    return diffDays > 0 ? diffDays : 1;
};

/**
 * Helper to retrieve the Employee record linked to a User
 */
const getEmployeeForUser = async (userOrId, hospitalId) => {
    if (!userOrId || !hospitalId) return null;

    let userId = null;
    let userEmpId = null;

    if (
        typeof userOrId === "string" ||
        userOrId instanceof mongoose.Types.ObjectId ||
        userOrId?._bsontype
    ) {
        userId = userOrId.toString();
    } else if (typeof userOrId === "object") {
        userId = getUserId(userOrId)?.toString() || null;
        if (userOrId.employeeId) {
            userEmpId = userOrId.employeeId.toString();
        }
    }

    if (userEmpId && mongoose.Types.ObjectId.isValid(userEmpId)) {
        const emp = await Employee.findOne({
            $or: [...(userId && mongoose.Types.ObjectId.isValid(userId) ? [{ userId }] : []), { _id: userEmpId }],
            hospitalId,
        }).lean();
        if (emp) return emp;
    }

    if (userId && mongoose.Types.ObjectId.isValid(userId)) {
        return await Employee.findOne({ userId, hospitalId }).lean();
    }

    return null;
};

/**
 * Unified ownership check across populated or unpopulated Leave documents
 */
const isLeaveOwner = (leave, user, userEmployee) => {
    if (!leave || !user) return false;
    const currentUserId = String(getUserId(user) || "");
    const leaveEmployeeId = leave.employeeId?._id || leave.employeeId;
    const leaveEmployeeUserId = leave.employeeId?.userId;
    const leaveAppliedById = leave.appliedBy?._id || leave.appliedBy;

    return Boolean(
        (userEmployee && leaveEmployeeId && String(leaveEmployeeId) === String(userEmployee._id)) ||
        (leaveEmployeeUserId && currentUserId && String(leaveEmployeeUserId) === currentUserId) ||
        (leaveAppliedById && currentUserId && String(leaveAppliedById) === currentUserId)
    );
};

/**
 * Shared populate builder for Leave queries
 */
const applyLeavePopulates = (
    mongoQuery,
    {
        includeEmployeeUserId = false,
        includeEmployeeEmail = true,
        includeAppliedBy = true,
        includeDecisionUsers = true,
    } = {}
) => {
    const fields = ["firstName", "lastName", "employeeId", "positionId"];
    if (includeEmployeeEmail) fields.push("email");
    if (includeEmployeeUserId) fields.push("userId");

    let populatedQuery = mongoQuery.populate({
        path: "employeeId",
        select: fields.join(" "),
        populate: { path: "positionId", select: "name" },
    });

    if (includeAppliedBy) {
        populatedQuery = populatedQuery.populate("appliedBy", "name email role");
    }

    if (includeDecisionUsers) {
        populatedQuery = populatedQuery
            .populate("approvedBy", "name email")
            .populate("rejectedBy", "name email")
            .populate("cancelledBy", "name email");
    }

    return populatedQuery;
};

/**
 * Shared paginated Leave list helper
 */
const fetchPaginatedLeaves = async ({
    filter,
    query = {},
    defaultLimit = 20,
    maxLimit = 100,
    sort = { createdAt: -1 },
    populateOptions = {},
    transform = null,
}) => {
    const { page, limit, skip } = parsePagination(query, { defaultLimit, maxLimit });

    const [rawLeaves, total] = await Promise.all([
        applyLeavePopulates(
            Leave.find(filter).sort(sort).skip(skip).limit(limit),
            populateOptions
        ).lean(),
        Leave.countDocuments(filter),
    ]);

    const leaves = typeof transform === "function" ? rawLeaves.map(transform) : rawLeaves;
    const pagination = buildPaginationMeta(total, page, limit);

    return {
        leaves,
        pagination,
    };
};

/**
 * Shared lookup + status validation for pending leave transitions
 */
const getPendingHospitalLeave = async ({ hospitalId, leaveId, action }) => {
    const leave = await Leave.findOne({ _id: leaveId, hospitalId }).populate("employeeId");
    if (!leave) {
        throw createServiceError("Leave request not found", "NOT_FOUND");
    }
    if (leave.status !== LEAVE_STATUSES.PENDING) {
        throw createServiceError(`Cannot ${action} leave request with status: ${leave.status}`, "BAD_REQUEST");
    }
    return leave;
};

/**
 * Shared self-protection guard for approval/rejection
 */
const assertNotOwnLeaveAction = async ({ leave, user, hospitalId, action }) => {
    const userEmployee = await getEmployeeForUser(getUserId(user), hospitalId);
    if (isLeaveOwner(leave, user, userEmployee)) {
        throw createServiceError(`You cannot ${action} your own leave request`, "FORBIDDEN");
    }
};

/**
 * Strips private coworker fields (email, userId, reason, actors) on Who's On Leave calendar
 */
const sanitizePublicEmployee = (emp) => {
    if (!emp || typeof emp !== "object") return emp || null;
    return {
        _id: emp._id,
        firstName: emp.firstName,
        lastName: emp.lastName,
        employeeId: emp.employeeId,
        positionId: emp.positionId || null,
    };
};

const toPublicCalendarLeave = (leave) => ({
    _id: leave._id,
    hospitalId: leave.hospitalId,
    employeeId: sanitizePublicEmployee(leave.employeeId),
    leaveType: leave.leaveType,
    startDate: leave.startDate,
    endDate: leave.endDate,
    totalDays: leave.totalDays,
    isHalfDay: leave.isHalfDay,
    halfDaySession: leave.halfDaySession,
    status: leave.status,
    createdAt: leave.createdAt,
});

/**
 * Apply for a new leave request
 */
const applyLeave = async ({ user, leaveData }) => {
    const hospitalId = user.hospitalId;
    if (!hospitalId) {
        throw createServiceError("Hospital context is required", "BAD_REQUEST");
    }

    const currentUserId = getUserId(user);
    let employeeRecord = null;

    if (user.role === "employee") {
        employeeRecord = await getEmployeeForUser(currentUserId, hospitalId);
        if (!employeeRecord) {
            throw createServiceError("No active employee profile found for this user", "NOT_FOUND");
        }
        if (employeeRecord.employmentStatus === "INACTIVE") {
            throw createServiceError("Inactive employees cannot submit leave requests", "FORBIDDEN");
        }
        if (leaveData.employeeId && String(leaveData.employeeId) !== String(employeeRecord._id)) {
            throw createServiceError("You cannot submit leave requests for another employee", "FORBIDDEN");
        }
    } else if (leaveData.employeeId) {
        employeeRecord = await Employee.findOne({
            _id: leaveData.employeeId,
            hospitalId,
        }).lean();
        if (!employeeRecord) {
            throw createServiceError("Employee not found in this hospital", "NOT_FOUND");
        }
    } else {
        employeeRecord = await getEmployeeForUser(currentUserId, hospitalId);
        if (!employeeRecord) {
            throw createServiceError("Employee ID is required", "BAD_REQUEST");
        }
    }

    const tz = await getHospitalTimezone(hospitalId);
    const startDateStr = resolveDateStrInTimezone(leaveData.startDate, tz);
    const endDateStr = resolveDateStrInTimezone(leaveData.endDate, tz);

    if (!startDateStr || !endDateStr) {
        throw createServiceError("Valid start and end dates are required", "BAD_REQUEST");
    }
    if (endDateStr < startDateStr) {
        throw createServiceError("End date cannot be before start date", "BAD_REQUEST");
    }

    if (!isEmployeeEmployedOnDate(employeeRecord, startDateStr, tz) || !isEmployeeEmployedOnDate(employeeRecord, endDateStr, tz)) {
        throw createServiceError(
            "Cannot apply for leave for dates outside your employment period / after last working day.",
            "EMPLOYMENT_ENDED"
        );
    }

    const hospitalTodayStr = getHospitalTodayDateStr(new Date(), tz);
    if (startDateStr < hospitalTodayStr) {
        throw createServiceError("Start date cannot be in the past", "BAD_REQUEST");
    }

    const start = new Date(`${startDateStr}T00:00:00.000Z`);
    const end = new Date(`${endDateStr}T23:59:59.999Z`);
    const isHalfDay = Boolean(leaveData.isHalfDay);
    const halfDaySession = isHalfDay ? (leaveData.halfDaySession || "FIRST_HALF") : null;

    // Server-authoritative duration calculation (never trust client-submitted totalDays)
    const totalDays = calculateTotalDays(startDateStr, endDateStr, { isHalfDay });

    const overlappingLeave = await Leave.findOne({
        hospitalId,
        employeeId: employeeRecord._id,
        status: { $in: [LEAVE_STATUSES.PENDING, LEAVE_STATUSES.APPROVED] },
        startDate: { $lte: end },
        endDate: { $gte: start },
    }).lean();

    if (overlappingLeave) {
        throw createServiceError("You already have an active leave request covering the selected dates", "CONFLICT");
    }

    const leave = await Leave.create({
        hospitalId,
        employeeId: employeeRecord._id,
        leaveType: leaveData.leaveType,
        startDate: start,
        endDate: end,
        totalDays,
        isHalfDay,
        halfDaySession,
        reason: String(leaveData.reason).trim(),
        status: LEAVE_STATUSES.PENDING,
        appliedBy: currentUserId,
    });

    return await applyLeavePopulates(Leave.findById(leave._id), {
        includeDecisionUsers: false,
    }).lean();
};

/**
 * Get leave requests for the authenticated employee
 */
const getMyLeaves = async ({ user, query = {} }) => {
    const hospitalId = user.hospitalId;
    const employeeRecord = await getEmployeeForUser(getUserId(user), hospitalId);

    if (!employeeRecord) {
        return {
            leaves: [],
            pagination: buildPaginationMeta(0, 1, 20),
        };
    }

    const filter = {
        hospitalId,
        employeeId: employeeRecord._id,
    };

    if (query.status && Object.values(LEAVE_STATUSES).includes(query.status)) {
        filter.status = query.status;
    }

    if (query.leaveType) {
        filter.leaveType = query.leaveType;
    }

    if (query.search && String(query.search).trim()) {
        const escaped = String(query.search).trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        filter.reason = new RegExp(escaped, "i");
    }

    const hasDateFilter =
        (query.month !== undefined && query.month !== "") ||
        (query.year !== undefined && query.year !== "") ||
        Boolean(query.startDate) ||
        Boolean(query.endDate);

    if (hasDateFilter) {
        const tz = await getHospitalTimezone(hospitalId);
        Object.assign(filter, resolveCalendarRangeFilter(query, tz, { allowYearOnly: true }));
    }

    return await fetchPaginatedLeaves({
        filter,
        query,
        defaultLimit: 20,
        sort: { createdAt: -1 },
        populateOptions: { includeAppliedBy: false },
    });
};

/**
 * Resolves validated date overlap filters (`startDate`/`endDate` or `month`/`year`) for calendar queries.
 */
const resolveCalendarRangeFilter = (query = {}, timezone = "Asia/Kolkata", { allowYearOnly = false } = {}) => {
    let rangeStart = null;
    let rangeEnd = null;

    if (query.startDate || query.endDate) {
        if (query.startDate) {
            const startStr = resolveDateStrInTimezone(query.startDate, timezone);
            if (!startStr) {
                throw createServiceError("Invalid startDate parameter", "BAD_REQUEST");
            }
            rangeStart = new Date(`${startStr}T00:00:00.000Z`);
        }
        if (query.endDate) {
            const endStr = resolveDateStrInTimezone(query.endDate, timezone);
            if (!endStr) {
                throw createServiceError("Invalid endDate parameter", "BAD_REQUEST");
            }
            rangeEnd = new Date(`${endStr}T23:59:59.999Z`);
        }
        if (rangeStart && rangeEnd && rangeEnd < rangeStart) {
            throw createServiceError("endDate cannot be before startDate", "BAD_REQUEST");
        }
    } else if (
        (query.month !== undefined && query.month !== "") ||
        (query.year !== undefined && query.year !== "")
    ) {
        const hasMonth = query.month !== undefined && query.month !== "";
        const hasYear = query.year !== undefined && query.year !== "";

        if (allowYearOnly && !hasMonth && hasYear) {
            const yearNum = Number(query.year);
            if (!Number.isInteger(yearNum) || yearNum < 1970 || yearNum > 2100) {
                throw createServiceError("Valid year parameter is required", "BAD_REQUEST");
            }
            rangeStart = new Date(`${yearNum}-01-01T00:00:00.000Z`);
            rangeEnd = new Date(`${yearNum}-12-31T23:59:59.999Z`);
        } else {
            const monthNum = Number(query.month);
            const fallbackYear = Number(getHospitalTodayDateStr(new Date(), timezone).slice(0, 4));
            const yearNum = hasYear ? Number(query.year) : (allowYearOnly ? fallbackYear : NaN);
            if (
                !Number.isInteger(monthNum) ||
                monthNum < 1 ||
                monthNum > 12 ||
                !Number.isInteger(yearNum) ||
                yearNum < 1970 ||
                yearNum > 2100
            ) {
                throw createServiceError("Valid month (1-12) and year parameters are required", "BAD_REQUEST");
            }
            const mm = String(monthNum).padStart(2, "0");
            const lastDay = String(new Date(Date.UTC(yearNum, monthNum, 0)).getUTCDate()).padStart(2, "0");
            rangeStart = new Date(`${yearNum}-${mm}-01T00:00:00.000Z`);
            rangeEnd = new Date(`${yearNum}-${mm}-${lastDay}T23:59:59.999Z`);
        }
    }

    const rangeFilter = {};
    if (rangeEnd) {
        rangeFilter.startDate = { $lte: rangeEnd };
    }
    if (rangeStart) {
        rangeFilter.endDate = { $gte: rangeStart };
    }
    return rangeFilter;
};

/**
 * Get leave calendar data for Who's On Leave view.
 * - Approved leaves are visible to every authenticated hospital user (coworker private fields stripped).
 * - Approved + Pending leaves are visible to Admins and employees with workforce leave permissions.
 * - Rejected and Cancelled leaves are never included on Who's On Leave.
 */
const getLeaveCalendar = async ({ user, query = {} }) => {
    const hospitalId = user.hospitalId;
    if (!hospitalId) {
        throw createServiceError("Hospital context is required", "BAD_REQUEST");
    }

    const tz = await getHospitalTimezone(hospitalId);
    const rangeFilter = resolveCalendarRangeFilter(query, tz);
    const canViewWorkforce = hasAnyLeavePermission(user, WORKFORCE_CALENDAR_PERMISSIONS);
    const employeeRecord = canViewWorkforce
        ? null
        : await getEmployeeForUser(getUserId(user), hospitalId);

    const filter = {
        hospitalId,
        status: canViewWorkforce
            ? { $in: [LEAVE_STATUSES.APPROVED, LEAVE_STATUSES.PENDING] }
            : LEAVE_STATUSES.APPROVED,
        ...rangeFilter,
    };

    const transform = canViewWorkforce
        ? null
        : (leave) => (isLeaveOwner(leave, user, employeeRecord) ? leave : toPublicCalendarLeave(leave));

    return await fetchPaginatedLeaves({
        filter,
        query,
        defaultLimit: 200,
        maxLimit: 500,
        sort: { startDate: 1, createdAt: -1 },
        populateOptions: { includeEmployeeUserId: true, includeDecisionUsers: false },
        transform,
    });
};

/**
 * Get hospital-wide leave requests (for Admins / Authorized HR)
 */
const getHospitalLeaves = async ({ user, query = {} }) => {
    const hospitalId = user.hospitalId;
    const filter = { hospitalId };

    if (query.status && Object.values(LEAVE_STATUSES).includes(query.status)) {
        filter.status = query.status;
    }

    if (query.leaveType) {
        filter.leaveType = query.leaveType;
    }

    if (query.employeeId && mongoose.Types.ObjectId.isValid(query.employeeId)) {
        filter.employeeId = query.employeeId;
    } else if (query.search && String(query.search).trim()) {
        const escaped = String(query.search).trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const searchRegex = new RegExp(escaped, "i");
        const matchingEmployees = await Employee.find({
            hospitalId,
            $or: [
                { firstName: searchRegex },
                { lastName: searchRegex },
                { email: searchRegex },
                { employeeId: searchRegex },
            ],
        }).select("_id").lean();

        filter.employeeId = { $in: matchingEmployees.map((e) => e._id) };
    }

    const hasDateFilter =
        (query.month !== undefined && query.month !== "") ||
        (query.year !== undefined && query.year !== "") ||
        Boolean(query.startDate) ||
        Boolean(query.endDate);

    if (hasDateFilter) {
        const tz = await getHospitalTimezone(hospitalId);
        Object.assign(filter, resolveCalendarRangeFilter(query, tz, { allowYearOnly: true }));
    }

    return await fetchPaginatedLeaves({
        filter,
        query,
        defaultLimit: 20,
        sort: { createdAt: -1 },
    });
};

/**
 * Get leave statistics for the hospital dashboard & metrics cards (using hospital timezone)
 */
const getLeaveStats = async ({ user, query = {} }) => {
    const hospitalId = user.hospitalId;
    const tz = await getHospitalTimezone(hospitalId);
    const todayStr = getHospitalTodayDateStr(new Date(), tz);
    const todayStart = new Date(`${todayStr}T00:00:00.000Z`);
    const todayEnd = new Date(`${todayStr}T23:59:59.999Z`);

    const hasDateFilter =
        (query.month !== undefined && query.month !== "") ||
        (query.year !== undefined && query.year !== "") ||
        Boolean(query.startDate) ||
        Boolean(query.endDate);

    const periodFilter = hasDateFilter
        ? resolveCalendarRangeFilter(query, tz, { allowYearOnly: true })
        : {};

    const [pending, approved, rejected, currentlyOnLeave, total] = await Promise.all([
        Leave.countDocuments({ hospitalId, status: LEAVE_STATUSES.PENDING, ...periodFilter }),
        Leave.countDocuments({ hospitalId, status: LEAVE_STATUSES.APPROVED, ...periodFilter }),
        Leave.countDocuments({ hospitalId, status: LEAVE_STATUSES.REJECTED, ...periodFilter }),
        Leave.countDocuments({
            hospitalId,
            status: LEAVE_STATUSES.APPROVED,
            startDate: { $lte: todayEnd },
            endDate: { $gte: todayStart },
        }),
        Leave.countDocuments({ hospitalId, ...periodFilter }),
    ]);

    return {
        pending,
        approved,
        rejected,
        currentlyOnLeave,
        total,
    };
};

/**
 * Get a single leave request by ID
 */
const getLeaveById = async ({ user, leaveId }) => {
    const hospitalId = user.hospitalId;
    const leave = await applyLeavePopulates(
        Leave.findOne({ _id: leaveId, hospitalId }),
        { includeEmployeeUserId: true }
    ).lean();

    if (!leave) {
        throw createServiceError("Leave request not found", "NOT_FOUND");
    }

    const canViewWorkforce = hasAnyLeavePermission(user, WORKFORCE_READ_PERMISSIONS);
    const userEmployee = canViewWorkforce
        ? null
        : await getEmployeeForUser(getUserId(user), hospitalId);

    if (!canViewWorkforce && !isLeaveOwner(leave, user, userEmployee)) {
        throw createServiceError("You do not have permission to view this leave request", "FORBIDDEN");
    }

    return leave;
};

/**
 * Approve a pending leave request
 */
const approveLeave = async ({ user, leaveId }) => {
    const hospitalId = user.hospitalId;
    const leave = await getPendingHospitalLeave({ hospitalId, leaveId, action: "approve" });
    await assertNotOwnLeaveAction({ leave, user, hospitalId, action: "approve" });

    leave.status = LEAVE_STATUSES.APPROVED;
    leave.approvedBy = getUserId(user);
    leave.approvedAt = new Date();

    await leave.save();

    return await getLeaveById({ user, leaveId });
};

/**
 * Reject a pending leave request
 */
const rejectLeave = async ({ user, leaveId, rejectionReason }) => {
    const hospitalId = user.hospitalId;
    const leave = await getPendingHospitalLeave({ hospitalId, leaveId, action: "reject" });
    await assertNotOwnLeaveAction({ leave, user, hospitalId, action: "reject" });

    if (!rejectionReason || !String(rejectionReason).trim()) {
        throw createServiceError("Rejection reason is required", "BAD_REQUEST");
    }

    leave.status = LEAVE_STATUSES.REJECTED;
    leave.rejectedBy = getUserId(user);
    leave.rejectedAt = new Date();
    leave.rejectionReason = String(rejectionReason).trim();

    await leave.save();

    return await getLeaveById({ user, leaveId });
};

/**
 * Cancel a pending leave request (by owner or admin)
 */
const cancelLeave = async ({ user, leaveId }) => {
    const hospitalId = user.hospitalId;
    const leave = await getPendingHospitalLeave({ hospitalId, leaveId, action: "cancel" });

    const canManageAll = hasAnyLeavePermission(user, [PERMISSIONS.LEAVE_MANAGE]);
    const userEmployee = canManageAll
        ? null
        : await getEmployeeForUser(getUserId(user), hospitalId);

    if (user.role === "employee" && !canManageAll && !isLeaveOwner(leave, user, userEmployee)) {
        throw createServiceError("You can only cancel your own leave requests", "FORBIDDEN");
    }

    leave.status = LEAVE_STATUSES.CANCELLED;
    leave.cancelledBy = getUserId(user);
    leave.cancelledAt = new Date();

    await leave.save();

    return await getLeaveById({ user, leaveId });
};

module.exports = {
    applyLeave,
    getMyLeaves,
    getLeaveCalendar,
    getHospitalLeaves,
    getLeaveStats,
    getLeaveById,
    approveLeave,
    rejectLeave,
    cancelLeave,
    calculateTotalDays,
};
