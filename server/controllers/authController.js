const User = require('../models/User.model');
const { generateToken } = require('../utils/tokens');
const { sendSuccess, sendError } = require('../utils/response');
const { HTTP_STATUS, MESSAGES } = require('../config/constants');

/**
 * Authentication Controller
 * Handles user registration, login, and authentication
 */

/**
 * User Registration
 * POST /api/auth/register
 */
const register = async (req, res, next) => {
  try {
    const { firstName, lastName, email, phone, password } = req.body;

    // Check if user already exists
    const userExists = await User.findByEmail(email);
    if (userExists) {
      return sendError(
        res,
        HTTP_STATUS.CONFLICT,
        MESSAGES.USER_ALREADY_EXISTS
      );
    }

    // Check if phone already exists
    const phoneExists = await User.findOne({ phone });
    if (phoneExists) {
      return sendError(
        res,
        HTTP_STATUS.CONFLICT,
        'Phone number already registered'
      );
    }

    // Validate password strength
    if (password.length < 8) {
      return sendError(
        res,
        HTTP_STATUS.BAD_REQUEST,
        'Password must be at least 8 characters long'
      );
    }

    // Create new user
    const newUser = new User({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.toLowerCase().trim(),
      phone,
      password, // Will be hashed by User model middleware
      role: 'user' // Default role
    });

    // Save user to database
    await newUser.save();

    // Generate JWT token
    const token = generateToken(newUser._id, newUser.email, newUser.role);

    // Return success response
    return sendSuccess(
      res,
      HTTP_STATUS.CREATED,
      MESSAGES.REGISTER_SUCCESS,
      {
        user: {
          id: newUser._id,
          firstName: newUser.firstName,
          lastName: newUser.lastName,
          email: newUser.email,
          phone: newUser.phone,
          role: newUser.role
        },
        token
      }
    );
  } catch (error) {
    next(error);
  }
};

/**
 * User Login
 * POST /api/auth/login
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return sendError(
        res,
        HTTP_STATUS.BAD_REQUEST,
        'Email and password are required'
      );
    }

    // Find user by email (including password field)
    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');

    if (!user) {
      return sendError(
        res,
        HTTP_STATUS.UNAUTHORIZED,
        MESSAGES.INVALID_CREDENTIALS
      );
    }

    // Check if user is active
    if (!user.isActive) {
      return sendError(
        res,
        HTTP_STATUS.FORBIDDEN,
        'Your account has been deactivated'
      );
    }

    // Compare password
    const isPasswordMatch = await user.comparePassword(password);

    if (!isPasswordMatch) {
      return sendError(
        res,
        HTTP_STATUS.UNAUTHORIZED,
        MESSAGES.INVALID_CREDENTIALS
      );
    }

    // Update last login timestamp
    await user.updateLastLogin();

    // Generate JWT token
    const token = generateToken(user._id, user.email, user.role);

    // Return success response
    return sendSuccess(
      res,
      HTTP_STATUS.OK,
      MESSAGES.LOGIN_SUCCESS,
      {
        user: {
          id: user._id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          phone: user.phone,
          role: user.role,
          isEmailVerified: user.isEmailVerified
        },
        token
      }
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Get Current User Profile
 * GET /api/auth/me
 * Requires: Authentication
 */
const getCurrentUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return sendError(
        res,
        HTTP_STATUS.NOT_FOUND,
        MESSAGES.USER_NOT_FOUND
      );
    }

    return sendSuccess(
      res,
      HTTP_STATUS.OK,
      'User profile retrieved',
      {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        role: user.role,
        dateOfBirth: user.dateOfBirth,
        gender: user.gender,
        address: user.address,
        profilePicture: user.profilePicture,
        isActive: user.isActive,
        isEmailVerified: user.isEmailVerified,
        lastLogin: user.lastLogin,
        createdAt: user.createdAt
      }
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Update User Profile
 * PUT /api/auth/profile
 * Requires: Authentication
 */
const updateProfile = async (req, res, next) => {
  try {
    const { firstName, lastName, phone, dateOfBirth, gender, address } = req.body;

    const user = await User.findById(req.user.id);

    if (!user) {
      return sendError(
        res,
        HTTP_STATUS.NOT_FOUND,
        MESSAGES.USER_NOT_FOUND
      );
    }

    // Check if new phone is unique (if being updated)
    if (phone && phone !== user.phone) {
      const phoneExists = await User.findOne({ phone, _id: { $ne: user._id } });
      if (phoneExists) {
        return sendError(
          res,
          HTTP_STATUS.CONFLICT,
          'Phone number already in use'
        );
      }
      user.phone = phone;
    }

    // Update fields
    if (firstName) user.firstName = firstName.trim();
    if (lastName) user.lastName = lastName.trim();
    if (dateOfBirth) user.dateOfBirth = dateOfBirth;
    if (gender) user.gender = gender;
    if (address) user.address = { ...user.address, ...address };

    await user.save();

    return sendSuccess(
      res,
      HTTP_STATUS.OK,
      'Profile updated successfully',
      {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        dateOfBirth: user.dateOfBirth,
        gender: user.gender,
        address: user.address
      }
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Change Password
 * POST /api/auth/change-password
 * Requires: Authentication
 */
const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;

    // Validate input
    if (!currentPassword || !newPassword || !confirmPassword) {
      return sendError(
        res,
        HTTP_STATUS.BAD_REQUEST,
        'All fields are required'
      );
    }

    if (newPassword !== confirmPassword) {
      return sendError(
        res,
        HTTP_STATUS.BAD_REQUEST,
        'New passwords do not match'
      );
    }

    if (newPassword.length < 8) {
      return sendError(
        res,
        HTTP_STATUS.BAD_REQUEST,
        'Password must be at least 8 characters long'
      );
    }

    const user = await User.findById(req.user.id).select('+password');

    if (!user) {
      return sendError(
        res,
        HTTP_STATUS.NOT_FOUND,
        MESSAGES.USER_NOT_FOUND
      );
    }

    // Verify current password
    const isPasswordMatch = await user.comparePassword(currentPassword);

    if (!isPasswordMatch) {
      return sendError(
        res,
        HTTP_STATUS.UNAUTHORIZED,
        'Current password is incorrect'
      );
    }

    // Update password
    user.password = newPassword;
    await user.save();

    return sendSuccess(
      res,
      HTTP_STATUS.OK,
      'Password changed successfully'
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Logout (Client-side, just for documentation)
 * POST /api/auth/logout
 * Requires: Authentication
 */
const logout = async (req, res, next) => {
  try {
    // JWT is stateless, so logout is handled by removing token from client
    // This endpoint exists for client-side cleanup
    return sendSuccess(
      res,
      HTTP_STATUS.OK,
      'Logged out successfully'
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Verify Email (Setup for future use)
 * GET /api/auth/verify-email/:token
 */
const verifyEmail = async (req, res, next) => {
  try {
    // This is a placeholder for email verification setup
    return sendSuccess(
      res,
      HTTP_STATUS.OK,
      'Email verification feature coming soon'
    );
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  getCurrentUser,
  updateProfile,
  changePassword,
  logout,
  verifyEmail
};
