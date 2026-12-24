const { resolveErrorResponse } = require("../utils/appError.util");

/**
 * Helper for explicit controller-level error responses with module logging context.
 */
const sendControllerError = (res, error, defaultMessage = "Internal Server Error", context = "Controller Error") => {
    const resolved = resolveErrorResponse(error, defaultMessage);
    if (resolved.statusCode >= 500) {
        console.error(`${context}:`, error);
    }

    const body = {
        success: false,
        message: resolved.message,
    };
    if (resolved.code && resolved.statusCode < 500) {
        body.code = resolved.code;
    }
    if (resolved.details) {
        body.details = resolved.details;
    }

    return res.status(resolved.statusCode).json(body);
};

/**
 * Global Express error-handling middleware (registered after routes).
 */
// eslint-disable-next-line no-unused-vars
const errorMiddleware = (err, req, res, _next) =>
    sendControllerError(res, err, "Internal Server Error", "Unhandled API Error");

module.exports = {
    errorMiddleware,
    sendControllerError,
};
