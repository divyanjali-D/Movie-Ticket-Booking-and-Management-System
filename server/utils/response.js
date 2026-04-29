/**
 * Response Formatter Utility
 * Standardizes API response format across all endpoints
 */

/**
 * Success Response
 * @param {Object} res - Express response object
 * @param {Number} statusCode - HTTP status code
 * @param {String} message - Response message
 * @param {Any} data - Response data (optional)
 */
const sendSuccess = (res, statusCode = 200, message = 'Success', data = null) => {
  const response = {
    status: 'success',
    statusCode: statusCode,
    message: message
  };

  if (data !== null) {
    response.data = data;
  }

  if (process.env.NODE_ENV === 'development') {
    response.timestamp = new Date().toISOString();
  }

  return res.status(statusCode).json(response);
};

/**
 * Error Response
 * @param {Object} res - Express response object
 * @param {Number} statusCode - HTTP status code
 * @param {String} message - Error message
 * @param {Array} errors - Error details (optional)
 */
const sendError = (res, statusCode = 500, message = 'Server Error', errors = null) => {
  const response = {
    status: 'error',
    statusCode: statusCode,
    message: message
  };

  if (errors && errors.length > 0) {
    response.errors = errors;
  }

  if (process.env.NODE_ENV === 'development') {
    response.timestamp = new Date().toISOString();
  }

  return res.status(statusCode).json(response);
};

/**
 * Validation Error Response
 * @param {Object} res - Express response object
 * @param {Array} validationErrors - Validation error array
 */
const sendValidationError = (res, validationErrors = []) => {
  const response = {
    status: 'error',
    statusCode: 400,
    message: 'Validation failed',
    errors: validationErrors.map(err => ({
      field: err.field || err.param,
      message: err.message
    }))
  };

  if (process.env.NODE_ENV === 'development') {
    response.timestamp = new Date().toISOString();
  }

  return res.status(400).json(response);
};

/**
 * Paginated Response
 * @param {Object} res - Express response object
 * @param {Number} statusCode - HTTP status code
 * @param {String} message - Response message
 * @param {Array} data - Response data array
 * @param {Number} page - Current page
 * @param {Number} limit - Items per page
 * @param {Number} total - Total items
 */
const sendPaginated = (res, statusCode = 200, message = 'Success', data = [], page = 1, limit = 10, total = 0) => {
  const totalPages = Math.ceil(total / limit);
  
  const response = {
    status: 'success',
    statusCode: statusCode,
    message: message,
    data: data,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total: total,
      totalPages: totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1
    }
  };

  if (process.env.NODE_ENV === 'development') {
    response.timestamp = new Date().toISOString();
  }

  return res.status(statusCode).json(response);
};

module.exports = {
  sendSuccess,
  sendError,
  sendValidationError,
  sendPaginated
};
