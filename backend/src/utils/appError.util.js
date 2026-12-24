const CODE_TO_STATUS = {
    BAD_REQUEST: 400,
    INVALID_INPUT: 400,
    VALIDATION_ERROR: 400,
    EMPLOYMENT_ENDED: 400,
    INVALID_POSITION: 400,
    PASSWORD_MISMATCH: 400,
    INVALID_TOKEN: 400,
    UNAUTHORIZED: 401,
    FORBIDDEN: 403,
    INACTIVE: 403,
    UNAUTHORIZED_POSITION_UPDATE: 403,
    NOT_FOUND: 404,
    CONFLICT: 409,
    DUPLICATE_EMAIL: 409,
    DUPLICATE_CODE: 409,
    DUPLICATE_CHECK_IN: 409,
    ON_LEAVE: 409,
    LIMIT_REACHED: 409,
    ACTIVE_EMPLOYMENT_EXISTS: 409,
    ACTIVE_INVITATION_EXISTS: 409,
    DUPLICATE_EMPLOYEE: 409,
    DUPLICATE_INVITATION: 409,
    SHIFT_OVERLAP: 409,
    EMAIL_FAILED: 500,
};

class AppError extends Error {
    constructor(message, statusCodeOrCode = 500, details = undefined) {
        super(message);
        this.name = "AppError";
        if (typeof statusCodeOrCode === "number") {
            this.statusCode = statusCodeOrCode;
            this.code = details && typeof details === "string" ? details : undefined;
        } else {
            this.code = statusCodeOrCode;
            this.statusCode = CODE_TO_STATUS[statusCodeOrCode] || 500;
        }
        if (details && typeof details === "object") {
            this.details = details;
        }
    }
}

/**
 * Creates a standardized service error carrying `.code` and `.statusCode`.
 */
const createServiceError = (message, code = "BAD_REQUEST", extra = {}) => {
    const err = new AppError(message, code);
    if (extra && typeof extra === "object") {
        Object.assign(err, extra);
    }
    return err;
};

/**
 * Resolves the appropriate HTTP status code and user-safe message for service/DB errors.
 */
const resolveErrorResponse = (error, defaultMessage = "Internal Server Error") => {
    if (!error) {
        return { statusCode: 500, message: defaultMessage };
    }

    if (error.statusCode && Number.isInteger(error.statusCode)) {
        return {
            statusCode: error.statusCode,
            message: error.message || defaultMessage,
            code: error.code,
            details: error.details,
        };
    }

    if (error.code && CODE_TO_STATUS[error.code]) {
        return {
            statusCode: CODE_TO_STATUS[error.code],
            message: error.message || defaultMessage,
            code: error.code,
        };
    }

    if (error.code === 11000) {
        return {
            statusCode: 409,
            message: error.message || "A duplicate record already exists.",
            code: "CONFLICT",
        };
    }

    if (error.name === "ValidationError") {
        return {
            statusCode: 400,
            message: error.message || "Validation failed",
            code: "VALIDATION_ERROR",
        };
    }

    if (error.name === "CastError") {
        return {
            statusCode: 400,
            message: `Invalid ${error.path || "identifier"} format`,
            code: "BAD_REQUEST",
        };
    }

    return {
        statusCode: 500,
        message: defaultMessage,
    };
};

module.exports = {
    AppError,
    CODE_TO_STATUS,
    createServiceError,
    resolveErrorResponse,
};
