const mongoose = require('mongoose');

/**
 * Seat Schema
 * Stores individual seat information and availability for shows
 * This allows real-time seat tracking and locking
 */
const seatSchema = new mongoose.Schema(
  {
    // Identifiers
    seatNumber: {
      type: String,
      required: [true, 'Seat number is required'],
      trim: true
    },
    
    // References
    show: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Show',
      required: [true, 'Show reference is required'],
      index: true
    },
    
    screen: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Screen',
      required: [true, 'Screen reference is required']
    },
    
    theatre: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Theatre',
      required: [true, 'Theatre reference is required']
    },
    
    // Seat Details
    row: {
      type: String,
      required: [true, 'Row is required']
    },
    
    column: {
      type: Number,
      required: [true, 'Column is required']
    },
    
    seatCategory: {
      type: String,
      required: [true, 'Seat category is required'],
      enum: ['Standard', 'Premium', 'Recliner', 'VIP'],
      index: true
    },
    
    // Status
    status: {
      type: String,
      enum: ['available', 'booked', 'locked', 'blocked'],
      default: 'available',
      index: true
    },
    
    // Price
    basePrice: {
      type: Number,
      required: [true, 'Base price is required'],
      min: [0, 'Price cannot be negative']
    },
    
    // Availability & Locking
    isAvailable: {
      type: Boolean,
      default: true,
      index: true
    },
    
    lockedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    
    lockedAt: {
      type: Date,
      default: null
    },
    
    lockedUntil: {
      type: Date,
      default: null,
      index: true
    },
    
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      default: null
    },
    
    // Special Status
    isWheelchairAccessible: {
      type: Boolean,
      default: false
    },
    
    isDisabledFriendly: {
      type: Boolean,
      default: false
    },
    
    isBlocked: {
      type: Boolean,
      default: false,
      description: 'Blocked seats cannot be booked (broken, defective, etc.)'
    },
    
    blockReason: {
      type: String,
      default: null
    },
    
    // Audit Fields
    lastModifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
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
    timestamps: false
  }
);

// ============================================
// INDEXES
// ============================================

seatSchema.index({ show: 1, seatNumber: 1 }, { unique: true });
seatSchema.index({ show: 1, status: 1 });
seatSchema.index({ show: 1, isAvailable: 1 });
seatSchema.index({ lockedUntil: 1 });
seatSchema.index({ show: 1, seatCategory: 1 });

// ============================================
// MIDDLEWARE
// ============================================

/**
 * Update updatedAt timestamp
 */
seatSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

/**
 * Validate show has ended before allowing status change to booked
 */
seatSchema.pre('save', async function(next) {
  if (this.isModified('status')) {
    if (this.status === 'booked' && !this.booking) {
      return next(new Error('Booking reference is required when booking a seat'));
    }
  }
  next();
});

// ============================================
// METHODS
// ============================================

/**
 * Lock seat for a user
 */
seatSchema.methods.lockSeat = async function(userId, durationMinutes = 10) {
  if (this.status !== 'available') {
    throw new Error(`Seat is ${this.status} and cannot be locked`);
  }
  
  this.status = 'locked';
  this.isAvailable = false;
  this.lockedBy = userId;
  this.lockedAt = Date.now();
  this.lockedUntil = new Date(Date.now() + durationMinutes * 60 * 1000);
  
  return await this.save();
};

/**
 * Unlock seat
 */
seatSchema.methods.unlockSeat = async function() {
  this.status = 'available';
  this.isAvailable = true;
  this.lockedBy = null;
  this.lockedAt = null;
  this.lockedUntil = null;
  
  return await this.save();
};

/**
 * Book seat (mark as booked)
 */
seatSchema.methods.bookSeat = async function(bookingId, userId) {
  if (this.status !== 'locked') {
    throw new Error('Only locked seats can be booked');
  }
  
  if (this.lockedBy.toString() !== userId.toString()) {
    throw new Error('Only the user who locked the seat can book it');
  }
  
  this.status = 'booked';
  this.booking = bookingId;
  this.lockedBy = null;
  this.lockedAt = null;
  this.lockedUntil = null;
  
  return await this.save();
};

/**
 * Release lock if expired
 */
seatSchema.methods.releaseIfLockExpired = async function() {
  if (this.status === 'locked' && this.lockedUntil) {
    const now = new Date();
    if (now > this.lockedUntil) {
      return await this.unlockSeat();
    }
  }
  return this;
};

/**
 * Block seat for maintenance
 */
seatSchema.methods.blockSeat = async function(reason = 'Maintenance') {
  if (this.status === 'booked') {
    throw new Error('Cannot block an already booked seat');
  }
  
  this.isBlocked = true;
  this.blockReason = reason;
  this.status = 'blocked';
  this.isAvailable = false;
  
  return await this.save();
};

/**
 * Unblock seat
 */
seatSchema.methods.unblockSeat = async function() {
  this.isBlocked = false;
  this.blockReason = null;
  this.status = 'available';
  this.isAvailable = true;
  
  return await this.save();
};

/**
 * Check if lock is expired
 */
seatSchema.methods.isLockExpired = function() {
  if (!this.lockedUntil) return false;
  return new Date() > this.lockedUntil;
};

/**
 * Get remaining lock time in minutes
 */
seatSchema.methods.getRemainingLockTime = function() {
  if (!this.lockedUntil) return 0;
  const remainingMs = this.lockedUntil - new Date();
  return Math.max(0, Math.ceil(remainingMs / 60000));
};

/**
 * Get seat location (Row + Column)
 */
seatSchema.methods.getSeatLocation = function() {
  return `Row ${this.row}, Seat ${this.column}`;
};

/**
 * Get availability status
 */
seatSchema.methods.getAvailabilityStatus = function() {
  if (this.isBlocked) return 'Blocked';
  if (this.status === 'booked') return 'Booked';
  if (this.status === 'locked') return 'Locked';
  if (this.status === 'available') return 'Available';
  return this.status;
};

// ============================================
// STATIC METHODS
// ============================================

/**
 * Get all available seats for a show
 */
seatSchema.statics.findAvailableSeats = function(showId) {
  return this.find({
    show: showId,
    status: 'available',
    isBlocked: false
  });
};

/**
 * Get booked seats for a show
 */
seatSchema.statics.findBookedSeats = function(showId) {
  return this.find({
    show: showId,
    status: 'booked'
  });
};

/**
 * Get locked seats for a show
 */
seatSchema.statics.findLockedSeats = function(showId) {
  return this.find({
    show: showId,
    status: 'locked'
  });
};

/**
 * Get seats by category
 */
seatSchema.statics.findByCategory = function(showId, category) {
  return this.find({
    show: showId,
    seatCategory: category
  });
};

/**
 * Get available seats by category
 */
seatSchema.statics.findAvailableSeatsByCategory = function(showId, category) {
  return this.find({
    show: showId,
    seatCategory: category,
    status: 'available',
    isBlocked: false
  });
};

/**
 * Get seat availability summary
 */
seatSchema.statics.getSeatAvailabilitySummary = async function(showId) {
  const summary = await this.aggregate([
    {
      $match: { show: mongoose.Types.ObjectId(showId) }
    },
    {
      $group: {
        _id: null,
        total: { $sum: 1 },
        available: {
          $sum: { $cond: [{ $eq: ['$status', 'available'] }, 1, 0] }
        },
        booked: {
          $sum: { $cond: [{ $eq: ['$status', 'booked'] }, 1, 0] }
        },
        locked: {
          $sum: { $cond: [{ $eq: ['$status', 'locked'] }, 1, 0] }
        },
        blocked: {
          $sum: { $cond: [{ $is: ['$isBlocked', true] }, 1, 0] }
        }
      }
    }
  ]);
  
  return summary[0] || {
    total: 0,
    available: 0,
    booked: 0,
    locked: 0,
    blocked: 0
  };
};

/**
 * Release expired locks
 */
seatSchema.statics.releaseExpiredLocks = async function() {
  const now = new Date();
  const expiredLocks = await this.find({
    status: 'locked',
    lockedUntil: { $lt: now }
  });
  
  for (let seat of expiredLocks) {
    await seat.unlockSeat();
  }
  
  return expiredLocks.length;
};

/**
 * Get category-wise availability
 */
seatSchema.statics.getCategoryAvailability = async function(showId) {
  return await this.aggregate([
    {
      $match: { show: mongoose.Types.ObjectId(showId) }
    },
    {
      $group: {
        _id: '$seatCategory',
        total: { $sum: 1 },
        available: {
          $sum: { $cond: [{ $eq: ['$status', 'available'] }, 1, 0] }
        },
        booked: {
          $sum: { $cond: [{ $eq: ['$status', 'booked'] }, 1, 0] }
        }
      }
    }
  ]);
};

/**
 * Mark multiple seats as booked
 */
seatSchema.statics.bookMultipleSeats = async function(showId, seatNumbers, bookingId, userId) {
  return await this.updateMany(
    {
      show: showId,
      seatNumber: { $in: seatNumbers },
      status: 'locked',
      lockedBy: userId
    },
    {
      status: 'booked',
      booking: bookingId,
      lockedBy: null,
      lockedAt: null,
      lockedUntil: null
    }
  );
};

// ============================================
// CREATE MODEL
// ============================================

module.exports = mongoose.model('Seat', seatSchema);
