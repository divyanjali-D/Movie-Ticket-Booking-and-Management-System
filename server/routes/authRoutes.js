const express = require('express');
const router = express.Router();
const {
  register,
  login,
  getCurrentUser,
  updateProfile,
  changePassword,
  logout,
  verifyEmail
} = require('../controllers/authController');
const { authenticate } = require('../middlewares/auth');
const {
  validateEmail,
  validatePassword,
  validateName,
  validatePhone,
  handleValidationErrors
} = require('../middlewares/validation');
const { asyncHandler } = require('../middlewares/errorHandler');

/**
 * Authentication Routes
 * Base URL: /api/auth
 */

/**
 * POST /api/auth/register
 * Register new user
 * Body: { firstName, lastName, email, phone, password }
 */
router.post(
  '/register',
  [
    validateName('firstName'),
    validateName('lastName'),
    validateEmail(),
    validatePhone(),
    validatePassword(),
    handleValidationErrors
  ],
  asyncHandler(register)
);

/**
 * POST /api/auth/login
 * Login user
 * Body: { email, password }
 */
router.post(
  '/login',
  [
    validateEmail(),
    validatePassword(),
    handleValidationErrors
  ],
  asyncHandler(login)
);

/**
 * GET /api/auth/me
 * Get current user profile
 * Requires: Authentication
 */
router.get('/me', authenticate, asyncHandler(getCurrentUser));

/**
 * PUT /api/auth/profile
 * Update user profile
 * Requires: Authentication
 * Body: { firstName, lastName, phone, dateOfBirth, gender, address }
 */
router.put('/profile', authenticate, asyncHandler(updateProfile));

/**
 * POST /api/auth/change-password
 * Change user password
 * Requires: Authentication
 * Body: { currentPassword, newPassword, confirmPassword }
 */
router.post(
  '/change-password',
  authenticate,
  [validatePassword(), handleValidationErrors],
  asyncHandler(changePassword)
);

/**
 * POST /api/auth/logout
 * Logout user
 * Requires: Authentication
 */
router.post('/logout', authenticate, asyncHandler(logout));

/**
 * GET /api/auth/verify-email/:token
 * Verify user email
 */
router.get('/verify-email/:token', asyncHandler(verifyEmail));

module.exports = router;
