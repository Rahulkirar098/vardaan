const User = require("../auth/user.model");
const Employee = require("../employee/employee.model");
const { PERMISSIONS } = require("../../config/permissions");
const { VALID_MODULE_KEYS } = require("../../config/modules.config");
const { createServiceError } = require("../../utils/appError.util");
const { isValidObjectId } = require("../../utils/validate");
const { resolveAdminHospitalId } = require("../../services/context.service");

const assertAdminRole = (user, message) => {
    if (!user || (user.role !== "admin" && user.role !== "super_admin")) {
        throw createServiceError(message, "FORBIDDEN");
    }
};

const listWorkforceAccess = async (currentUser) => {
    assertAdminRole(currentUser, "Only administrators can manage access");

    const hospitalId = await resolveAdminHospitalId(currentUser);
    if (!hospitalId && currentUser.role !== "super_admin") {
        throw createServiceError("Hospital not found", "NOT_FOUND");
    }

    const query = { role: "employee" };
    const employeeMap = new Map();

    if (hospitalId) {
        const employeesInHospital = await Employee.find({ hospitalId })
            .populate("positionId", "name")
            .lean();

        const linkedUserIds = [];
        employeesInHospital.forEach((emp) => {
            if (emp.userId) {
                linkedUserIds.push(emp.userId);
                employeeMap.set(emp.userId.toString(), emp);
            }
            if (emp._id) {
                employeeMap.set(emp._id.toString(), emp);
            }
        });

        query.$or = [
            { hospitalId },
            { _id: { $in: linkedUserIds } },
        ];
    }

    const users = await User.find(query)
        .select("name email phone role status permissions modules employeeId hospitalId createdAt")
        .populate({
            path: "employeeId",
            select: "employeeId positionId employmentStatus dateOfJoining",
            populate: { path: "positionId", select: "name" },
        })
        .sort({ createdAt: -1 })
        .lean();

    return users.map((u) => {
        const emp =
            u.employeeId && u.employeeId._id
                ? u.employeeId
                : employeeMap.get(u._id.toString()) || null;

        return {
            id: u._id,
            name: u.name,
            email: u.email,
            phone: u.phone,
            role: u.role,
            status: u.status,
            modules: u.modules || ["core"],
            permissions: u.permissions || [],
            employeeRecordId: emp?._id || null,
            employeeCode: emp?.employeeId || null,
            positionName: emp?.positionId?.name || null,
            employmentStatus: emp?.employmentStatus || (u.status === "active" ? "ACTIVE" : "INACTIVE"),
            dateOfJoining: emp?.dateOfJoining || null,
        };
    });
};

const getUserAccess = async (currentUser, userId) => {
    assertAdminRole(currentUser, "Only administrators can view access settings");

    if (!isValidObjectId(userId)) {
        throw createServiceError("Invalid user ID", "BAD_REQUEST");
    }

    const targetUser = await User.findById(userId)
        .select("name email role status permissions modules hospitalId employeeId")
        .populate({
            path: "employeeId",
            select: "employeeId positionId",
            populate: { path: "positionId", select: "name" },
        })
        .lean();

    if (!targetUser) {
        throw createServiceError("User not found", "NOT_FOUND");
    }

    if (currentUser.role === "admin") {
        const hospitalId = await resolveAdminHospitalId(currentUser);
        if (!hospitalId || !targetUser.hospitalId || targetUser.hospitalId.toString() !== hospitalId.toString()) {
            throw createServiceError("You can only view access for users in your hospital", "FORBIDDEN");
        }
    }

    return {
        id: targetUser._id,
        name: targetUser.name,
        email: targetUser.email,
        role: targetUser.role,
        positionName: targetUser.employeeId?.positionId?.name || null,
        modules: targetUser.modules || ["core"],
        permissions: targetUser.permissions || [],
    };
};

const updateUserAccess = async (currentUser, userId, { permissions, modules } = {}) => {
    if (!currentUser || currentUser.role !== "admin") {
        throw createServiceError("Only administrators can update user access", "FORBIDDEN");
    }

    if (!isValidObjectId(userId)) {
        throw createServiceError("Invalid user ID", "BAD_REQUEST");
    }

    if (currentUser.id && currentUser.id.toString() === userId.toString()) {
        throw createServiceError("Administrators cannot modify their own permissions", "FORBIDDEN");
    }

    const targetUser = await User.findById(userId);
    if (!targetUser) {
        throw createServiceError("User not found", "NOT_FOUND");
    }

    if (targetUser.role === "admin" || targetUser.role === "super_admin") {
        throw createServiceError("Cannot modify permissions for administrative accounts", "FORBIDDEN");
    }

    const hospitalId = await resolveAdminHospitalId(currentUser);
    if (!hospitalId || !targetUser.hospitalId || targetUser.hospitalId.toString() !== hospitalId.toString()) {
        throw createServiceError("You can only update access for users in your hospital", "FORBIDDEN");
    }

    if (permissions !== undefined) {
        if (!Array.isArray(permissions)) {
            throw createServiceError("Permissions must be an array", "BAD_REQUEST");
        }
        const validPermissionValues = Object.values(PERMISSIONS);
        const invalidPermissions = permissions.filter((p) => !validPermissionValues.includes(p));
        if (invalidPermissions.length > 0) {
            throw createServiceError(`Invalid permissions provided: ${invalidPermissions.join(", ")}`, "BAD_REQUEST");
        }
        targetUser.permissions = [...new Set(permissions)];
    }

    if (modules !== undefined) {
        if (!Array.isArray(modules)) {
            throw createServiceError("Modules must be an array", "BAD_REQUEST");
        }
        const invalidModules = modules.filter((m) => m !== "core" && !VALID_MODULE_KEYS.includes(m));
        if (invalidModules.length > 0) {
            throw createServiceError(`Invalid modules provided: ${invalidModules.join(", ")}`, "BAD_REQUEST");
        }
        targetUser.modules = [...new Set(["core", ...modules])];
    }

    await targetUser.save();

    return {
        id: targetUser._id,
        permissions: targetUser.permissions,
        modules: targetUser.modules,
    };
};

module.exports = {
    listWorkforceAccess,
    getUserAccess,
    updateUserAccess,
};
