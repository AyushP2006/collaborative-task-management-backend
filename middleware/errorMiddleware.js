const logger = require("../utils/logger");

const errorMiddleware = (err, req, res, next) => {
    logger.error("Error:", {
    message: err.message,
    stack: err.stack,
    method: req.method,
    url: req.originalUrl,
});
    // If response headers have already been sent
    if (res.headersSent) {
        return next(err);
    }

    const isProduction = process.env.NODE_ENV === "production";

    const statusCode =
        err.statusCode && err.statusCode >= 400 && err.statusCode <= 599
            ? err.statusCode
            : 500;

    const message = isProduction && statusCode === 500
        ? "Internal server error"
        : err.message || "Internal server error";

    res.status(statusCode).json({
        success: false,
        message,
    });
};

module.exports = errorMiddleware;