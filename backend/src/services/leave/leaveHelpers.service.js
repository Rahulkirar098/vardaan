const mongoose = require("mongoose");
const Leave = require("../../models/leave.model");
const Employee = require("../../models/employee.model");
const Hospital = require("../../models/hospital.model");
const { LEAVE_STATUSES } = require("../../constants/leave.constants");
const { PERMISSIONS } = require("../../config/permissions");
const { hasPermission } = require("../../config/rolePermissions");
const { parsePagination, buildPaginationMeta } = require("../../utils/pagination.util");
const { getHospitalTodayDateStr, isValidTimezone } = require("../../utils/timezone.utils");
const { createServiceError } = require("../../utils/appError.util");
const { parseDate } = require("../../validators/leave.validator");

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

const getUserId = (user) => user?.id || user?._id || null;

const assertHospitalContext = (user) => {
    const hospitalId = user?.hospitalId;
    if (!hospitalId) {
        throw createServiceError("Hospital context is required", "BAD_REQUEST");
    }
    return hospitalId;
};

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
 * Calculates total calendar days inclusively between two dates using UTC calendar days.
 */
const calculateTotalDays = (startDate, endDate, options = {}) => {
    const tz = options.timezone || "Asia/Kolkata";
    const startStr = resolveDateStrInTimezone(startDate, tz);
    const endStr = resolveDateStrInTimezone(endDate, tz);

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
    if (diffDays <= 0) {
        throw createServiceError("End date cannot be before start date", "BAD_REQUEST");
    }

    if (diffDays === 1 && options.isHalfDay) {
        return 0.5;
    }

    if (diffDays > 1 && options.isHalfDay) {
        return diffDays - 0.5;
    }

    return diffDays;
};

/**
 * Helper to retrieve the Employee record linked to a User.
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
 * Unified ownership check across populated or unpopulated Leave documents.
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
 * Shared populate builder for Leave queries.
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
 * Shared paginated Leave list helper.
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
 * Shared lookup + status validation for pending leave transitions.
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
 * Shared self-protection guard for approval/rejection.
 */
const assertNotOwnLeaveAction = async ({ leave, user, hospitalId, action }) => {
    const userEmployee = await getEmployeeForUser(user, hospitalId);
    if (isLeaveOwner(leave, user, userEmployee)) {
        throw createServiceError(`You cannot ${action} your own leave request`, "FORBIDDEN");
    }
};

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

const stripEmployeeUserId = (leave) => {
    if (leave?.employeeId && typeof leave.employeeId === "object" && "userId" in leave.employeeId) {
        const { userId: _removed, ...restEmp } = leave.employeeId;
        return { ...leave, employeeId: restEmp };
    }
    return leave;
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

const hasLeaveOverlapConflict = ({
    existingLeaves = [],
    start,
    end,
    isHalfDay,
    halfDaySession,
    isSingleDay,
}) => {
    return existingLeaves.some((existing) => {
        if (!isHalfDay || !isSingleDay) {
            return true;
        }
        const existingIsSameSingleDayHalf =
            existing.isHalfDay === true &&
            existing.startDate?.getTime() === start.getTime() &&
            existing.endDate?.getTime() === end.getTime();
        if (!existingIsSameSingleDayHalf) {
            return true;
        }
        return (existing.halfDaySession || "FIRST_HALF") === halfDaySession;
    });
};

module.exports = {
    WORKFORCE_CALENDAR_PERMISSIONS,
    WORKFORCE_READ_PERMISSIONS,
    getUserId,
    assertHospitalContext,
    hasAnyLeavePermission,
    getHospitalTimezone,
    resolveDateStrInTimezone,
    calculateTotalDays,
    getEmployeeForUser,
    isLeaveOwner,
    applyLeavePopulates,
    fetchPaginatedLeaves,
    getPendingHospitalLeave,
    assertNotOwnLeaveAction,
    stripEmployeeUserId,
    toPublicCalendarLeave,
    hasLeaveOverlapConflict,
};
