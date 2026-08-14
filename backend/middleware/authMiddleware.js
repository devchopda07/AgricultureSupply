const jwt = require("jsonwebtoken");
const { AppError } = require("../utils/errors");

exports.verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ")
    ? authHeader.slice(7)
    : null;

  if (!token) {
    return next(new AppError("Authentication token missing", 401));
  }

  if (!process.env.JWT_SECRET) {
    return next(new AppError("Server configuration error: JWT secret missing", 500));
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    return next();
  } catch (err) {
    return next(new AppError("Invalid or expired token", 401));
  }
};

exports.requireRole = (...allowedRoles) => {
  const normalizedAllowed = allowedRoles.map((r) => String(r).toLowerCase());

  return (req, res, next) => {
    if (!req.user || !req.user.role) {
      return next(new AppError("Not authorized", 403));
    }

    const userRole = String(req.user.role).toLowerCase();
    if (!normalizedAllowed.includes(userRole)) {
      return next(new AppError("Insufficient permissions", 403));
    }

    return next();
  };
};

