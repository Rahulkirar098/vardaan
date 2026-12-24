const Employee = require("../../models/employee.model");
const Position = require("../../models/position.model");
const User = require("../../models/user.model");
const { hasPermission } = require("../../config/rolePermissions");
const { PERMISSIONS } = require("../../config/permissions");
const { getEmployeeById } = require("./employeeDirectory.service");
const {
    EMAIL_REGEX,
    validateNoActiveEmploymentOrInvitation,
    generateEmployeeId,
    parseGenderInput,
    parseLastWorkingDayInput,
    isSelfEmployeeTarget,
} = require("./employeeShared.service");

const createEmployee = async ({
    hospitalId,
    createdBy,
    firstName,
    lastName,
    email,
    phone,
    gender,
    dateOfJoining,
    lastWorkingDay,
    positionId,
    employeeId: providedEmployeeId,
}) => {
    const normalizedEmail = String(email).trim().toLowerCase();

    await validateNoActiveEmploymentOrInvitation(normalizedEmail);

    const resolvedEmployeeId = providedEmployeeId
        ? String(providedEmployeeId).trim().toUpperCase()
        : await generateEmployeeId(hospitalId);

    const existingId = await Employee.findOne({
        hospitalId,
        employeeId: resolvedEmployeeId,
    });

    if (existingId) {
        const err = new Error(`Employee ID ${resolvedEmployeeId} is already taken in this hospital.`);
        err.code = "DUPLICATE_EMPLOYEE_ID";
        throw err;
    }

    if (positionId) {
        const pos = await Position.findOne({ _id: positionId, hospitalId, status: "active" });
        if (!pos) {
            const err = new Error("Selected position is invalid, inactive, or belongs to another hospital.");
            err.code = "INVALID_POSITION";
            throw err;
        }
    }

    const parsedGender = gender ? parseGenderInput(gender) : null;
    const parsedLwd = lastWorkingDay ? parseLastWorkingDayInput(lastWorkingDay, dateOfJoining) : null;

    const employee = await Employee.create({
        employeeId: resolvedEmployeeId,
        firstName: String(firstName).trim(),
        lastName: String(lastName).trim(),
        email: normalizedEmail,
        phone: phone ? String(phone).trim() : null,
        gender: parsedGender,
        dateOfJoining: dateOfJoining ? new Date(dateOfJoining) : null,
        lastWorkingDay: parsedLwd,
        positionId,
        employmentStatus: "ACTIVE",
        hospitalId,
        createdBy,
        userId: null,
    });

    return getEmployeeById({ employeeMongoId: employee._id, hospitalId });
};

const updateEmployee = async ({
    employeeMongoId,
    hospitalId,
    updatedBy,
    currentUser,
    user,
    updates,
}) => {
    const employee = await Employee.findOne({
        _id: employeeMongoId,
        hospitalId,
    });

    if (!employee) return null;

    const authUser = currentUser || user;
    if (isSelfEmployeeTarget({ authUser, updatedBy, employee })) {
        const err = new Error("You cannot edit your own employee record.");
        err.code = "SELF_EDIT_FORBIDDEN";
        throw err;
    }

    const allowedFields = [
        "firstName",
        "lastName",
        "email",
        "phone",
        "gender",
        "dateOfJoining",
        "lastWorkingDay",
        "positionId",
    ];

    for (const field of allowedFields) {
        if (updates[field] === undefined) continue;

        if (field === "email") {
            const newEmail = String(updates.email).trim().toLowerCase();
            if (!EMAIL_REGEX.test(newEmail)) {
                const err = new Error("Please enter a valid email address.");
                err.code = "VALIDATION_ERROR";
                throw err;
            }
            if (newEmail !== employee.email) {
                await validateNoActiveEmploymentOrInvitation(newEmail, { excludeEmployeeId: employee._id });
                if (employee.userId) {
                    const emailRegex = new RegExp(`^\\s*${newEmail.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*$`, "i");
                    const existingUser = await User.findOne({
                        email: emailRegex,
                        _id: { $ne: employee.userId },
                    });
                    if (existingUser) {
                        const err = new Error("A user account with this email address already exists.");
                        err.code = "DUPLICATE_USER";
                        throw err;
                    }
                }
                employee.email = newEmail;
            }
        } else if (field === "gender") {
            employee.gender = parseGenderInput(updates.gender);
        } else if (field === "dateOfJoining") {
            employee.dateOfJoining = updates.dateOfJoining
                ? new Date(updates.dateOfJoining)
                : null;
        } else if (field === "lastWorkingDay") {
            const effectiveDoj = updates.dateOfJoining !== undefined
                ? (updates.dateOfJoining ? new Date(updates.dateOfJoining) : null)
                : employee.dateOfJoining;
            employee.lastWorkingDay = parseLastWorkingDayInput(updates.lastWorkingDay, effectiveDoj);
        } else if (field === "positionId") {
            if (!hasPermission(user, PERMISSIONS.EMPLOYEE_POSITION_UPDATE)) {
                const err = new Error("You do not have permission to change employee positions.");
                err.code = "UNAUTHORIZED_POSITION_UPDATE";
                throw err;
            }

            if (String(employee.positionId || "") !== String(updates.positionId)) {
                const pos = await Position.findOne({ _id: updates.positionId, hospitalId, status: "active" });
                if (!pos) {
                    const err = new Error("Selected position is invalid, inactive, or belongs to another hospital.");
                    err.code = "INVALID_POSITION";
                    throw err;
                }
                employee.positionId = updates.positionId;
            }
        } else {
            employee[field] = updates[field];
        }
    }

    employee.updatedBy = updatedBy;
    await employee.save();

    if (employee.userId && employee.email) {
        await User.updateOne(
            { _id: employee.userId },
            { email: employee.email, name: `${employee.firstName} ${employee.lastName}`.trim(), gender: employee.gender }
        );
    }

    return getEmployeeById({ employeeMongoId: employee._id, hospitalId });
};

const updateEmployeeStatus = async ({
    employeeMongoId,
    hospitalId,
    updatedBy,
    currentUser,
    status,
}) => {
    const employee = await Employee.findOne({
        _id: employeeMongoId,
        hospitalId,
    });

    if (!employee) return null;

    if (isSelfEmployeeTarget({ authUser: currentUser, updatedBy, employee })) {
        const err = new Error("You cannot change your own employment status.");
        err.code = "SELF_STATUS_CHANGE_FORBIDDEN";
        throw err;
    }

    employee.employmentStatus = status;
    employee.updatedBy = updatedBy;
    await employee.save();

    if (employee.userId) {
        await User.updateOne(
            { _id: employee.userId },
            { status: status === "INACTIVE" ? "inactive" : "active" }
        );
    }

    return employee;
};

module.exports = {
    createEmployee,
    updateEmployee,
    updateEmployeeStatus,
};
