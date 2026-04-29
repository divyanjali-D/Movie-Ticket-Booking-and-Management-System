const { sendError } = require('../utils/response');
const { HTTP_STATUS } = require('../config/constants');

/**
 * Error Handler Middleware
 * Centralized error handling for all routes
 */
const errorHandler = (err, req, res, next) => {
  console.error('❌ Error:', err);

  // Mongoose Validation Error
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map(error => ({
      field: error.path,
      message: error.message
    }));

    return sendError(
      res,
      HTTP_STATUS.BAD_REQUEST,
      'Validation error',
      errors
    );
  }

  // Mongoose Cast Error (Invalid ObjectId)
  if (err.name === 'CastError') {
    return sendError(
      res,
      HTTP_STATUS.BAD_REQUEST,
      'Invalid ID format'
    );
  }

  // Mongoose Duplicate Key Error
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern)[0];
    return sendError(
      res,
      HTTP_STATUS.CONFLICT,
      `${field} already exists`
    );
  }

  // JWT Errors
  if (err.name === 'JsonWebTokenError') {
    return sendError(
      res,
      HTTP_STATUS.UNAUTHORIZED,
      'Invalid token'
    );
  }

  if (err.name === 'TokenExpiredError') {
    return sendError(
      res,
      HTTP_STATUS.UNAUTHORIZED,
      'Token has expired'
    );
  }

  // Custom API Error
  if (err.statusCode) {
    return sendError(
      res,
      err.statusCode,
      err.message
    );
  }

  // Generic Server Error
  return sendError(
    res,
    err.status || HTTP_STATUS.INTERNAL_SERVER_ERROR,
    process.env.NODE_ENV === 'development'
      ? err.message
      : 'Internal server error'
  );
};

/**
 * Async Error Handler Wrapper
 * Wraps async route handlers to catch errors
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

/**
 * 404 Not Found Handler
 */
const notFound = (req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  res.status(404);
  next(error);
};

module.exports = {
  errorHandler,
  asyncHandler,
  notFound
};
