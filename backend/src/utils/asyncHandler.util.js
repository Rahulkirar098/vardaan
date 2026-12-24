/**
 * Wraps an async Express controller so rejected promises forward directly to `next(err)`.
 */
const asyncHandler = (fn) => (req, res, next) =>
    Promise.resolve(fn(req, res, next)).catch(next);

module.exports = { asyncHandler };
