const Employee = require("../employee.model");
const Invitation = require("../../auth/invitation.model");
const Position = require("../../position/position.model");
const User = require("../../auth/user.model");
const emailService = require("../../../services/email.service");
const { hashPassword } = require("../../../utils/password");
const { getFrontendUrl } = require("../../../utils/url.utils");
const { isEmployeeEmployedOnDate } = require("../../../utils/employment.utils");
const { hashTokenValue, generateInvitationToken, getStandardExpiry } = require("../../auth/invitation.service");
const {
    validateNoActiveEmploymentOrInvitation,
    generateEmployeeId,
    parseGenderInput,
} = require("./employeeShared.service");

const inviteEmployee = async ({
    hospital,
    invitedBy,
    firstName,
    lastName,
    email,
    phone,
    gender,
    dateOfJoining,
    positionId,
    role = "employee",
    employeeId: providedEmployeeId,
}) => {
    const normalizedEmail = String(email).trim().toLowerCase();

    if (!positionId) {
        const err = new Error("Position is required.");
        err.code = "VALIDATION_ERROR";
        throw err;
    }

    if (role && role !== "employee") {
        const err = new Error("Valid role is required (employee).");
        err.code = "VALIDATION_ERROR";
        throw err;
    }

    const parsedGender = gender ? parseGenderInput(gender) : null;

    await validateNoActiveEmploymentOrInvitation(normalizedEmail);

    const rawToken = generateInvitationToken();
    const tokenHash = hashTokenValue(rawToken);
    const expiresAt = getStandardExpiry();

    const resolvedEmployeeId = providedEmployeeId
        ? String(providedEmployeeId).trim().toUpperCase()
        : await generateEmployeeId(hospital._id);

    const pos = await Position.findOne({ _id: positionId, hospitalId: hospital._id, status: "active" });
    if (!pos) {
        const err = new Error("Selected position is invalid, inactive, or belongs to another hospital.");
        err.code = "INVALID_POSITION";
        throw err;
    }

    const invitation = await Invitation.create({
        hospitalId: hospital._id,
        employeeId: resolvedEmployeeId,
        firstName: String(firstName).trim(),
        lastName: String(lastName).trim(),
        email: normalizedEmail,
        phone: phone ? String(phone).trim() : null,
        gender: parsedGender,
        dateOfJoining: dateOfJoining ? new Date(dateOfJoining) : null,
        positionId,
        role: "employee",
        tokenHash,
        expiresAt,
        status: "pending",
        invitedBy,
        createdBy: invitedBy,
    });

    const frontendUrl = getFrontendUrl();
    const invitationUrl = `${frontendUrl}/invite/${rawToken}`;
    const fullName = `${invitation.firstName} ${invitation.lastName}`;

    await emailService.sendInvitationEmail({
        to: normalizedEmail,
        recipientName: fullName,
        hospitalName: hospital.name,
        invitationUrl,
        expiresAt,
    });

    return { invitation, rawToken };
};

const getInvitationByToken = async (rawToken) => {
    const tokenHash = hashTokenValue(rawToken);

    const invitation = await Invitation.findOne({
        tokenHash,
        status: "pending",
    })
        .populate("hospitalId", "name code")
        .lean();

    if (!invitation) return null;

    if (new Date(invitation.expiresAt) < new Date()) {
        await Invitation.findByIdAndUpdate(invitation._id, {
            status: "expired",
        });
        return null;
    }

    return invitation;
};

const acceptInvitation = async (rawToken, password) => {
    const tokenHash = hashTokenValue(rawToken);

    const invitation = await Invitation.findOne({
        tokenHash,
        status: "pending",
    })
        .populate("hospitalId", "name")
        .populate("positionId", "name defaultModules");

    if (!invitation) {
        const err = new Error("Invitation is invalid or has already been used.");
        err.code = "INVALID_INVITATION";
        throw err;
    }

    if (new Date(invitation.expiresAt) < new Date()) {
        invitation.status = "expired";
        await invitation.save();
        const err = new Error("This invitation has expired.");
        err.code = "EXPIRED_INVITATION";
        throw err;
    }

    if (!password || String(password).length < 6) {
        const err = new Error("Password is required and must be at least 6 characters.");
        err.code = "VALIDATION_ERROR";
        throw err;
    }

    const email = String(invitation.email).trim().toLowerCase();
    const emailRegex = new RegExp(`^\\s*${email.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*$`, "i");

    const otherActiveEmps = await Employee.find({
        email,
        employmentStatus: "ACTIVE",
        hospitalId: { $ne: invitation.hospitalId._id },
    }).lean();
    const activeInOther = otherActiveEmps.find((emp) =>
        isEmployeeEmployedOnDate(emp, new Date())
    );
    if (activeInOther) {
        const err = new Error("This email is currently associated with an active employee account.");
        err.code = "ACTIVE_EMPLOYMENT_EXISTS";
        throw err;
    }

    const hashedPassword = await hashPassword(password);
    const positionDefaultModules = invitation.positionId?.defaultModules || [];
    const moduleSet = new Set(["core", ...positionDefaultModules.filter((m) => m !== "core")]);
    const userModules = Array.from(moduleSet);

    const applyInvitationToUser = async (targetUser) => {
        targetUser.name = `${invitation.firstName} ${invitation.lastName}`.trim();
        targetUser.email = email;
        if (invitation.phone) targetUser.phone = invitation.phone;
        targetUser.password = hashedPassword;
        targetUser.role = invitation.role || targetUser.role || "employee";
        targetUser.hospitalId = invitation.hospitalId._id;
        targetUser.status = "active";
        targetUser.modules = userModules;
        await targetUser.save();
        return targetUser;
    };

    let user = await User.findOne({ email: emailRegex });

    if (user) {
        user = await applyInvitationToUser(user);
    } else {
        try {
            user = await User.create({
                name: `${invitation.firstName} ${invitation.lastName}`.trim(),
                email,
                phone: invitation.phone,
                password: hashedPassword,
                role: invitation.role || "employee",
                hospitalId: invitation.hospitalId._id,
                status: "active",
                createdBy: invitation.invitedBy,
                modules: userModules,
                permissions: [],
            });
        } catch (createErr) {
            const isDup =
                createErr.code === 11000 ||
                createErr.name === "MongoServerError" ||
                createErr.errorResponse?.code === 11000 ||
                String(createErr.message || "").includes("E11000");

            if (!isDup) throw createErr;
            user = await User.findOne({ email: emailRegex });
            if (!user) {
                const err = new Error("A user account with this email address already exists.");
                err.code = "DUPLICATE_USER";
                throw err;
            }
            user = await applyInvitationToUser(user);
        }
    }

    let employee = await Employee.findOne({
        hospitalId: invitation.hospitalId._id,
        email: emailRegex,
    });

    if (!employee && user.employeeId) {
        employee = await Employee.findById(user.employeeId);
    }

    if (employee) {
        employee.firstName = invitation.firstName;
        employee.lastName = invitation.lastName;
        employee.email = email;
        if (invitation.phone) employee.phone = invitation.phone;
        if (invitation.gender) employee.gender = invitation.gender;
        if (invitation.positionId) {
            employee.positionId = invitation.positionId._id || invitation.positionId;
        }
        employee.employmentStatus = "ACTIVE";
        employee.userId = user._id;
        await employee.save();
    } else {
        let resolvedEmployeeId = invitation.employeeId;
        if (resolvedEmployeeId) {
            const taken = await Employee.findOne({
                hospitalId: invitation.hospitalId._id,
                employeeId: resolvedEmployeeId,
            });
            if (taken) {
                resolvedEmployeeId = await generateEmployeeId(invitation.hospitalId._id);
            }
        } else {
            resolvedEmployeeId = await generateEmployeeId(invitation.hospitalId._id);
        }

        employee = await Employee.create({
            employeeId: resolvedEmployeeId,
            firstName: invitation.firstName,
            lastName: invitation.lastName,
            email,
            phone: invitation.phone,
            gender: invitation.gender,
            dateOfJoining: invitation.dateOfJoining,
            positionId: invitation.positionId?._id || invitation.positionId,
            employmentStatus: "ACTIVE",
            hospitalId: invitation.hospitalId._id,
            createdBy: invitation.invitedBy,
            userId: user._id,
        });
    }

    user.employeeId = employee._id;
    if (invitation.gender) user.gender = invitation.gender;
    await user.save();

    invitation.status = "accepted";
    invitation.acceptedAt = new Date();
    await invitation.save();

    return employee;
};

const listInvitations = async (hospitalId) => {
    const now = new Date();
    await Invitation.updateMany(
        {
            hospitalId,
            status: "pending",
            expiresAt: { $lt: now },
        },
        { status: "expired" }
    );

    return Invitation.find({ hospitalId })
        .select("-tokenHash")
        .populate("invitedBy", "name email role")
        .populate("createdBy", "name email role")
        .populate("positionId", "name")
        .sort({ createdAt: -1 })
        .lean();
};

const cancelInvitation = async ({ invitationId, hospitalId }) => {
    const invitation = await Invitation.findOne({
        _id: invitationId,
        hospitalId,
    });

    if (!invitation) return null;

    if (invitation.status !== "pending") {
        const err = new Error("Only pending invitations can be cancelled.");
        err.code = "NOT_CANCELLABLE";
        throw err;
    }

    invitation.status = "cancelled";
    await invitation.save();
    return invitation;
};

const resendInvitation = async ({ invitationId, hospitalId }) => {
    const invitation = await Invitation.findOne({
        _id: invitationId,
        hospitalId,
    }).populate("hospitalId", "name");

    if (!invitation) {
        const err = new Error("Invitation not found");
        err.code = "NOT_FOUND";
        throw err;
    }

    if (invitation.status === "accepted") {
        const err = new Error("Accepted invitations cannot be resent.");
        err.code = "INVITATION_ALREADY_ACCEPTED";
        throw err;
    }

    if (invitation.status === "cancelled") {
        const err = new Error("Cancelled invitations cannot be resent.");
        err.code = "INVITATION_CANCELLED";
        throw err;
    }

    if (invitation.status !== "pending" && invitation.status !== "expired") {
        const err = new Error("Only pending or expired invitations can be resent.");
        err.code = "INVALID_INVITATION_STATUS";
        throw err;
    }

    await validateNoActiveEmploymentOrInvitation(invitation.email, {
        excludeInvitationId: invitation._id,
    });

    const previousTokenHash = invitation.tokenHash;
    const previousExpiresAt = invitation.expiresAt;
    const previousStatus = invitation.status;

    const rawToken = generateInvitationToken();
    const newTokenHash = hashTokenValue(rawToken);
    const newExpiresAt = getStandardExpiry();

    const updatedInvitation = await Invitation.findOneAndUpdate(
        {
            _id: invitationId,
            hospitalId,
            tokenHash: previousTokenHash,
        },
        {
            $set: {
                tokenHash: newTokenHash,
                expiresAt: newExpiresAt,
                status: "pending",
            },
        },
        { returnDocument: "after" }
    ).populate("hospitalId", "name");

    if (!updatedInvitation) {
        const err = new Error("Invitation was updated by another request. Please refresh and try again.");
        err.code = "CONCURRENT_MODIFICATION";
        throw err;
    }

    const frontendUrl = getFrontendUrl();
    const invitationUrl = `${frontendUrl}/invite/${rawToken}`;
    const fullName = `${updatedInvitation.firstName} ${updatedInvitation.lastName || ""}`.trim();
    const hospitalName = updatedInvitation.hospitalId?.name || "Hospital";

    try {
        await emailService.sendInvitationEmail({
            to: updatedInvitation.email,
            recipientName: fullName,
            hospitalName,
            invitationUrl,
            expiresAt: newExpiresAt,
        });
    } catch (emailError) {
        await Invitation.updateOne(
            {
                _id: invitationId,
                hospitalId,
                tokenHash: newTokenHash,
            },
            {
                $set: {
                    tokenHash: previousTokenHash,
                    expiresAt: previousExpiresAt,
                    status: previousStatus,
                },
            }
        ).catch((rollbackErr) => {
            console.error("Failed to rollback invitation after email delivery error:", rollbackErr);
        });

        throw emailError;
    }

    return updatedInvitation;
};

module.exports = {
    inviteEmployee,
    getInvitationByToken,
    acceptInvitation,
    listInvitations,
    cancelInvitation,
    resendInvitation,
};
