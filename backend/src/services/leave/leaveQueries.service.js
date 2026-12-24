const Leave = require("../../models/leave.model");
const Employee = require("../../models/employee.model");
const { LEAVE_STATUSES, VALID_LEAVE_STATUSES, VALID_LEAVE_TYPES } = require("../../constants/leave.constants");
const { PERMISSIONS } = require("../../config/permissions");
const { parsePagination, buildPaginationMeta } = require("../../utils/pagination.util");
const { getHospitalTodayDateStr } = require("../../utils/timezone.utils");
const { createServiceError } = require("../../utils/appError.util");
const { isValidObjectId } = require("../../validators/leave.validator");
const {
    WORKFORCE_CALENDAR_PERMISSIONS,
    WORKFORCE_READ_PERMISSIONS,
    assertHospitalContext,
    hasAnyLeavePermission,
    getHospitalTimezone,
    resolveDateStrInTimezone,
    getEmployeeForUser,
    isLeaveOwner,
    applyLeavePopulates,
    fetchPaginatedLeaves,
    stripEmployeeUserId,
    toPublicCalendarLeave,
} = require("./leaveHelpers.service");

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
 * Get leave requests for the authenticated employee.
 */
const getMyLeaves = async ({ user, query = {} }) => {
    const hospitalId = assertHospitalContext(user);
    const employeeRecord = await getEmployeeForUser(user, hospitalId);

    if (!employeeRecord) {
        const { page, limit } = parsePagination(query, { defaultLimit: 20 });
        return {
            leaves: [],
            pagination: buildPaginationMeta(0, page, limit),
        };
    }

    const filter = {
        hospitalId,
        employeeId: employeeRecord._id,
    };

    if (query.status !== undefined && query.status !== "") {
        if (!VALID_LEAVE_STATUSES.includes(query.status)) {
            throw createServiceError("Invalid status filter parameter", "BAD_REQUEST");
        }
        filter.status = query.status;
    }

    if (query.leaveType !== undefined && query.leaveType !== "") {
        if (!VALID_LEAVE_TYPES.includes(query.leaveType)) {
            throw createServiceError("Invalid leaveType filter parameter", "BAD_REQUEST");
        }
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
 * Get leave calendar data for Who's On Leave view.
 */
const getLeaveCalendar = async ({ user, query = {} }) => {
    const hospitalId = assertHospitalContext(user);

    const tz = await getHospitalTimezone(hospitalId);
    const rangeFilter = resolveCalendarRangeFilter(query, tz);
    const canViewWorkforce = hasAnyLeavePermission(user, WORKFORCE_CALENDAR_PERMISSIONS);
    const canViewFullDetails =
        user.role === "admin" ||
        user.role === "super_admin" ||
        hasAnyLeavePermission(user, [
            PERMISSIONS.LEAVE_APPROVE,
            PERMISSIONS.LEAVE_REJECT,
            PERMISSIONS.LEAVE_MANAGE,
        ]) ||
        (Array.isArray(user.permissions) && user.permissions.includes(PERMISSIONS.LEAVE_VIEW));
    const employeeRecord = canViewFullDetails
        ? null
        : await getEmployeeForUser(user, hospitalId);

    const filter = {
        hospitalId,
        status: canViewWorkforce
            ? { $in: [LEAVE_STATUSES.APPROVED, LEAVE_STATUSES.PENDING] }
            : LEAVE_STATUSES.APPROVED,
        ...rangeFilter,
    };

    const transform = (leave) => {
        if (canViewFullDetails || isLeaveOwner(leave, user, employeeRecord)) {
            return stripEmployeeUserId(leave);
        }
        return toPublicCalendarLeave(leave);
    };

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
 * Get hospital-wide leave requests (for Admins / Authorized HR).
 */
const getHospitalLeaves = async ({ user, query = {} }) => {
    const hospitalId = assertHospitalContext(user);
    const filter = { hospitalId };

    if (query.status !== undefined && query.status !== "") {
        if (!VALID_LEAVE_STATUSES.includes(query.status)) {
            throw createServiceError("Invalid status filter parameter", "BAD_REQUEST");
        }
        filter.status = query.status;
    }

    if (query.leaveType !== undefined && query.leaveType !== "") {
        if (!VALID_LEAVE_TYPES.includes(query.leaveType)) {
            throw createServiceError("Invalid leaveType filter parameter", "BAD_REQUEST");
        }
        filter.leaveType = query.leaveType;
    }

    if (query.employeeId !== undefined && query.employeeId !== "") {
        if (!isValidObjectId(query.employeeId)) {
            throw createServiceError("Invalid employeeId filter parameter", "BAD_REQUEST");
        }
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
 * Get leave statistics for the hospital dashboard & metrics cards (using hospital timezone).
 */
const getLeaveStats = async ({ user, query = {} }) => {
    const hospitalId = assertHospitalContext(user);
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

    const [pending, approved, rejected, cancelled, currentlyOnLeave, total] = await Promise.all([
        Leave.countDocuments({ hospitalId, status: LEAVE_STATUSES.PENDING, ...periodFilter }),
        Leave.countDocuments({ hospitalId, status: LEAVE_STATUSES.APPROVED, ...periodFilter }),
        Leave.countDocuments({ hospitalId, status: LEAVE_STATUSES.REJECTED, ...periodFilter }),
        Leave.countDocuments({ hospitalId, status: LEAVE_STATUSES.CANCELLED, ...periodFilter }),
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
        cancelled,
        currentlyOnLeave,
        total,
    };
};

/**
 * Get a single leave request by ID.
 */
const getLeaveById = async ({ user, leaveId }) => {
    const hospitalId = assertHospitalContext(user);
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
        : await getEmployeeForUser(user, hospitalId);

    if (!canViewWorkforce && !isLeaveOwner(leave, user, userEmployee)) {
        throw createServiceError("You do not have permission to view this leave request", "FORBIDDEN");
    }

    return stripEmployeeUserId(leave);
};

module.exports = {
    resolveCalendarRangeFilter,
    getMyLeaves,
    getLeaveCalendar,
    getHospitalLeaves,
    getLeaveStats,
    getLeaveById,
};
