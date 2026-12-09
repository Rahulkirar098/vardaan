const mongoose = require("mongoose");
const Leave = require("../models/leave.model");
const Employee = require("../models/employee.model");
const Hospital = require("../models/hospital.model");
const { LEAVE_STATUSES, VALID_LEAVE_TYPES } = require("../constants/leave.constants");
const { PERMISSIONS } = require("../config/permissions");
const { hasPermission } = require("../config/rolePermissions");
const { isEmployeeEmployedOnDate } = require("../utils/employment.utils");
const { parsePagination, buildPaginationMeta } = require("../utils/pagination.util");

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
 * Calculates total calendar days inclusively between two dates
 */
const calculateTotalDays = (startDate, endDate, options = {}) => {
    const start = new Date(startDate);
    const end = new Date(endDate);

    const startUTC = Date.UTC(start.getFullYear(), start.getMonth(), start.getDate());
    const endUTC = Date.UTC(end.getFullYear(), end.getMonth(), end.getDate());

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
 * Normalizes a date to start or end of day for range matching
 */
const normalizeToMidnight = (dateVal, isEndOfDay = false) => {
    const d = new Date(dateVal);
    if (isEndOfDay) {
        return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999);
    }
    return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0);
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
        includeAppliedBy = true,
        includeDecisionUsers = true,
    } = {}
) => {
    const employeeSelect = includeEmployeeUserId
        ? "firstName lastName email employeeId positionId userId"
        : "firstName lastName email employeeId positionId";

    let populatedQuery = mongoQuery.populate({
        path: "employeeId",
        select: employeeSelect,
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
    const meta = buildPaginationMeta(total, page, limit);

    return {
        leaves,
        data: leaves,
        ...meta,
        pagination: meta,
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
 * Strips private fields from coworker leaves shown in Who's On Leave calendar
 */
const toPublicCalendarLeave = (leave) => ({
    _id: leave._id,
    hospitalId: leave.hospitalId,
    employeeId: leave.employeeId,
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

    const start = normalizeToMidnight(leaveData.startDate, false);
    const end = normalizeToMidnight(leaveData.endDate, true);
    const isHalfDay = Boolean(leaveData.isHalfDay);
    const halfDaySession = leaveData.halfDaySession || (isHalfDay ? "FIRST_HALF" : null);

    const hospitalObj = await Hospital.findById(hospitalId).select("timezone").lean();
    const tz = hospitalObj?.timezone || "Asia/Kolkata";

    if (!isEmployeeEmployedOnDate(employeeRecord, start, tz) || !isEmployeeEmployedOnDate(employeeRecord, end, tz)) {
        throw createServiceError(
            "Cannot apply for leave for dates outside your employment period / after last working day.",
            "EMPLOYMENT_ENDED"
        );
    }

    let totalDays = calculateTotalDays(start, end, { isHalfDay });
    if (leaveData.totalDays && !isNaN(Number(leaveData.totalDays)) && Number(leaveData.totalDays) >= 0.5) {
        totalDays = Number(leaveData.totalDays);
    }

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
        return { leaves: [], data: [], total: 0, page: 1, limit: 20 };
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

    return await fetchPaginatedLeaves({
        filter,
        query,
        defaultLimit: 20,
        sort: { createdAt: -1 },
        populateOptions: { includeAppliedBy: false },
    });
};

/**
 * Resolves optional date overlap filters (`startDate`/`endDate` or `month`/`year`) for calendar queries.
 */
const resolveCalendarRangeFilter = (query = {}) => {
    let rangeStart = null;
    let rangeEnd = null;

    if (query.startDate || query.endDate) {
        if (query.startDate) {
            const parsedStart = new Date(query.startDate);
            if (!isNaN(parsedStart.getTime())) {
                rangeStart = normalizeToMidnight(parsedStart, false);
            }
        }
        if (query.endDate) {
            const parsedEnd = new Date(query.endDate);
            if (!isNaN(parsedEnd.getTime())) {
                rangeEnd = normalizeToMidnight(parsedEnd, true);
            }
        }
    } else if (query.month && query.year) {
        const monthNum = Number(query.month);
        const yearNum = Number(query.year);
        if (Number.isInteger(monthNum) && monthNum >= 1 && monthNum <= 12 && Number.isInteger(yearNum) && yearNum >= 1970) {
            rangeStart = new Date(yearNum, monthNum - 1, 1, 0, 0, 0, 0);
            rangeEnd = new Date(yearNum, monthNum, 0, 23, 59, 59, 999);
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
 * - Approved leaves are visible to everyone in the hospital (coworker private fields stripped unless owner/workforce).
 * - Approved + Pending leaves are visible to Admins, Super Admins, and employees with workforce leave permissions.
 * - Rejected and Cancelled leaves are never included on Who's On Leave.
 */
const getLeaveCalendar = async ({ user, query = {} }) => {
    const hospitalId = user.hospitalId;
    const canViewWorkforce = hasAnyLeavePermission(user, WORKFORCE_CALENDAR_PERMISSIONS);
    const employeeRecord = canViewWorkforce
        ? null
        : await getEmployeeForUser(getUserId(user), hospitalId);

    const filter = {
        hospitalId,
        status: canViewWorkforce
            ? { $in: [LEAVE_STATUSES.APPROVED, LEAVE_STATUSES.PENDING] }
            : LEAVE_STATUSES.APPROVED,
        ...resolveCalendarRangeFilter(query),
    };

    const transform = canViewWorkforce
        ? null
        : (leave) => (isLeaveOwner(leave, user, employeeRecord) ? leave : toPublicCalendarLeave(leave));

    return await fetchPaginatedLeaves({
        filter,
        query,
        defaultLimit: 100,
        maxLimit: 200,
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
    }

    if (query.search && String(query.search).trim()) {
        const searchRegex = new RegExp(String(query.search).trim(), "i");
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

    return await fetchPaginatedLeaves({
        filter,
        query,
        defaultLimit: 20,
        sort: { createdAt: -1 },
    });
};

/**
 * Get leave statistics for the hospital dashboard & metrics cards
 */
const getLeaveStats = async ({ user }) => {
    const hospitalId = user.hospitalId;
    const now = new Date();
    const todayStart = normalizeToMidnight(now, false);
    const todayEnd = normalizeToMidnight(now, true);

    const [pending, approved, rejected, currentlyOnLeave, total] = await Promise.all([
        Leave.countDocuments({ hospitalId, status: LEAVE_STATUSES.PENDING }),
        Leave.countDocuments({ hospitalId, status: LEAVE_STATUSES.APPROVED }),
        Leave.countDocuments({ hospitalId, status: LEAVE_STATUSES.REJECTED }),
        Leave.countDocuments({
            hospitalId,
            status: LEAVE_STATUSES.APPROVED,
            startDate: { $lte: todayEnd },
            endDate: { $gte: todayStart },
        }),
        Leave.countDocuments({ hospitalId }),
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

const DEFAULT_LEAVE_ALLOCATIONS = Object.freeze({
    CASUAL: 12,
    SICK: 10,
    ANNUAL: 15,
    EMERGENCY: 5,
    UNPAID: 0,
});

/**
 * Get leave balance for an employee (Allocated, Used, Available)
 */
const getLeaveBalance = async ({ user, employeeId: targetEmpId }) => {
    const hospitalId = user.hospitalId;
    const employeeRecord = targetEmpId && mongoose.Types.ObjectId.isValid(targetEmpId)
        ? await Employee.findOne({ _id: targetEmpId, hospitalId }).lean()
        : await getEmployeeForUser(getUserId(user), hospitalId);

    if (!employeeRecord) {
        return { balances: [] };
    }

    const currentYear = new Date().getFullYear();
    const yearStart = new Date(currentYear, 0, 1, 0, 0, 0, 0);
    const yearEnd = new Date(currentYear, 11, 31, 23, 59, 59, 999);

    const approvedLeaves = await Leave.find({
        hospitalId,
        employeeId: employeeRecord._id,
        status: LEAVE_STATUSES.APPROVED,
        startDate: { $lte: yearEnd },
        endDate: { $gte: yearStart },
    }).lean();

    const usedMap = {};
    approvedLeaves.forEach((l) => {
        usedMap[l.leaveType] = (usedMap[l.leaveType] || 0) + (l.totalDays || 0);
    });

    const balances = VALID_LEAVE_TYPES.map((type) => {
        const allocated = DEFAULT_LEAVE_ALLOCATIONS[type] || 0;
        const used = usedMap[type] || 0;
        const available = type === "UNPAID" ? 999 : Math.max(0, allocated - used);
        return {
            leaveType: type,
            allocated,
            used,
            available,
        };
    });

    return {
        employeeId: employeeRecord._id,
        employeeName: `${employeeRecord.firstName} ${employeeRecord.lastName}`.trim(),
        year: currentYear,
        balances,
    };
};

module.exports = {
    applyLeave,
    getMyLeaves,
    getLeaveCalendar,
    getHospitalLeaves,
    getLeaveStats,
    getLeaveBalance,
    getLeaveById,
    approveLeave,
    rejectLeave,
    cancelLeave,
    calculateTotalDays,
};
