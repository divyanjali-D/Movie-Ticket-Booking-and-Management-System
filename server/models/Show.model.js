const mongoose = require('mongoose');

/**
 * Show Schema
 * Stores show timings for movies in screens
 * A movie can have multiple shows across different screens and times
 */
const showSchema = new mongoose.Schema(
  {
    // Movie Reference
    movie: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Movie',
      required: [true, 'Movie reference is required'],
      index: true
    },
    
    // Screen Reference
    screen: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Screen',
      required: [true, 'Screen reference is required'],
      index: true
    },
    
    // Theatre Reference (denormalized for faster queries)
    theatre: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Theatre',
      required: [true, 'Theatre reference is required'],
      index: true
    },
    
    // Show Timing
    showDate: {
      type: Date,
      required: [true, 'Show date is required'],
      index: true
    },
    
    startTime: {
      type: String,
      required: [true, 'Start time is required'],
      match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Invalid time format (HH:MM)']
    },
    
    endTime: {
      type: String,
      required: [true, 'End time is required'],
      match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Invalid time format (HH:MM)']
    },
    
    // Show Details
    showType: {
      type: String,
      enum: ['Standard', 'First Show', 'Matinee', 'Evening', 'Night', 'Late Night'],
      default: 'Standard'
    },
    
    // Pricing
    basePrice: {
      type: Number,
      required: [true, 'Base price is required'],
      min: [50, 'Price must be at least 50'],
      max: [1000, 'Price cannot exceed 1000']
    },
    
    gstPercent: {
      type: Number,
      default: 18,
      min: [0, 'GST percent cannot be negative'],
      max: [50, 'GST percent cannot exceed 50']
    },
    
    convenienceFee: {
      type: Number,
      default: 0,
      min: [0, 'Convenience fee cannot be negative'],
      max: [500, 'Convenience fee cannot exceed 500']
    },
    
    // Seat Availability
    totalSeats: {
      type: Number,
      required: [true, 'Total seats is required']
    },
    
    availableSeats: {
      type: Number,
      required: [true, 'Available seats count is required'],
      default: function() {
        return this.totalSeats;
      }
    },
    
    bookedSeats: {
      type: Number,
      default: 0
    },
    
    lockedSeats: {
      type: Number,
      default: 0
    },
    
    // Seat Category Prices
    seatCategoryPrices: [
      {
        categoryId: {
          type: String,
          enum: ['Standard', 'Premium', 'Recliner', 'VIP']
        },
        price: {
          type: Number,
          required: true,
          min: [0, 'Price cannot be negative']
        }
      }
    ],
    
    // Show Language & Format
    language: {
      type: String,
      enum: [
        'English',
        'Hindi',
        'Telugu',
        'Tamil',
        'Kannada',
        'Malayalam',
        'Marathi'
      ],
      required: [true, 'Language is required']
    },
    
    format: {
      type: String,
      enum: ['2D', '3D', 'IMAX', 'Dolby'],
      default: '2D'
    },
    
    // Show Status
    status: {
      type: String,
      enum: ['scheduled', 'ongoing', 'completed', 'cancelled'],
      default: 'scheduled',
      index: true
    },
    
    isCancelled: {
      type: Boolean,
      default: false
    },
    
    cancellationReason: {
      type: String,
      default: null
    },
    
    isLocked: {
      type: Boolean,
      default: false,
      description: 'Locked shows cannot accept new bookings'
    },
    
    // Special Pricing
    hasEarlyBirdOffer: {
      type: Boolean,
      default: false
    },
    
    earlyBirdDiscount: {
      type: Number,
      default: 0,
      min: [0, 'Discount cannot be negative'],
      max: [100, 'Discount cannot exceed 100']
    },
    
    earlyBirdDeadline: {
      type: Date,
      default: null
    },
    
    // Audit Fields
    createdByAdmin: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    
    updatedByAdmin: {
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
// COMPOUND INDEXES
// ============================================

showSchema.index({ movie: 1, showDate: 1 });
showSchema.index({ theatre: 1, showDate: 1 });
showSchema.index({ screen: 1, showDate: 1, startTime: 1 }, { unique: true });
showSchema.index({ status: 1, showDate: 1 });
showSchema.index({ showDate: 1, status: 1 });

// ============================================
// MIDDLEWARE
// ============================================

/**
 * Update updatedAt timestamp
 */
showSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

/**
 * Validate end time is after start time
 */
showSchema.pre('save', function(next) {
  const startMinutes = this.startTime.split(':');
  const endMinutes = this.endTime.split(':');
  
  const startTotalMinutes = parseInt(startMinutes[0]) * 60 + parseInt(startMinutes[1]);
  const endTotalMinutes = parseInt(endMinutes[0]) * 60 + parseInt(endMinutes[1]);
  
  if (endTotalMinutes <= startTotalMinutes) {
    return next(new Error('End time must be after start time'));
  }
  
  next();
});

// ============================================
// METHODS
// ============================================

/**
 * Get show identifier
 */
showSchema.methods.getShowIdentifier = function() {
  return `${this.startTime} - ${this.endTime}`;
};

/**
 * Get show date and time combined
 */
showSchema.methods.getShowDateTime = function() {
  const date = new Date(this.showDate);
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 
                  parseInt(this.startTime.split(':')[0]), 
                  parseInt(this.startTime.split(':')[1]));
};

/**
 * Check if show is in past
 */
showSchema.methods.isInPast = function() {
  const now = new Date();
  const showDateTime = this.getShowDateTime();
  return showDateTime < now;
};

/**
 * Check if early bird offer is applicable
 */
showSchema.methods.isEarlyBirdApplicable = function() {
  if (!this.hasEarlyBirdOffer || !this.earlyBirdDeadline) {
    return false;
  }
  const now = new Date();
  return now < new Date(this.earlyBirdDeadline);
};

/**
 * Get final price including taxes and fees
 */
showSchema.methods.getFinalPrice = function(quantity = 1, seatCategory = null) {
  let price = this.basePrice;
  
  // Apply seat category price if specified
  if (seatCategory) {
    const categoryPrice = this.seatCategoryPrices.find(
      c => c.categoryId === seatCategory
    );
    if (categoryPrice) {
      price = categoryPrice.price;
    }
  }
  
  // Apply early bird discount if applicable
  if (this.isEarlyBirdApplicable()) {
    price = price * (1 - this.earlyBirdDiscount / 100);
  }
  
  // Add GST
  price = price + (price * this.gstPercent / 100);
  
  // Add convenience fee
  price = price + this.convenienceFee;
  
  return Math.round(price * quantity * 100) / 100; // Round to 2 decimals
};

/**
 * Get occupancy percentage
 */
showSchema.methods.getOccupancyPercentage = function() {
  return Math.round((this.bookedSeats / this.totalSeats) * 100);
};

/**
 * Check if show has available seats
 */
showSchema.methods.hasAvailableSeats = function(count = 1) {
  return this.availableSeats >= count;
};

/**
 * Get seat availability status
 */
showSchema.methods.getAvailabilityStatus = function() {
  const occupancy = this.getOccupancyPercentage();
  
  if (this.status === 'cancelled') return 'Cancelled';
  if (this.isCancelled) return 'Cancelled';
  if (this.isInPast()) return 'Show Ended';
  if (this.availableSeats === 0) return 'Housefull';
  if (occupancy >= 75) return 'Almost Full';
  if (occupancy >= 50) return 'Half Full';
  return 'Available';
};

// ============================================
// STATIC METHODS
// ============================================

/**
 * Find shows by movie and date range
 */
showSchema.statics.findByMovieAndDate = function(movieId, startDate, endDate) {
  return this.find({
    movie: movieId,
    showDate: {
      $gte: new Date(startDate),
      $lte: new Date(endDate)
    },
    status: { $ne: 'cancelled' },
    isCancelled: false
  }).sort({ showDate: 1, startTime: 1 });
};

/**
 * Find shows by theatre and date
 */
showSchema.statics.findByTheatreAndDate = function(theatreId, date) {
  const startDate = new Date(date);
  const endDate = new Date(date);
  endDate.setDate(endDate.getDate() + 1);
  
  return this.find({
    theatre: theatreId,
    showDate: {
      $gte: startDate,
      $lt: endDate
    },
    status: { $ne: 'cancelled' }
  }).sort({ startTime: 1 });
};

/**
 * Find upcoming shows
 */
showSchema.statics.findUpcomingShows = function(limit = 10) {
  const now = new Date();
  return this.find({
    showDate: { $gte: now },
    status: { $ne: 'cancelled' },
    isCancelled: false
  })
  .sort({ showDate: 1, startTime: 1 })
  .limit(limit);
};

/**
 * Find shows with available seats
 */
showSchema.statics.findShowsWithSeats = function(theatreId, movieId, date) {
  return this.find({
    theatre: theatreId,
    movie: movieId,
    showDate: {
      $gte: new Date(date),
      $lt: new Date(new Date(date).getTime() + 24 * 60 * 60 * 1000)
    },
    availableSeats: { $gt: 0 },
    status: { $ne: 'cancelled' }
  }).sort({ startTime: 1 });
};

/**
 * Auto-update show status based on current time
 */
showSchema.statics.updateShowStatuses = async function() {
  const now = new Date();
  
  // Update in-progress shows
  await this.updateMany(
    {
      showDate: { $lte: now },
      status: 'scheduled'
    },
    { status: 'ongoing' }
  );
  
  // Update completed shows (assuming 3 hours per show)
  const threeHoursAgo = new Date(now.getTime() - 3 * 60 * 60 * 1000);
  await this.updateMany(
    {
      showDate: { $lte: threeHoursAgo },
      status: 'ongoing'
    },
    { status: 'completed' }
  );
};

// ============================================
// CREATE MODEL
// ============================================

module.exports = mongoose.model('Show', showSchema);
