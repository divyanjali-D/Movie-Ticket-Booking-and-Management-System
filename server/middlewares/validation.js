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

// Validate Movie Data
const validateMovie = () => {
  return [
    body('title')
      .trim()
      .isLength({ min: 1, max: 200 })
      .withMessage('Title must be between 1 and 200 characters'),
    body('description')
      .trim()
      .isLength({ min: 10, max: 5000 })
      .withMessage('Description must be between 10 and 5000 characters'),
    body('releaseDate')
      .isISO8601()
      .withMessage('Invalid release date format'),
    body('duration')
      .isInt({ min: 30, max: 600 })
      .withMessage('Duration must be between 30 and 600 minutes'),
    body('genre')
      .isArray({ min: 1 })
      .withMessage('At least one genre is required'),
    body('genre.*')
      .isIn(['Action', 'Comedy', 'Drama', 'Horror', 'Romance', 'SciFi', 'Thriller', 'Adventure', 'Animation', 'Documentary', 'Fantasy', 'Mystery', 'Western'])
      .withMessage('Invalid genre'),
    body('language')
      .optional()
      .trim()
      .isLength({ min: 2, max: 50 })
      .withMessage('Language must be between 2 and 50 characters'),
    body('rating')
      .optional()
      .isFloat({ min: 0, max: 10 })
      .withMessage('Rating must be between 0 and 10')
  ];
};

// Validate Theatre Data
const validateTheatre = () => {
  return [
    body('name')
      .trim()
      .isLength({ min: 2, max: 100 })
      .withMessage('Theatre name must be between 2 and 100 characters'),
    body('code')
      .matches(/^[A-Z0-9]{3,10}$/)
      .withMessage('Theatre code must be 3-10 uppercase alphanumeric characters'),
    body('description')
      .optional()
      .trim()
      .isLength({ max: 1000 })
      .withMessage('Description cannot exceed 1000 characters'),
    body('address.street')
      .trim()
      .notEmpty()
      .withMessage('Street address is required'),
    body('address.city')
      .trim()
      .notEmpty()
      .withMessage('City is required'),
    body('address.state')
      .trim()
      .notEmpty()
      .withMessage('State is required'),
    body('address.zipCode')
      .matches(/^\d{5,6}$/)
      .withMessage('Invalid zip code format'),
    body('contact.phone')
      .matches(/^\d{10}$/)
      .withMessage('Phone number must be 10 digits'),
    body('contact.email')
      .optional()
      .isEmail()
      .withMessage('Invalid email format'),
    body('facilities')
      .optional()
      .isArray()
      .withMessage('Facilities must be an array'),
    body('totalScreens')
      .optional()
      .isInt({ min: 1, max: 20 })
      .withMessage('Total screens must be between 1 and 20')
  ];
};

// Validate Screen Data
const validateScreen = () => {
  return [
    body('screenNumber')
      .isInt({ min: 1 })
      .withMessage('Screen number must be a positive integer'),
    body('screenName')
      .trim()
      .isLength({ min: 2, max: 50 })
      .withMessage('Screen name must be between 2 and 50 characters'),
    body('theatre')
      .isMongoId()
      .withMessage('Invalid theatre ID'),
    body('screenType')
      .isIn(['Standard', 'IMAX', '3D', 'Dolby'])
      .withMessage('Invalid screen type'),
    body('totalSeats')
      .isInt({ min: 50, max: 500 })
      .withMessage('Total seats must be between 50 and 500'),
    body('seatingLayout.rows')
      .isInt({ min: 5, max: 30 })
      .withMessage('Rows must be between 5 and 30'),
    body('seatingLayout.columns')
      .isInt({ min: 10, max: 30 })
      .withMessage('Columns must be between 10 and 30')
  ];
};

// Validate Show Data
const validateShow = () => {
  return [
    body('movie')
      .isMongoId()
      .withMessage('Invalid movie ID'),
    body('screen')
      .isMongoId()
      .withMessage('Invalid screen ID'),
    body('theatre')
      .isMongoId()
      .withMessage('Invalid theatre ID'),
    body('showDate')
      .isISO8601()
      .withMessage('Invalid show date format'),
    body('startTime')
      .matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
      .withMessage('Invalid start time format (HH:MM)'),
    body('endTime')
      .matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
      .withMessage('Invalid end time format (HH:MM)'),
    body('ticketPrice')
      .isFloat({ min: 0 })
      .withMessage('Ticket price must be a positive number'),
    body('availableSeats')
      .optional()
      .isInt({ min: 0 })
      .withMessage('Available seats must be a non-negative integer')
  ];
};

module.exports = {
  validateEmail,
  validatePassword,
  validateName,
  validatePhone,
  validateObjectId,
  validatePagination,
  handleValidationErrors,
  validateMovie,
  validateTheatre,
  validateScreen,
  validateShow
};
