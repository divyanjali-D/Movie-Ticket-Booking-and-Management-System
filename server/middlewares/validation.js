const { body, validationResult, param, query } = require('express-validator');
const { sendValidationError } = require('../utils/response');

/**
 * Validation Middleware Factory
 * Creates validation chains for request data
 */

// Validate Email Format
const validateEmail = () => {
  return body('email')
    .trim()
    .toLowerCase()
    .isEmail()
    .withMessage('Invalid email format');
};

// Validate Password
const validatePassword = () => {
  return body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters long');
};

// Validate Name
const validateName = (field = 'name') => {
  return body(field)
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage(`${field} must be between 2 and 50 characters`);
};

// Validate Phone
const validatePhone = () => {
  return body('phone')
    .matches(/^\d{10}$/)
    .withMessage('Phone number must be 10 digits');
};

// Validate ID (ObjectId)
const validateObjectId = (paramName = 'id') => {
  return param(paramName)
    .isMongoId()
    .withMessage(`Invalid ${paramName} format`);
};

// Validate Pagination
const validatePagination = () => {
  return [
    query('page')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Page must be a positive integer'),
    query('limit')
      .optional()
      .isInt({ min: 1, max: 100 })
      .withMessage('Limit must be between 1 and 100')
  ];
};

// Handle Validation Errors
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    const validationErrors = errors.array().map(error => ({
      field: error.param,
      message: error.msg
    }));
    
    return sendValidationError(res, validationErrors);
  }
  
  next();
};

module.exports = {
  validateEmail,
  validatePassword,
  validateName,
  validatePhone,
  validateObjectId,
  validatePagination,
  handleValidationErrors
};
