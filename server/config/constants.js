/**
 * App Constants and Configuration Values
 * Centralized place for all constants used across the application
 */

// Database
const DB_CONFIG = {
  CONNECTION_STATE: {
    DISCONNECTED: 0,
    CONNECTED: 1,
    CONNECTING: 2,
    DISCONNECTING: 3
  }
};

// HTTP Status Codes
const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  ACCEPTED: 202,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  INTERNAL_SERVER_ERROR: 500,
  SERVICE_UNAVAILABLE: 503
};

// User Roles
const USER_ROLES = {
  USER: 'user',
  ADMIN: 'admin',
  STAFF: 'staff'
};

// Booking Status
const BOOKING_STATUS = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  CANCELLED: 'cancelled',
  REFUNDED: 'refunded'
};

// Seat Status
const SEAT_STATUS = {
  AVAILABLE: 'available',
  BOOKED: 'booked',
  LOCKED: 'locked'
};

// Show Status
const SHOW_STATUS = {
  SCHEDULED: 'scheduled',
  ONGOING: 'ongoing',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled'
};

// Pagination
const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 10,
  MAX_LIMIT: 100
};

// JWT
const JWT_CONFIG = {
  ALGORITHMS: 'HS256'
};

// Messages
const MESSAGES = {
  // Success Messages
  SUCCESS: 'Operation successful',
  LOGIN_SUCCESS: 'User logged in successfully',
  REGISTER_SUCCESS: 'User registered successfully',
  MOVIE_CREATED: 'Movie created successfully',
  BOOKING_CONFIRMED: 'Booking confirmed successfully',
  
  // Error Messages
  INVALID_CREDENTIALS: 'Invalid email or password',
  USER_ALREADY_EXISTS: 'User already exists with this email',
  USER_NOT_FOUND: 'User not found',
  UNAUTHORIZED_ACCESS: 'You do not have permission to access this resource',
  SERVER_ERROR: 'Internal server error. Please try again later',
  INVALID_INPUT: 'Invalid input provided',
  DATABASE_ERROR: 'Database operation failed',
  
  // Validation Messages
  EMAIL_REQUIRED: 'Email is required',
  PASSWORD_REQUIRED: 'Password is required',
  NAME_REQUIRED: 'Name is required',
  INVALID_EMAIL: 'Invalid email format',
  WEAK_PASSWORD: 'Password must be at least 8 characters long'
};

// Email Patterns
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Password Requirements
const PASSWORD_REQUIREMENTS = {
  MIN_LENGTH: 8,
  REQUIRE_UPPERCASE: false,
  REQUIRE_NUMBERS: false,
  REQUIRE_SPECIAL_CHARS: false
};

// Film Ratings
const FILM_RATINGS = {
  G: 'G',           // General Audiences
  PG: 'PG',         // Parental Guidance
  PG_13: 'PG-13',   // Parental Guidance 13+
  R: 'R',           // Restricted
  NC_17: 'NC-17'    // Adults Only
};

// Movie Language
const MOVIE_LANGUAGES = {
  ENGLISH: 'English',
  HINDI: 'Hindi',
  TELUGU: 'Telugu',
  TAMIL: 'Tamil',
  KANNADA: 'Kannada',
  MALAYALAM: 'Malayalam',
  MARATHI: 'Marathi'
};

// Screen Types
const SCREEN_TYPES = {
  STANDARD: 'Standard',
  IMAX: 'IMAX',
  THREE_D: '3D',
  DOLBY: 'Dolby'
};

// Seat Types
const SEAT_TYPES = {
  STANDARD: 'Standard',
  RECLINER: 'Recliner',
  PREMIUM: 'Premium',
  VIP: 'VIP'
};

// Seat Locking Duration (in milliseconds)
const SEAT_LOCK_DURATION = {
  MINUTES: 10,
  MILLISECONDS: 10 * 60 * 1000  // 10 minutes
};

// Payment Methods
const PAYMENT_METHODS = {
  CREDIT_CARD: 'credit_card',
  DEBIT_CARD: 'debit_card',
  UPI: 'upi',
  WALLET: 'wallet'
};

// Payment Status
const PAYMENT_STATUS = {
  PENDING: 'pending',
  COMPLETED: 'completed',
  FAILED: 'failed',
  REFUNDED: 'refunded'
};

module.exports = {
  DB_CONFIG,
  HTTP_STATUS,
  USER_ROLES,
  BOOKING_STATUS,
  SEAT_STATUS,
  SHOW_STATUS,
  PAGINATION,
  JWT_CONFIG,
  MESSAGES,
  EMAIL_PATTERN,
  PASSWORD_REQUIREMENTS,
  FILM_RATINGS,
  MOVIE_LANGUAGES,
  SCREEN_TYPES,
  SEAT_TYPES,
  SEAT_LOCK_DURATION,
  PAYMENT_METHODS,
  PAYMENT_STATUS
};
