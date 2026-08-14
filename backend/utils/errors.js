class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode || 500;
    this.isOperational = true;
  }
}

const formatErrorResponse = (err) => {
  return {
    success: false,
    message: err.message || "Internal server error",
  };
};

module.exports = {
  AppError,
  formatErrorResponse,
};

