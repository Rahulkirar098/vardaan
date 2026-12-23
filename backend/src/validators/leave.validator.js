const mongoose = require("mongoose");
const { VALID_LEAVE_TYPES, VALID_HALF_DAY_SESSIONS } = require("../constants/leave.constants");

const MAX_REASON_LENGTH = 1000;
const MAX_REJECTION_REASON_LENGTH = 500;
const YMD_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const ISO_DATETIME_REGEX = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:\d{2})?$/;

/**
 * Validates whether a value is a valid MongoDB ObjectId string
 */
const isValidObjectId = (id) => {
    return Boolean(id && mongoose.Types.ObjectId.isValid(id) && String(new mongoose.Types.ObjectId(id)) === String(id));
};

/**
 * Extracts a strict Date from YYYY-MM-DD or ISO-8601 strings (or Date instances),
 * rejecting impossible calendar dates (e.g. 2026-02-30) and ambiguous primitives/locale strings.
 */
const parseDate = (dateVal) => {
    if (!dateVal) return null;

    if (dateVal instanceof Date) {
        return isNaN(dateVal.getTime()) ? null : dateVal;
    }

    if (typeof dateVal !== "string") {
        return null;
    }

    const trimmed = dateVal.trim();
    if (YMD_REGEX.test(trimmed)) {
        const [year, month, day] = trimmed.split("-").map(Number);
        if (month < 1 || month > 12 || day < 1 || day > 31) return null;
        const d = new Date(Date.UTC(year, month - 1, day, 0, 0, 0, 0));
        if (
            isNaN(d.getTime()) ||
            d.getUTCFullYear() !== year ||
            d.getUTCMonth() !== month - 1 ||
            d.getUTCDate() !== day
        ) {
            return null;
        }
        return d;
    }

    if (ISO_DATETIME_REGEX.test(trimmed)) {
        const [year, month, day] = trimmed.slice(0, 10).split("-").map(Number);
        const calCheck = new Date(Date.UTC(year, month - 1, day));
        if (
            calCheck.getUTCFullYear() !== year ||
            calCheck.getUTCMonth() !== month - 1 ||
            calCheck.getUTCDate() !== day
        ) {
            return null;
        }
        const parsed = new Date(trimmed);
        return isNaN(parsed.getTime()) ? null : parsed;
    }

    return null;
};

/**
 * Validates leave application payload
 */
const validateApplyLeave = (data) => {
    const errors = [];

    const { leaveType, startDate, endDate, reason, isHalfDay, halfDaySession, employeeId } = data || {};

    if (!leaveType) {
        errors.push("Leave type is required");
    } else if (!VALID_LEAVE_TYPES.includes(leaveType)) {
        errors.push(`Invalid leave type. Allowed types: ${VALID_LEAVE_TYPES.join(", ")}`);
    }

    if (employeeId !== undefined && employeeId !== null && employeeId !== "" && !isValidObjectId(employeeId)) {
        errors.push("Invalid employeeId format");
    }

    if (isHalfDay !== undefined && typeof isHalfDay !== "boolean") {
        errors.push("isHalfDay must be a boolean");
    }

    const start = parseDate(startDate);
    if (!startDate || !start) {
        errors.push("A valid start date is required");
    }

    const end = parseDate(endDate);
    if (!endDate || !end) {
        errors.push("A valid end date is required");
    }

    // Only enforce date ordering here for explicit YYYY-MM-DD strings;
    // ISO timestamps with offsets are ordered in the service after resolving hospital timezone.
    const startIsYmd = typeof startDate === "string" && YMD_REGEX.test(startDate.trim());
    const endIsYmd = typeof endDate === "string" && YMD_REGEX.test(endDate.trim());
    if (start && end && startIsYmd && endIsYmd) {
        const startDay = Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate());
        const endDay = Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), end.getUTCDate());
        if (endDay < startDay) {
            errors.push("End date cannot be before start date");
        }
    }

    if (
        isHalfDay === true &&
        halfDaySession !== undefined &&
        halfDaySession !== null &&
        !VALID_HALF_DAY_SESSIONS.includes(halfDaySession)
    ) {
        errors.push(`Invalid half-day session. Allowed values: ${VALID_HALF_DAY_SESSIONS.join(", ")}`);
    }

    const trimmedReason = typeof reason === "string" ? reason.trim() : "";
    if (!trimmedReason) {
        errors.push("Reason for leave is required");
    } else if (trimmedReason.length > MAX_REASON_LENGTH) {
        errors.push(`Reason cannot exceed ${MAX_REASON_LENGTH} characters`);
    }

    return {
        isValid: errors.length === 0,
        errors,
        startDate: start,
        endDate: end,
    };
};

/**
 * Validates leave rejection payload
 */
const validateRejectLeave = (data) => {
    const errors = [];
    const { rejectionReason } = data || {};

    const trimmedReason = typeof rejectionReason === "string" ? rejectionReason.trim() : "";
    if (!trimmedReason) {
        errors.push("Rejection reason is required");
    } else if (trimmedReason.length > MAX_REJECTION_REASON_LENGTH) {
        errors.push(`Rejection reason cannot exceed ${MAX_REJECTION_REASON_LENGTH} characters`);
    }

    return {
        isValid: errors.length === 0,
        errors,
    };
};

module.exports = {
    isValidObjectId,
    parseDate,
    validateApplyLeave,
    validateRejectLeave,
};
