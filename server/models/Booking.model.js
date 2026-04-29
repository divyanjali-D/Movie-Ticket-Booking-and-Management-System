const mongoose = require('mongoose');

/**
 * Booking Schema
 * Stores ticket booking information
 * A booking contains multiple seats for a specific show
 */
const bookingSchema = new mongoose.Schema(
  {
    // Booking Reference
    bookingNumber: {
      type: String,
      required: [true, 'Booking number is required'],
      unique: true,
      index: true
    },
    
    // User Reference
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required'],
      index: true
    },
    
    // Show Reference
    show: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Show',
      required: [true, 'Show reference is required'],
      index: true
    },
    
    // Denormalized data for quick access
    movie: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Movie',
      required: true
    },
    
    theatre: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Theatre',
      required: true
    },
    
    screen: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Screen',
      required: true
    },
    
    // Seats Information
    seats: [
      {
        seatNumber: {
          type: String,
          required: true
        },
        seatCategory: {
          type: String,
          enum: ['Standard', 'Premium', 'Recliner', 'VIP'],
          required: true
        },
        seatPrice: {
          type: Number,
          required: true,
          min: [0, 'Seat price cannot be negative']
        },
        status: {
          type: String,
          enum: ['active', 'cancelled'],
          default: 'active'
        }
      }
    ],
    
    totalSeats: {
      type: Number,
      required: [true, 'Total seats count is required'],
      min: [1, 'At least 1 seat must be booked']
    },
    
    // Pricing Details
    baseTotalPrice: {
      type: Number,
      required: [true, 'Base total price is required'],
      min: [0, 'Price cannot be negative']
    },
    
    gstAmount: {
      type: Number,
      required: [true, 'GST amount is required'],
      default: 0,
      min: [0, 'GST amount cannot be negative']
    },
    
    convenienceFeeAmount: {
      type: Number,
      default: 0,
      min: [0, 'Convenience fee cannot be negative']
    },
    
    discountAmount: {
      type: Number,
      default: 0,
      min: [0, 'Discount cannot be negative']
    },
    
    totalAmountPaid: {
      type: Number,
      required: [true, 'Total amount paid is required'],
      min: [0, 'Amount cannot be negative']
    },
    
    // Booking Status
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'cancelled', 'refunded'],
      default: 'pending',
      index: true
    },
    
    // Payment Reference
    payment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Payment',
      default: null
    },
    
    paymentStatus: {
      type: String,
      enum: ['pending', 'completed', 'failed', 'refunded'],
      default: 'pending'
    },
    
    // Seat Locking Information
    seatLockedAt: {
      type: Date,
      required: [true, 'Seat locked timestamp is required']
    },
    
    seatLockExpiresAt: {
      type: Date,
      required: [true, 'Seat lock expiry timestamp is required']
    },
    
    isLocked: {
      type: Boolean,
      default: true,
      index: true
    },
    
    // Cancellation
    cancellationReason: {
      type: String,
      default: null
    },
    
    cancelledAt: {
      type: Date,
      default: null
    },
    
    refundAmount: {
      type: Number,
      default: 0,
      min: [0, 'Refund amount cannot be negative']
    },
    
    refundedAt: {
      type: Date,
      default: null
    },
    
    // Passenger Details (for future use - group bookings)
    passengerDetails: [
      {
        name: String,
        email: String,
        phone: String,
        seatNumber: String
      }
    ],
    
    // Special Requests
    specialRequests: {
      type: String,
      trim: true,
      maxlength: [500, 'Special requests cannot exceed 500 characters'],
      default: ''
    },
    
    // QR Code & Tickets
    bookingQRCode: {
      type: String,
      default: null
    },
    
    ticketsPrinted: {
      type: Boolean,
      default: false
    },
    
    ticketsPrintedAt: {
      type: Date,
      default: null
    },
    
    // Terms & Conditions
    termsAccepted: {
      type: Boolean,
      required: true,
      default: true
    },
    
    isGuestBooking: {
      type: Boolean,
      default: false
    },
    
    // Audit Fields
    createdAt: {
      type: Date,
      default: Date.now,
      index: true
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

bookingSchema.index({ user: 1, createdAt: -1 });
bookingSchema.index({ show: 1, status: 1 });
bookingSchema.index({ createdAt: -1 });
bookingSchema.index({ 'seats.seatNumber': 1 });

// ============================================
// MIDDLEWARE
// ============================================

/**
 * Update updatedAt timestamp
 */
bookingSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

/**
 * Generate booking number if not present
 */
bookingSchema.pre('save', async function(next) {
  if (!this.bookingNumber) {
    // Generate unique booking number: BK-TIMESTAMP-RANDOM
    const timestamp = Date.now().toString().slice(-8);
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    this.bookingNumber = `BK${timestamp}${random}`;
  }
  next();
});

// ============================================
// METHODS
// ============================================

/**
 * Update booking status
 */
bookingSchema.methods.updateStatus = async function(newStatus, reason = null) {
  this.status = newStatus;
  if (reason) {
    this.cancellationReason = reason;
  }
  return await this.save();
};

/**
 * Cancel booking and process refund
 */
bookingSchema.methods.cancelBooking = async function(reason = 'User requested cancellation') {
  if (this.status === 'cancelled') {
    throw new Error('Booking is already cancelled');
  }
  
  if (this.status === 'refunded') {
    throw new Error('Refund already processed');
  }
  
  this.status = 'cancelled';
  this.cancellationReason = reason;
  this.cancelledAt = Date.now();
  this.isLocked = false;
  
  // Calculate refund amount (with 10% cancellation fee if booking is confirmed)
  if (this.status === 'confirmed' && this.paymentStatus === 'completed') {
    this.refundAmount = Math.round(this.totalAmountPaid * 0.9); // 10% cancellation fee
  } else if (this.status === 'pending') {
    this.refundAmount = this.totalAmountPaid;
  }
  
  return await this.save();
};

/**
 * Get booking details summary
 */
bookingSchema.methods.getBookingSummary = function() {
  return {
    bookingNumber: this.bookingNumber,
    totalSeats: this.totalSeats,
    seatNumbers: this.seats.map(s => s.seatNumber),
    totalAmount: this.totalAmountPaid,
    status: this.status,
    createdDate: this.createdAt
  };
};

/**
 * Get seat numbers as comma-separated string
 */
bookingSchema.methods.getSeatString = function() {
  return this.seats.map(s => s.seatNumber).join(', ');
};

/**
 * Check if seat lock is expired
 */
bookingSchema.methods.isSeatLockExpired = function() {
  const now = new Date();
  return now > this.seatLockExpiresAt;
};

/**
 * Get remaining lock time in minutes
 */
bookingSchema.methods.getRemainingLockTime = function() {
  const now = new Date();
  const remainingMs = this.seatLockExpiresAt - now;
  return Math.ceil(remainingMs / 60000); // Convert to minutes
};

/**
 * Release seat lock
 */
bookingSchema.methods.releaseSeatLock = async function() {
  this.isLocked = false;
  this.status = 'cancelled';
  this.cancellationReason = 'Seat lock expired';
  return await this.save();
};

/**
 * Get pricing breakdown
 */
bookingSchema.methods.getPricingBreakdown = function() {
  return {
    baseTotalPrice: this.baseTotalPrice,
    gstAmount: this.gstAmount,
    convenienceFeeAmount: this.convenienceFeeAmount,
    discountAmount: this.discountAmount,
    totalAmountPaid: this.totalAmountPaid
  };
};

/**
 * Mark as confirmed (payment completed)
 */
bookingSchema.methods.confirmBooking = async function(paymentId = null) {
  this.status = 'confirmed';
  this.paymentStatus = 'completed';
  if (paymentId) {
    this.payment = paymentId;
  }
  this.isLocked = false; // Release seat lock after confirmation
  return await this.save();
};

// ============================================
// STATIC METHODS
// ============================================

/**
 * Find bookings by user
 */
bookingSchema.statics.findByUser = function(userId) {
  return this.find({ user: userId }).sort({ createdAt: -1 }).populate('show movie theatre screen');
};

/**
 * Find active/locked bookings for a show
 */
bookingSchema.statics.findActiveBookingsForShow = function(showId) {
  return this.find({
    show: showId,
    $or: [
      { status: 'pending', isLocked: true },
      { status: 'confirmed' }
    ]
  });
};

/**
 * Find recent bookings
 */
bookingSchema.statics.findRecentBookings = function(days = 7) {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  
  return this.find({
    createdAt: { $gte: startDate }
  }).sort({ createdAt: -1 });
};

/**
 * Get booking revenue report
 */
bookingSchema.statics.getRevenueReport = async function(startDate, endDate) {
  return await this.aggregate([
    {
      $match: {
        createdAt: {
          $gte: new Date(startDate),
          $lte: new Date(endDate)
        },
        status: { $in: ['confirmed', 'refunded'] }
      }
    },
    {
      $group: {
        _id: null,
        totalBookings: { $sum: 1 },
        totalRevenue: { $sum: '$totalAmountPaid' },
        totalRefunds: {
          $sum: {
            $cond: [{ $eq: ['$status', 'refunded'] }, '$refundAmount', 0]
          }
        }
      }
    }
  ]);
};

/**
 * Find expired locked bookings (for cleanup)
 */
bookingSchema.statics.findExpiredLockedBookings = function() {
  const now = new Date();
  return this.find({
    isLocked: true,
    status: 'pending',
    seatLockExpiresAt: { $lt: now }
  });
};

// ============================================
// CREATE MODEL
// ============================================

module.exports = mongoose.model('Booking', bookingSchema);
