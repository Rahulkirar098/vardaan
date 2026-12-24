const mongoose = require("mongoose");
const Leave = require("../../models/leave.model");
const Employee = require("../../models/employee.model");
const { LEAVE_STATUSES } = require("../../constants/leave.constants");
const { PERMISSIONS } = require("../../config/permissions");
const { isEmployeeEmployedOnDate } = require("../../utils/employment.utils");
const { getHospitalTodayDateStr } = require("../../utils/timezone.utils");
const { createServiceError } = require("../../utils/appError.util");
const { isValidObjectId } = require("../../validators/leave.validator");
const {
    getUserId,
    assertHospitalContext,
    hasAnyLeavePermission,
    getHospitalTimezone,
    resolveDateStrInTimezone,
    calculateTotalDays,
    getEmployeeForUser,
    isLeaveOwner,
    applyLeavePopulates,
    getPendingHospitalLeave,
    assertNotOwnLeaveAction,
    hasLeaveOverlapConflict,
} = require("./leaveHelpers.service");
const { getLeaveById } = require("./leaveQueries.service");

/**
 * Apply for a new leave request.
 */
const applyLeave = async ({ user, leaveData }) => {
    const hospitalId = assertHospitalContext(user);

    const currentUserId = getUserId(user);
    const canManageOnBehalf =
        user.role === "admin" || hasAnyLeavePermission(user, [PERMISSIONS.LEAVE_MANAGE]);
    let employeeRecord = null;

    if (!canManageOnBehalf) {
        employeeRecord = await getEmployeeForUser(user, hospitalId);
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
        if (!isValidObjectId(leaveData.employeeId)) {
            throw createServiceError("Invalid employeeId format", "BAD_REQUEST");
        }
        employeeRecord = await Employee.findOne({
            _id: leaveData.employeeId,
            hospitalId,
        }).lean();
        if (!employeeRecord) {
            throw createServiceError("Employee not found in this hospital", "NOT_FOUND");
        }
        if (employeeRecord.employmentStatus === "INACTIVE") {
            throw createServiceError("Inactive employees cannot submit leave requests", "FORBIDDEN");
        }
    } else {
        employeeRecord = await getEmployeeForUser(user, hospitalId);
        if (!employeeRecord) {
            throw createServiceError("Employee ID is required", "BAD_REQUEST");
        }
        if (employeeRecord.employmentStatus === "INACTIVE") {
            throw createServiceError("Inactive employees cannot submit leave requests", "FORBIDDEN");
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
    const isHalfDay = leaveData.isHalfDay === true;
    const isSingleDay = startDateStr === endDateStr;
    const halfDaySession = isHalfDay ? (leaveData.halfDaySession || "FIRST_HALF") : null;

    const totalDays = calculateTotalDays(startDateStr, endDateStr, { isHalfDay, timezone: tz });

    const session = await mongoose.startSession();
    let createdLeaveId = null;

    try {
        await session.withTransaction(async () => {
            const existingLeaves = await Leave.find({
                hospitalId,
                employeeId: employeeRecord._id,
                status: { $in: [LEAVE_STATUSES.PENDING, LEAVE_STATUSES.APPROVED] },
                startDate: { $lte: end },
                endDate: { $gte: start },
            })
                .select("startDate endDate isHalfDay halfDaySession")
                .session(session)
                .lean();

            if (
                hasLeaveOverlapConflict({
                    existingLeaves,
                    start,
                    end,
                    isHalfDay,
                    halfDaySession,
                    isSingleDay,
                })
            ) {
                throw createServiceError(
                    "You already have an active leave request covering the selected dates",
                    "CONFLICT"
                );
            }

            const [created] = await Leave.create(
                [
                    {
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
                    },
                ],
                { session }
            );
            createdLeaveId = created._id;
        });
    } finally {
        await session.endSession();
    }

    return await applyLeavePopulates(Leave.findById(createdLeaveId), {
        includeDecisionUsers: false,
    }).lean();
};

/**
 * Approve a pending leave request.
 */
const approveLeave = async ({ user, leaveId }) => {
    const hospitalId = assertHospitalContext(user);
    const leave = await getPendingHospitalLeave({ hospitalId, leaveId, action: "approve" });
    await assertNotOwnLeaveAction({ leave, user, hospitalId, action: "approve" });

    const employee = leave.employeeId;
    if (!employee || employee.employmentStatus === "INACTIVE") {
        throw createServiceError("Cannot approve leave for an inactive employee", "EMPLOYMENT_ENDED");
    }

    const tz = await getHospitalTimezone(hospitalId);
    const startDateStr = leave.startDate ? leave.startDate.toISOString().slice(0, 10) : null;
    const endDateStr = leave.endDate ? leave.endDate.toISOString().slice(0, 10) : null;
    if (
        !startDateStr ||
        !endDateStr ||
        !isEmployeeEmployedOnDate(employee, startDateStr, tz) ||
        !isEmployeeEmployedOnDate(employee, endDateStr, tz)
    ) {
        throw createServiceError(
            "Cannot approve leave for dates outside employment period / after last working day.",
            "EMPLOYMENT_ENDED"
        );
    }

    const updated = await Leave.findOneAndUpdate(
        { _id: leaveId, hospitalId, status: LEAVE_STATUSES.PENDING },
        {
            $set: {
                status: LEAVE_STATUSES.APPROVED,
                approvedBy: getUserId(user),
                approvedAt: new Date(),
            },
        },
        { returnDocument: "after" }
    );

    if (!updated) {
        throw createServiceError("Leave request is no longer pending", "BAD_REQUEST");
    }

    return await getLeaveById({ user, leaveId });
};

/**
 * Reject a pending leave request.
 */
const rejectLeave = async ({ user, leaveId, rejectionReason }) => {
    const hospitalId = assertHospitalContext(user);
    const leave = await getPendingHospitalLeave({ hospitalId, leaveId, action: "reject" });
    await assertNotOwnLeaveAction({ leave, user, hospitalId, action: "reject" });

    if (!rejectionReason || !String(rejectionReason).trim()) {
        throw createServiceError("Rejection reason is required", "BAD_REQUEST");
    }

    const updated = await Leave.findOneAndUpdate(
        { _id: leaveId, hospitalId, status: LEAVE_STATUSES.PENDING },
        {
            $set: {
                status: LEAVE_STATUSES.REJECTED,
                rejectedBy: getUserId(user),
                rejectedAt: new Date(),
                rejectionReason: String(rejectionReason).trim(),
            },
        },
        { returnDocument: "after" }
    );

    if (!updated) {
        throw createServiceError("Leave request is no longer pending", "BAD_REQUEST");
    }

    return await getLeaveById({ user, leaveId });
};

/**
 * Cancel a pending or future approved leave request (by owner or admin/manager).
 */
const cancelLeave = async ({ user, leaveId }) => {
    const hospitalId = assertHospitalContext(user);
    const leave = await Leave.findOne({ _id: leaveId, hospitalId }).populate("employeeId");
    if (!leave) {
        throw createServiceError("Leave request not found", "NOT_FOUND");
    }

    const canManageAll = user.role === "admin" || hasAnyLeavePermission(user, [PERMISSIONS.LEAVE_MANAGE]);
    const userEmployee = canManageAll
        ? null
        : await getEmployeeForUser(user, hospitalId);

    if (user.role === "employee" && !canManageAll && !isLeaveOwner(leave, user, userEmployee)) {
        throw createServiceError("You can only cancel your own leave requests", "FORBIDDEN");
    }

    if (leave.status !== LEAVE_STATUSES.PENDING && leave.status !== LEAVE_STATUSES.APPROVED) {
        throw createServiceError(`Cannot cancel leave request with status: ${leave.status}`, "BAD_REQUEST");
    }

    if (leave.status === LEAVE_STATUSES.APPROVED) {
        const tz = await getHospitalTimezone(hospitalId);
        const hospitalTodayStr = getHospitalTodayDateStr(new Date(), tz);
        const startDateStr = leave.startDate ? leave.startDate.toISOString().slice(0, 10) : null;
        if (!startDateStr || startDateStr < hospitalTodayStr) {
            throw createServiceError(
                "Cannot cancel an approved leave that has already started",
                "BAD_REQUEST"
            );
        }
    }

    const updated = await Leave.findOneAndUpdate(
        { _id: leaveId, hospitalId, status: leave.status },
        {
            $set: {
                status: LEAVE_STATUSES.CANCELLED,
                cancelledBy: getUserId(user),
                cancelledAt: new Date(),
            },
        },
        { returnDocument: "after" }
    );

    if (!updated) {
        throw createServiceError("Leave request status changed concurrently", "BAD_REQUEST");
    }

    return await getLeaveById({ user, leaveId });
};

module.exports = {
    applyLeave,
    approveLeave,
    rejectLeave,
    cancelLeave,
};
