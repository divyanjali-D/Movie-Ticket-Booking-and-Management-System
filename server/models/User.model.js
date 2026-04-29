const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

/**
 * User Schema
 * Stores user account information, authentication details, and profile data
 */
const userSchema = new mongoose.Schema(
  {
    // Personal Information
    firstName: {
      type: String,
      required: [true, 'First name is required'],
      trim: true,
      minlength: [2, 'First name must be at least 2 characters long'],
      maxlength: [50, 'First name cannot exceed 50 characters']
    },
    
    lastName: {
      type: String,
      required: [true, 'Last name is required'],
      trim: true,
      minlength: [2, 'Last name must be at least 2 characters long'],
      maxlength: [50, 'Last name cannot exceed 50 characters']
    },
    
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        'Please provide a valid email address'
      ]
    },
    
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      match: [/^\d{10}$/, 'Phone number must be 10 digits'],
      unique: true
    },
    
    // Authentication
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [8, 'Password must be at least 8 characters long'],
      select: false // Don't return password by default
    },
    
    // Role & Status
    role: {
      type: String,
      enum: ['user', 'admin', 'staff'],
      default: 'user'
    },
    
    isActive: {
      type: Boolean,
      default: true
    },
    
    isEmailVerified: {
      type: Boolean,
      default: false
    },
    
    // Profile Information
    profilePicture: {
      type: String,
      default: null
    },
    
    dateOfBirth: {
      type: Date,
      default: null
    },
    
    gender: {
      type: String,
      enum: ['Male', 'Female', 'Other', null],
      default: null
    },
    
    address: {
      street: { type: String, default: '' },
      city: { type: String, default: '' },
      state: { type: String, default: '' },
      zipCode: { type: String, default: '' },
      country: { type: String, default: '' }
    },
    
    // Account Settings
    preferredLanguage: {
      type: String,
      default: 'English'
    },
    
    notificationsEnabled: {
      type: Boolean,
      default: true
    },
    
    // Audit Fields
    lastLogin: {
      type: Date,
      default: null
    },
    
    passwordChangedAt: {
      type: Date,
      default: null
    },
    
    passwordResetToken: {
      type: String,
      default: null
    },
    
    passwordResetExpire: {
      type: Date,
      default: null
    },
    
    createdAt: {
      type: Date,
      default: Date.now
    },
    
    updatedAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: false // We're managing timestamps manually
  }
);

// ============================================
// INDEXES
// ============================================

userSchema.index({ email: 1 });
userSchema.index({ phone: 1 });
userSchema.index({ role: 1 });

// ============================================
// MIDDLEWARE
// ============================================

/**
 * Hash password before saving
 * Only hash if password is modified or new
 */
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) {
    return next();
  }

  try {
    // Generate salt and hash password
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    
    // Set password changed timestamp
    if (!this.isNew) {
      this.passwordChangedAt = Date.now() - 1000; // Subtract 1 second to ensure it's before JWT issued time
    }
    
    next();
  } catch (error) {
    next(error);
  }
});

/**
 * Update updatedAt timestamp
 */
userSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// ============================================
// METHODS
// ============================================

/**
 * Compare password
 * Used during login to verify password
 */
userSchema.methods.comparePassword = async function(enteredPassword) {
  try {
    return await bcrypt.compare(enteredPassword, this.password);
  } catch (error) {
    throw new Error('Password comparison failed');
  }
};

/**
 * Get user information (without sensitive data)
 */
userSchema.methods.toJSON = function() {
  const userObject = this.toObject();
  delete userObject.password;
  delete userObject.passwordResetToken;
  delete userObject.passwordResetExpire;
  return userObject;
};

/**
 * Update last login time
 */
userSchema.methods.updateLastLogin = async function() {
  this.lastLogin = Date.now();
  return await this.save();
};

// ============================================
// STATIC METHODS
// ============================================

/**
 * Find user by email
 */
userSchema.statics.findByEmail = function(email) {
  return this.findOne({ email: email.toLowerCase() });
};

/**
 * Check if user exists
 */
userSchema.statics.userExists = async function(email) {
  const user = await this.findOne({ email: email.toLowerCase() });
  return user !== null;
};

// ============================================
// CREATE MODEL
// ============================================

module.exports = mongoose.model('User', userSchema);
