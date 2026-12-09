const mongoose = require("mongoose");
const { VALID_LEAVE_TYPES } = require("../constants/leave.constants");

const VALID_HALF_DAY_SESSIONS = ["FIRST_HALF", "SECOND_HALF"];

/**
 * Validates whether a string is a valid MongoDB ObjectId
 */
const isValidObjectId = (id) => {
    return id && mongoose.Types.ObjectId.isValid(id) && String(new mongoose.Types.ObjectId(id)) === String(id);
};

/**
 * Extracts a strict YYYY-MM-DD calendar date when the input starts with an ISO date prefix,
 * rejecting impossible calendar dates such as 2026-02-30 or 2026-04-31.
 */
const parseDate = (dateVal) => {
    if (!dateVal) return null;

    if (typeof dateVal === "string") {
        const trimmed = dateVal.trim();
        const ymdOnly = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})$/);
        if (ymdOnly) {
            const year = Number(ymdOnly[1]);
            const month = Number(ymdOnly[2]);
            const day = Number(ymdOnly[3]);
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

        const isoPrefix = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})T/);
        if (isoPrefix) {
            const year = Number(isoPrefix[1]);
            const month = Number(isoPrefix[2]);
            const day = Number(isoPrefix[3]);
            const check = new Date(Date.UTC(year, month - 1, day));
            if (
                check.getUTCFullYear() !== year ||
                check.getUTCMonth() !== month - 1 ||
                check.getUTCDate() !== day
            ) {
                return null;
            }
        }
    }

    const d = new Date(dateVal);
    return isNaN(d.getTime()) ? null : d;
};

/**
 * Validates leave application payload
 */
const validateApplyLeave = (data) => {
    const errors = [];

    const { leaveType, startDate, endDate, reason, isHalfDay, halfDaySession } = data || {};

    if (!leaveType) {
        errors.push("Leave type is required");
    } else if (!VALID_LEAVE_TYPES.includes(leaveType)) {
        errors.push(`Invalid leave type. Allowed types: ${VALID_LEAVE_TYPES.join(", ")}`);
    }

    const start = parseDate(startDate);
    if (!startDate || !start) {
        errors.push("A valid start date is required");
    }

    const end = parseDate(endDate);
    if (!endDate || !end) {
        errors.push("A valid end date is required");
    }

    if (start && end) {
        const startDay = Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate());
        const endDay = Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), end.getUTCDate());
        if (endDay < startDay) {
            errors.push("End date cannot be before start date");
        }
    }

    if (
        isHalfDay &&
        halfDaySession !== undefined &&
        halfDaySession !== null &&
        !VALID_HALF_DAY_SESSIONS.includes(halfDaySession)
    ) {
        errors.push(`Invalid half-day session. Allowed values: ${VALID_HALF_DAY_SESSIONS.join(", ")}`);
    }

    if (!reason || !String(reason).trim()) {
        errors.push("Reason for leave is required");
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

    if (!rejectionReason || !String(rejectionReason).trim()) {
        errors.push("Rejection reason is required");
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
