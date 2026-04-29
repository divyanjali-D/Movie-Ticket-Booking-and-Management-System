const { verifyToken } = require('../utils/tokens');
const User = require('../models/User.model');
const { sendError } = require('../utils/response');
const { HTTP_STATUS, MESSAGES } = require('../config/constants');

/**
 * Authentication Middleware
 * Verifies JWT token from request headers
 */
const authenticate = async (req, res, next) => {
  try {
    // Get token from Authorization header
    const authHeader = req.headers.authorization;
    
    if (!authHeader) {
      return sendError(
        res,
        HTTP_STATUS.UNAUTHORIZED,
        'Authorization header missing'
      );
    }

    // Extract token from "Bearer <token>" format
    const token = authHeader.startsWith('Bearer ')
      ? authHeader.slice(7)
      : authHeader;

    if (!token) {
      return sendError(
        res,
        HTTP_STATUS.UNAUTHORIZED,
        'Token not provided'
      );
    }

    // Verify token
    const decoded = verifyToken(token);

    // Fetch user from database
    const user = await User.findById(decoded.id);

    if (!user) {
      return sendError(
        res,
        HTTP_STATUS.UNAUTHORIZED,
        'User not found'
      );
    }

    if (!user.isActive) {
      return sendError(
        res,
        HTTP_STATUS.FORBIDDEN,
        'User account is inactive'
      );
    }

    // Attach user info to request object
    req.user = {
      id: user._id,
      email: user.email,
      role: user.role,
      firstName: user.firstName,
      lastName: user.lastName,
      fullName: `${user.firstName} ${user.lastName}`
    };

    req.token = token;

    next();
  } catch (error) {
    return sendError(
      res,
      HTTP_STATUS.UNAUTHORIZED,
      error.message || 'Token verification failed'
    );
  }
};

/**
 * Authorization Middleware
 * Checks if user has required role
 * Usage: authorize(['admin', 'staff'])
 */
const authorize = (allowedRoles = []) => {
  return (req, res, next) => {
    try {
      if (!req.user) {
        return sendError(
          res,
          HTTP_STATUS.UNAUTHORIZED,
          'User not authenticated'
        );
      }

      if (allowedRoles.length === 0) {
        return next(); // No role restriction
      }

      if (!allowedRoles.includes(req.user.role)) {
        return sendError(
          res,
          HTTP_STATUS.FORBIDDEN,
          MESSAGES.UNAUTHORIZED_ACCESS
        );
      }

      next();
    } catch (error) {
      return sendError(
        res,
        HTTP_STATUS.FORBIDDEN,
        error.message || 'Authorization failed'
      );
    }
  };
};

/**
 * Admin Only Middleware
 * Shorthand for authorize(['admin'])
 */
const isAdmin = (req, res, next) => {
  try {
    if (!req.user) {
      return sendError(
        res,
        HTTP_STATUS.UNAUTHORIZED,
        'User not authenticated'
      );
    }

    if (req.user.role !== 'admin') {
      return sendError(
        res,
        HTTP_STATUS.FORBIDDEN,
        MESSAGES.UNAUTHORIZED_ACCESS
      );
    }

    next();
  } catch (error) {
    return sendError(
      res,
      HTTP_STATUS.FORBIDDEN,
      error.message
    );
  }
};

/**
 * User Verification Middleware
 * Ensures only the user or admin can access their data
 */
const verifyUserOwnership = (req, res, next) => {
  try {
    if (!req.user) {
      return sendError(
        res,
        HTTP_STATUS.UNAUTHORIZED,
        'User not authenticated'
      );
    }

    const userId = req.params.userId || req.params.id;

    if (req.user.id.toString() !== userId && req.user.role !== 'admin') {
      return sendError(
        res,
        HTTP_STATUS.FORBIDDEN,
        MESSAGES.UNAUTHORIZED_ACCESS
      );
    }

    next();
  } catch (error) {
    return sendError(
      res,
      HTTP_STATUS.FORBIDDEN,
      error.message
    );
  }
};

/**
 * Optional Authentication Middleware
 * Authenticates if token is provided, but doesn't require it
 */
const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader) {
      return next();
    }

    const token = authHeader.startsWith('Bearer ')
      ? authHeader.slice(7)
      : authHeader;

    if (!token) {
      return next();
    }

    const decoded = verifyToken(token);
    const user = await User.findById(decoded.id);

    if (user && user.isActive) {
      req.user = {
        id: user._id,
        email: user.email,
        role: user.role,
        firstName: user.firstName,
        lastName: user.lastName
      };
      req.token = token;
    }

    next();
  } catch (error) {
    // Silently continue without authentication
    next();
  }
};

module.exports = {
  authenticate,
  authorize,
  isAdmin,
  verifyUserOwnership,
  optionalAuth
};
