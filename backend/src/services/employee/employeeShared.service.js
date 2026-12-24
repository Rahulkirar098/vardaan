const Employee = require("../../models/employee.model");
const Invitation = require("../../models/invitation.model");
const Hospital = require("../../models/hospital.model");
const { isEmployeeEmployedOnDate } = require("../../utils/employment.utils");

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Ensures an email address is not associated with an ACTIVE employee or ACTIVE pending invitation across ANY hospital.
 */
const validateNoActiveEmploymentOrInvitation = async (email, options = {}) => {
    const normalizedEmail = String(email).trim().toLowerCase();
    const { excludeEmployeeId, excludeInvitationId } = options;

    const employeeQuery = {
        email: normalizedEmail,
        employmentStatus: "ACTIVE",
    };
    if (excludeEmployeeId) {
        employeeQuery._id = { $ne: excludeEmployeeId };
    }

    const existingActiveEmployees = await Employee.find(employeeQuery).lean();
    const activeEmp = existingActiveEmployees.find((emp) =>
        isEmployeeEmployedOnDate(emp, new Date())
    );

    if (activeEmp) {
        const err = new Error("This email is currently associated with an active employee account.");
        err.code = "ACTIVE_EMPLOYMENT_EXISTS";
        throw err;
    }

    const invitationQuery = {
        email: normalizedEmail,
        status: "pending",
        expiresAt: { $gt: new Date() },
    };
    if (excludeInvitationId) {
        invitationQuery._id = { $ne: excludeInvitationId };
    }

    const existingInvitation = await Invitation.findOne(invitationQuery).lean();
    if (existingInvitation) {
        const err = new Error("An active invitation already exists for this email address.");
        err.code = "ACTIVE_INVITATION_EXISTS";
        throw err;
    }
};

/**
 * Generate a sequential employee ID for the hospital (EMP001, EMP002, ...).
 */
const generateEmployeeId = async (hospitalId) => {
    const employees = await Employee.find({ hospitalId })
        .select("employeeId")
        .lean();

    let maxNum = 0;
    for (const emp of employees) {
        if (!emp.employeeId) continue;
        const match = String(emp.employeeId).match(/^EMP(\d+)$/i);
        if (match) {
            const num = parseInt(match[1], 10);
            if (!isNaN(num) && num > maxNum) {
                maxNum = num;
            }
        }
    }

    let nextNum = maxNum + 1;
    let candidate = `EMP${String(nextNum).padStart(3, "0")}`;

    while (await Employee.findOne({ hospitalId, employeeId: candidate })) {
        nextNum++;
        candidate = `EMP${String(nextNum).padStart(3, "0")}`;
    }

    return candidate;
};

/**
 * Get the hospital for a user (HR or Admin).
 */
const getHospitalForUser = async (user) => {
    if (!user) return null;

    if (user.role === "employee") {
        let hospitalId = user.hospitalId;
        if (!hospitalId && user.employeeId) {
            const emp = await Employee.findById(user.employeeId).select("hospitalId").lean();
            if (emp) hospitalId = emp.hospitalId;
        }
        if (!hospitalId) {
            const emp = await Employee.findOne({ userId: user.id || user._id }).select("hospitalId").lean();
            if (emp) hospitalId = emp.hospitalId;
        }
        if (!hospitalId) return null;
        return Hospital.findById(hospitalId).lean();
    }

    if (user.role === "admin" || user.role === "super_admin") {
        let hospital = await Hospital.findOne({ createdBy: user.id || user._id }).lean();
        if (!hospital && user.hospitalId) {
            hospital = await Hospital.findById(user.hospitalId).lean();
        }
        return hospital;
    }

    return null;
};

const parseGenderInput = (gender) => {
    if (gender === null || gender === "" || gender === "null") {
        return null;
    }
    const gStr = String(gender).trim().toLowerCase();
    if (!["male", "female", "other"].includes(gStr)) {
        const err = new Error("Gender must be male, female, or other.");
        err.code = "VALIDATION_ERROR";
        throw err;
    }
    return gStr;
};

const parseLastWorkingDayInput = (lastWorkingDay, effectiveDoj) => {
    if (lastWorkingDay === null || lastWorkingDay === "" || lastWorkingDay === "null") {
        return null;
    }
    const lwd = new Date(lastWorkingDay);
    if (isNaN(lwd.getTime())) {
        const err = new Error("Invalid last working day date format.");
        err.code = "VALIDATION_ERROR";
        throw err;
    }
    if (effectiveDoj) {
        const dojDate = new Date(effectiveDoj);
        const dojMid = new Date(dojDate.getFullYear(), dojDate.getMonth(), dojDate.getDate()).getTime();
        const lwdMid = new Date(lwd.getFullYear(), lwd.getMonth(), lwd.getDate()).getTime();
        if (lwdMid < dojMid) {
            const err = new Error("Last Working Day cannot be earlier than Date of Joining.");
            err.code = "VALIDATION_ERROR";
            throw err;
        }
    }
    return lwd;
};

const isSelfEmployeeTarget = ({ authUser, updatedBy, employee }) => {
    const currentUserId = (authUser?.id || authUser?._id || updatedBy)?.toString();
    const currentUserEmployeeId = authUser?.employeeId?.toString();
    const targetEmployeeId = employee._id.toString();
    const targetUserId = employee.userId ? employee.userId.toString() : null;

    return Boolean(
        (currentUserEmployeeId && currentUserEmployeeId === targetEmployeeId) ||
        (targetUserId && currentUserId && targetUserId === currentUserId) ||
        (currentUserId && targetEmployeeId === currentUserId)
    );
};

module.exports = {
    EMAIL_REGEX,
    validateNoActiveEmploymentOrInvitation,
    generateEmployeeId,
    getHospitalForUser,
    parseGenderInput,
    parseLastWorkingDayInput,
    isSelfEmployeeTarget,
};
