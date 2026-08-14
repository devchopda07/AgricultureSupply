const { formatErrorResponse } = require("../utils/errors");

// Centralized error handler
// eslint-disable-next-line no-unused-vars
module.exports = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;

  if (!err.isOperational || statusCode >= 500) {
    // Log unexpected errors
    // eslint-disable-next-line no-console
    console.error("Unhandled error:", err);
  }

  const body = formatErrorResponse(err);
  return res.status(statusCode).json(body);
};

