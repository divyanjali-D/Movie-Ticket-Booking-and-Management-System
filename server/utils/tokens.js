const jwt = require('jsonwebtoken');

/**
 * Utility functions for JWT token generation and verification
 */

/**
 * Generate JWT Token
 * @param {String} userId - User ID to encode in token
 * @param {String} email - User email to encode in token
 * @param {String} role - User role (user/admin/staff)
 * @returns {String} JWT token
 */
const generateToken = (userId, email, role) => {
  try {
    // Payload data to encode in token
    const payload = {
      id: userId,
      email: email,
      role: role
    };

    // Environment variables
    const secretKey = process.env.JWT_SECRET;
    const expiresIn = process.env.JWT_EXPIRE || '7d';

    // Generate and return token
    const token = jwt.sign(payload, secretKey, { expiresIn });
    return token;
  } catch (error) {
    throw new Error(`Token generation failed: ${error.message}`);
  }
};

/**
 * Verify JWT Token
 * @param {String} token - JWT token to verify
 * @returns {Object} Decoded token payload
 */
const verifyToken = (token) => {
  try {
    const secretKey = process.env.JWT_SECRET;
    const decoded = jwt.verify(token, secretKey);
    return decoded;
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw new Error('Token has expired');
    }
    if (error.name === 'JsonWebTokenError') {
      throw new Error('Invalid token');
    }
    throw new Error(`Token verification failed: ${error.message}`);
  }
};

/**
 * Decode JWT Token (without verification)
 * @param {String} token - JWT token to decode
 * @returns {Object} Decoded token payload
 */
const decodeToken = (token) => {
  try {
    const decoded = jwt.decode(token);
    return decoded;
  } catch (error) {
    throw new Error(`Token decode failed: ${error.message}`);
  }
};

/**
 * Check if token is expired
 * @param {String} token - JWT token
 * @returns {Boolean} True if expired, false otherwise
 */
const isTokenExpired = (token) => {
  try {
    const decoded = jwt.decode(token);
    if (!decoded || !decoded.exp) {
      return true;
    }
    
    const expirationTime = decoded.exp * 1000; // Convert to milliseconds
    const currentTime = Date.now();
    
    return currentTime > expirationTime;
  } catch (error) {
    return true;
  }
};

/**
 * Get remaining time in token (in seconds)
 * @param {String} token - JWT token
 * @returns {Number} Remaining time in seconds
 */
const getTokenRemainingTime = (token) => {
  try {
    const decoded = jwt.decode(token);
    if (!decoded || !decoded.exp) {
      return 0;
    }
    
    const expirationTime = decoded.exp * 1000; // Convert to milliseconds
    const currentTime = Date.now();
    const remainingMs = expirationTime - currentTime;
    
    return Math.max(0, Math.ceil(remainingMs / 1000));
  } catch (error) {
    return 0;
  }
};

/**
 * Refresh Token (generate new token from old one)
 * @param {String} oldToken - Old JWT token
 * @returns {String} New JWT token
 */
const refreshToken = (oldToken) => {
  try {
    const decoded = verifyToken(oldToken);
    const newToken = generateToken(decoded.id, decoded.email, decoded.role);
    return newToken;
  } catch (error) {
    throw new Error(`Token refresh failed: ${error.message}`);
  }
};

module.exports = {
  generateToken,
  verifyToken,
  decodeToken,
  isTokenExpired,
  getTokenRemainingTime,
  refreshToken
};
