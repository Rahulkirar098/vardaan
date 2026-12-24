const Employee = require("../modules/employee/employee.model");
const Hospital = require("../modules/hospital/hospital.model");

const extractUserId = (user) => {
    if (!user) return null;
    if (typeof user === "string") return user;
    return user.id || user._id || null;
};

/**
 * Resolves the hospital ObjectId for an admin, HR user, or employee context.
 */
const resolveAdminHospitalId = async (user) => {
    if (!user) return null;
    if (user.hospitalId) return user.hospitalId;

    const userId = extractUserId(user);
    if (!userId) return null;

    let hospital = await Hospital.findOne({ createdBy: userId }).select("_id").lean();
    if (!hospital) {
        hospital = await Hospital.findOne({ adminId: userId }).select("_id").lean();
    }
    return hospital ? hospital._id : null;
};

/**
 * Resolves the hospital ObjectId for any authenticated user (admin or employee).
 */
const resolveHospitalIdForUser = async (user) => {
    if (!user) return null;
    if (user.hospitalId) return user.hospitalId;

    if (user.role === "admin" || user.role === "super_admin") {
        return resolveAdminHospitalId(user);
    }

    const userId = extractUserId(user);
    if (user.employeeId) {
        const empById = await Employee.findById(user.employeeId).select("hospitalId").lean();
        if (empById?.hospitalId) return empById.hospitalId;
    }

    if (userId) {
        const empByUser = await Employee.findOne({ userId }).select("hospitalId").lean();
        if (empByUser?.hospitalId) return empByUser.hospitalId;
    }

    return null;
};

/**
 * Resolves the Employee Mongo ObjectId linked to an authenticated user within their hospital.
 */
const resolveEmployeeIdForUser = async (user) => {
    if (!user) return null;
    if (user.employeeId) return user.employeeId;

    const userId = extractUserId(user);
    if (!userId) return null;

    const filter = { userId };
    if (user.hospitalId) {
        filter.hospitalId = user.hospitalId;
    }

    const employee = await Employee.findOne(filter).select("_id").lean();
    return employee ? employee._id : null;
};

module.exports = {
    extractUserId,
    resolveAdminHospitalId,
    resolveEmployeeIdForUser,
    resolveHospitalIdForUser,
};
