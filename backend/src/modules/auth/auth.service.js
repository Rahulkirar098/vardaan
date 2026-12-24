const crypto = require("crypto");
const AccountDeletionRequest = require("./accountDeletionRequest.model");
const Employee = require("../employee/employee.model");
const Hospital = require("../hospital/hospital.model");
require("../position/position.model");
const User = require("./user.model");
const { hashPassword, comparePassword } = require("../../utils/password");
const { generateToken, revokeToken } = require("../../utils/jwt");
const { sendEmail } = require("../../utils/mail");
const { sendPasswordResetEmail } = require("../../services/email.service");
const { getFrontendUrl } = require("../../utils/url.utils");
const { createServiceError } = require("../../utils/appError.util");
const { isEmployeeEmployedOnDate } = require("../../utils/employment.utils");

const buildAuthUserPayload = (user, extra = {}) => ({
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    gender: user.gender ?? null,
    aadharNumber: user.aadharNumber ?? null,
    registrationNumber: user.registrationNumber ?? null,
    address: user.address ?? null,
    role: user.role,
    status: user.status,
    hospitalId: extra.hospitalId !== undefined ? extra.hospitalId : user.hospitalId,
    permissions: user.permissions || [],
    ...extra,
});

const resolveUserOrganizationContext = async (user, { checkEmploymentEnded = false } = {}) => {
    let userUpdated = false;
    let hospitalId = user.hospitalId;
    let employeeId = user.employeeId;
    let employeeRecord = null;

    if (user.role === "employee") {
        employeeRecord = employeeId
            ? await Employee.findById(employeeId).populate("positionId", "name rosterEligible").lean()
            : null;
        if (!employeeRecord) {
            employeeRecord = await Employee.findOne({ userId: user._id })
                .populate("positionId", "name rosterEligible")
                .lean();
            if (employeeRecord) {
                employeeId = employeeRecord._id;
                user.employeeId = employeeRecord._id;
                userUpdated = true;
            }
        }
        if (employeeRecord && employeeRecord.hospitalId) {
            hospitalId = employeeRecord.hospitalId;
            if (!user.hospitalId) {
                user.hospitalId = employeeRecord.hospitalId;
                userUpdated = true;
            }
        }

        if (checkEmploymentEnded && employeeRecord) {
            let timezone = "Asia/Kolkata";
            if (hospitalId) {
                const hospTz = await Hospital.findById(hospitalId).select("timezone").lean();
                if (hospTz?.timezone) timezone = hospTz.timezone;
            }
            if (!isEmployeeEmployedOnDate(employeeRecord, new Date(), timezone)) {
                throw createServiceError(
                    "Your employment with this hospital has ended. Please contact the hospital administrator.",
                    "EMPLOYMENT_ENDED",
                    { statusCode: 403 }
                );
            }
        }
    }

    if (!hospitalId && (user.role === "admin" || user.role === "super_admin")) {
        const hosp = await Hospital.findOne({ createdBy: user._id }).select("_id name code").lean();
        if (hosp) {
            hospitalId = hosp._id;
        }
    }

    if (userUpdated) {
        await user.save();
    }

    let hospitalName = null;
    let hospitalLocation = null;
    if (hospitalId) {
        const hosp = await Hospital.findById(hospitalId).select("name code address").lean();
        if (hosp) {
            hospitalName = hosp.name;
            if (hosp.address) {
                hospitalLocation =
                    [hosp.address.city, hosp.address.state].filter(Boolean).join(", ") ||
                    hosp.address.city ||
                    hosp.address.state ||
                    null;
            }
        }
    }

    return { hospitalId, hospitalName, hospitalLocation, employeeId, employeeRecord };
};

const getCurrentUserWithContext = async (userId) => {
    const user = await getCurrentUser(userId);
    const {
        hospitalId,
        hospitalName,
        hospitalLocation,
        employeeId,
        employeeRecord,
    } = await resolveUserOrganizationContext(user);

    const positionName = employeeRecord?.positionId?.name || null;
    const employeeCode =
        employeeRecord?.employeeId ||
        (user.role === "admin" ? `ADM-${user._id.toString().slice(-4).toUpperCase()}` : null);
    const dateOfJoining = employeeRecord?.dateOfJoining || user.createdAt || null;

    return buildAuthUserPayload(user, {
        hospitalId,
        hospitalName,
        hospitalLocation,
        employeeId,
        employeeCode,
        dateOfJoining,
        positionName,
        rosterEligible: Boolean(employeeRecord?.positionId?.rosterEligible),
        modules: user.modules || ["core"],
    });
};

const loginUserWithContext = async ({ email, password }) => {
    const { token, user } = await loginUser({ email, password });
    const {
        hospitalId,
        hospitalName,
        employeeId,
        employeeRecord,
    } = await resolveUserOrganizationContext(user, { checkEmploymentEnded: true });

    return {
        token,
        user: buildAuthUserPayload(user, {
            hospitalId,
            hospitalName,
            employeeId,
            positionName: employeeRecord?.positionId?.name || null,
            modules: user.modules || ["core"],
        }),
    };
};

const getCurrentUser = async (userId) => {
    const user = await User.findById(userId).select("-password");
    if (!user) {
        const err = new Error("User not found");
        err.code = "NOT_FOUND";
        throw err;
    }
    if (user.status === "inactive") {
        const err = new Error("Account is inactive");
        err.code = "INACTIVE";
        throw err;
    }
    return user;
};

const registerUser = async ({ name, email, phone, password }) => {
    const normalizedName = String(name).trim();
    const normalizedEmail = String(email).trim().toLowerCase();

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
        const err = new Error("Email already registered");
        err.code = "DUPLICATE_EMAIL";
        throw err;
    }

    const hashedPasswordValue = await hashPassword(password);

    const user = await User.create({
        name: normalizedName,
        email: normalizedEmail,
        phone: phone ? String(phone).trim() : null,
        password: hashedPasswordValue,
        role: "admin",
        status: "active",
        createdBy: null,
        hospitalId: null,
    });

    return user;
};

const loginUser = async ({ email, password }) => {
    const normalizedEmail = String(email).trim().toLowerCase();

    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
        const err = new Error("Invalid email or password");
        err.code = "UNAUTHORIZED";
        throw err;
    }

    if (user.status === "inactive") {
        const err = new Error("Account is inactive");
        err.code = "INACTIVE";
        throw err;
    }

    const isPasswordValid = await comparePassword(password, user.password);
    if (!isPasswordValid) {
        const err = new Error("Invalid email or password");
        err.code = "UNAUTHORIZED";
        throw err;
    }

    const token = generateToken({
        id: user._id,
        role: user.role,
        hospitalId: user.hospitalId,
    });

    return { token, user };
};

const logoutUser = async (token) => {
    await revokeToken(token);
    return true;
};

const forgotPassword = async (email) => {
    const normalizedEmail = String(email).trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });
    
    if (!user) {
        return { message: "If an account exists for this email, a password reset link has been sent." };
    }

    const rawToken = crypto.randomBytes(32).toString("hex");
    const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

    user.resetPasswordToken = tokenHash;
    user.resetPasswordExpires = expiresAt;
    await user.save();

    const frontendUrl = getFrontendUrl();
    const resetUrl = `${frontendUrl}/reset-password/${rawToken}`;

    try {
        await sendPasswordResetEmail({
            to: normalizedEmail,
            recipientName: user.name,
            resetUrl,
            expiresAt,
        });
    } catch (emailError) {
        user.resetPasswordToken = null;
        user.resetPasswordExpires = null;
        await user.save();
        const err = new Error("Unable to send the password reset email. Please try again.");
        err.code = "EMAIL_FAILED";
        throw err;
    }

    return { message: "If an account exists for this email, a password reset link has been sent." };
};

const resetPassword = async (token, password) => {
    const tokenHash = crypto.createHash("sha256").update(String(token)).digest("hex");

    const user = await User.findOne({
        resetPasswordToken: tokenHash,
        resetPasswordExpires: { $gt: new Date() },
    });

    if (!user) {
        const err = new Error("Reset token is invalid or has expired");
        err.code = "INVALID_TOKEN";
        throw err;
    }

    user.password = await hashPassword(password);
    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;
    await user.save();

    return true;
};

const changePassword = async (userId, currentPassword, newPassword) => {
    const user = await User.findById(userId);

    if (!user) {
        const err = new Error("User not found");
        err.code = "NOT_FOUND";
        throw err;
    }

    const isCurrentMatch = await comparePassword(currentPassword, user.password);

    if (!isCurrentMatch) {
        const err = new Error("Current password does not match");
        err.code = "PASSWORD_MISMATCH";
        throw err;
    }

    user.password = await hashPassword(newPassword);
    await user.save();

    return true;
};

const normalizeOptionalText = (value, { fieldLabel, maxLength }) => {
    if (value === null || value === "") {
        return null;
    }
    const trimmed = String(value).trim();
    if (!trimmed) {
        return null;
    }
    if (maxLength && trimmed.length > maxLength) {
        const err = new Error(`${fieldLabel} cannot exceed ${maxLength} characters`);
        err.code = "INVALID_INPUT";
        throw err;
    }
    return trimmed;
};

const normalizeAadharNumber = (value) => {
    if (value === null || value === "") {
        return null;
    }
    const compact = String(value).trim().replace(/[\s-]/g, "");
    if (!compact) {
        return null;
    }
    if (!/^\d{12}$/.test(compact)) {
        const err = new Error("Aadhar card number must be a valid 12-digit number");
        err.code = "INVALID_INPUT";
        throw err;
    }
    return compact;
};

const updateProfile = async (userId, payloadOrName, legacyPhone) => {
    const user = await User.findById(userId);

    if (!user) {
        const err = new Error("User not found");
        err.code = "NOT_FOUND";
        throw err;
    }

    const payload =
        payloadOrName && typeof payloadOrName === "object"
            ? payloadOrName
            : { name: payloadOrName, phone: legacyPhone };

    if (payload.name !== undefined) {
        const trimmedName = String(payload.name).trim();
        if (!trimmedName) {
            const err = new Error("Name cannot be empty");
            err.code = "INVALID_INPUT";
            throw err;
        }
        user.name = trimmedName;
    }

    if (payload.phone !== undefined) {
        user.phone = normalizeOptionalText(payload.phone, {
            fieldLabel: "Phone number",
            maxLength: 25,
        });
    }

    if (payload.aadharNumber !== undefined) {
        user.aadharNumber = normalizeAadharNumber(payload.aadharNumber);
    }

    if (payload.registrationNumber !== undefined) {
        user.registrationNumber = normalizeOptionalText(payload.registrationNumber, {
            fieldLabel: "Registration number",
            maxLength: 64,
        });
    }

    if (payload.address !== undefined) {
        user.address = normalizeOptionalText(payload.address, {
            fieldLabel: "Address",
            maxLength: 500,
        });
    }

    await user.save();

    return user;
};

const requestAccountDeletion = async ({
    email,
    fullName,
    hospitalOrEmployeeId,
    reason,
    additionalDetails,
}) => {
    const normalizedEmail = String(email || "").trim().toLowerCase();
    const normalizedName = String(fullName || "").trim();

    if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
        const err = new Error("A valid email address is required.");
        err.code = "INVALID_INPUT";
        throw err;
    }

    if (!normalizedName) {
        const err = new Error("Full name is required.");
        err.code = "INVALID_INPUT";
        throw err;
    }

    const existingPending = await AccountDeletionRequest.findOne({
        email: normalizedEmail,
        status: "PENDING",
    }).sort({ createdAt: -1 });

    if (existingPending) {
        return {
            referenceId: existingPending.referenceId,
            status: existingPending.status,
            submittedAt: existingPending.createdAt,
            estimatedCompletionAt: existingPending.estimatedCompletionAt,
            processingWindowDays: 30,
        };
    }

    const matchedUser = await User.findOne({ email: normalizedEmail })
        .select("_id hospitalId name")
        .lean();

    const referenceId = `VDN-DEL-${Date.now().toString(36).toUpperCase()}-${crypto
        .randomBytes(2)
        .toString("hex")
        .toUpperCase()}`;
    const estimatedCompletionAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

    const created = await AccountDeletionRequest.create({
        referenceId,
        email: normalizedEmail,
        fullName: normalizedName,
        hospitalOrEmployeeId: hospitalOrEmployeeId ? String(hospitalOrEmployeeId).trim() : null,
        reason: reason ? String(reason).trim() : null,
        additionalDetails: additionalDetails ? String(additionalDetails).trim() : null,
        userId: matchedUser?._id || null,
        hospitalId: matchedUser?.hospitalId || null,
        status: "PENDING",
        estimatedCompletionAt,
        source: "web",
    });

    try {
        await sendEmail({
            to: normalizedEmail,
            subject: `Vardaan Account Deletion Request Received (${referenceId})`,
            text:
                `Hello ${normalizedName},\n\n` +
                `We received your account deletion request for Vardaan.\n` +
                `Reference ID: ${referenceId}\n` +
                `Status: PENDING VERIFICATION\n\n` +
                `Verification takes 3-5 business days, and personal account removal is completed within up to 30 days ` +
                `(subject to hospital employer statutory workforce record retention where required by law).\n\n` +
                `If you did not submit this request, please contact your Hospital Administrator immediately.`,
        });
    } catch {
        // Best-effort confirmation email; persisted request remains authoritative.
    }

    return {
        referenceId: created.referenceId,
        status: created.status,
        submittedAt: created.createdAt,
        estimatedCompletionAt: created.estimatedCompletionAt,
        processingWindowDays: 30,
    };
};

module.exports = {
    getCurrentUser,
    getCurrentUserWithContext,
    registerUser,
    loginUser,
    loginUserWithContext,
    logoutUser,
    forgotPassword,
    resetPassword,
    changePassword,
    updateProfile,
    requestAccountDeletion,
};
