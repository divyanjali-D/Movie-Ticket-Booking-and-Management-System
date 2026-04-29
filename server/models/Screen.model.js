const mongoose = require('mongoose');

/**
 * Screen Schema
 * Stores screen/hall information for each theatre
 * One theatre can have multiple screens
 */
const screenSchema = new mongoose.Schema(
  {
    // Basic Information
    screenNumber: {
      type: Number,
      required: [true, 'Screen number is required'],
      min: [1, 'Screen number must be at least 1']
    },
    
    screenName: {
      type: String,
      required: [true, 'Screen name is required'],
      trim: true,
      minlength: [2, 'Screen name must be at least 2 characters'],
      maxlength: [50, 'Screen name cannot exceed 50 characters']
    },
    
    // Reference to Theatre
    theatre: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Theatre',
      required: [true, 'Theatre reference is required'],
      index: true
    },
    
    // Screen Details
    screenType: {
      type: String,
      required: [true, 'Screen type is required'],
      enum: ['Standard', 'IMAX', '3D', 'Dolby'],
      default: 'Standard'
    },
    
    totalSeats: {
      type: Number,
      required: [true, 'Total seats count is required'],
      min: [50, 'Screen must have at least 50 seats'],
      max: [500, 'Screen cannot have more than 500 seats']
    },
    
    // Seat Layout
    seatingLayout: {
      rows: {
        type: Number,
        required: [true, 'Number of rows is required'],
        min: [5, 'Screen must have at least 5 rows'],
        max: [30, 'Screen cannot have more than 30 rows']
      },
      columns: {
        type: Number,
        required: [true, 'Number of columns is required'],
        min: [8, 'Screen must have at least 8 columns per row'],
        max: [25, 'Screen cannot have more than 25 columns']
      },
      wheelchairSpaces: {
        type: Number,
        default: 2,
        min: [0, 'Wheelchair spaces cannot be negative']
      },
      disabledFriendlySpaces: {
        type: Number,
        default: 2,
        min: [0, 'Disabled friendly spaces cannot be negative']
      }
    },
    
    // Screen Amenities
    amenities: {
      dolbyAtmos: { type: Boolean, default: false },
      premiumRecliners: { type: Boolean, default: false },
      imax: { type: Boolean, default: false },
      threeD: { type: Boolean, default: false }
    },
    
    // Seat Categories & Pricing
    seatCategories: [
      {
        categoryId: {
          type: String,
          required: true,
          enum: ['Standard', 'Premium', 'Recliner', 'VIP']
        },
        description: String,
        basePrice: {
          type: Number,
          required: true,
          min: [0, 'Price cannot be negative']
        },
        totalSeats: {
          type: Number,
          required: true,
          min: [1, 'At least 1 seat required for category']
        },
        weekdayMultiplier: {
          type: Number,
          default: 1.0,
          min: [0.5, 'Multiplier cannot be less than 0.5'],
          max: [2.0, 'Multiplier cannot exceed 2.0']
        },
        weekendMultiplier: {
          type: Number,
          default: 1.2,
          min: [0.5, 'Multiplier cannot be less than 0.5'],
          max: [2.0, 'Multiplier cannot exceed 2.0']
        }
      }
    ],
    
    // Description
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
      default: ''
    },
    
    // Gallery
    images: {
      type: [String],
      default: []
    },
    
    // Status
    isActive: {
      type: Boolean,
      default: true,
      index: true
    },
    
    isFunctional: {
      type: Boolean,
      default: true
    },
    
    maintenanceScheduled: {
      type: Boolean,
      default: false
    },
    
    maintenanceUntil: {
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

screenSchema.index({ theatre: 1, screenNumber: 1 }, { unique: true });
screenSchema.index({ theatre: 1, isActive: 1 });
screenSchema.index({ screenType: 1 });

// ============================================
// MIDDLEWARE
// ============================================

/**
 * Update updatedAt timestamp
 */
screenSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

/**
 * Validate seating layout matches total seats
 */
screenSchema.pre('save', function(next) {
  const rows = this.seatingLayout.rows;
  const columns = this.seatingLayout.columns;
  const calculatedSeats = rows * columns;
  
  if (calculatedSeats !== this.totalSeats) {
    return next(new Error(`Total seats (${this.totalSeats}) doesn't match layout (${rows} rows × ${columns} columns = ${calculatedSeats} seats)`));
  }
  
  next();
});

// ============================================
// METHODS
// ============================================

/**
 * Get screen identifier (Theatre - Screen Name)
 */
screenSchema.methods.getIdentifier = async function() {
  await this.populate('theatre', 'name');
  return `${this.theatre.name} - ${this.screenName}`;
};

/**
 * Get total available seats for a category
 */
screenSchema.methods.getCategorySeats = function(categoryId) {
  const category = this.seatCategories.find(cat => cat.categoryId === categoryId);
  return category ? category.totalSeats : 0;
};

/**
 * Get dynamic price based on day and category
 */
screenSchema.methods.getDynamicPrice = function(categoryId, date) {
  const category = this.seatCategories.find(cat => cat.categoryId === categoryId);
  if (!category) return null;
  
  // Check if date is weekend (Saturday=6, Sunday=0)
  const dayOfWeek = new Date(date).getDay();
  const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
  
  const multiplier = isWeekend ? category.weekendMultiplier : category.weekdayMultiplier;
  return Math.round(category.basePrice * multiplier);
};

/**
 * Get all seat numbers in a grid format
 */
screenSchema.methods.generateSeatGrid = function() {
  const grid = [];
  const rows = this.seatingLayout.rows;
  const columns = this.seatingLayout.columns;
  
  for (let row = 1; row <= rows; row++) {
    const rowLetter = String.fromCharCode(64 + row); // A, B, C, etc.
    for (let col = 1; col <= columns; col++) {
      grid.push(`${rowLetter}${col}`);
    }
  }
  
  return grid;
};

/**
 * Get seat grid structure for UI
 */
screenSchema.methods.getSeatGridStructure = function() {
  const structure = [];
  const rows = this.seatingLayout.rows;
  const columns = this.seatingLayout.columns;
  
  for (let row = 1; row <= rows; row++) {
    const rowLetter = String.fromCharCode(64 + row);
    const rowSeats = [];
    for (let col = 1; col <= columns; col++) {
      rowSeats.push({
        seatNumber: `${rowLetter}${col}`,
        row: rowLetter,
        column: col,
        isWheelchairSpace: false,
        isDisabledFriendly: false
      });
    }
    structure.push({
      rowLetter,
      seats: rowSeats
    });
  }
  
  return structure;
};

// ============================================
// STATIC METHODS
// ============================================

/**
 * Find screens by theatre
 */
screenSchema.statics.findByTheatre = function(theatreId) {
  return this.find({
    theatre: theatreId,
    isActive: true
  }).sort({ screenNumber: 1 });
};

/**
 * Find active screens in a theatre
 */
screenSchema.statics.findActiveScreens = function(theatreId) {
  return this.find({
    theatre: theatreId,
    isActive: true,
    isFunctional: true,
    maintenanceScheduled: false
  });
};

/**
 * Find screens by type
 */
screenSchema.statics.findByType = function(type) {
  return this.find({
    screenType: type,
    isActive: true
  });
};

/**
 * Get screens with specific amenities
 */
screenSchema.statics.findWithAmenity = function(amenity) {
  const query = {};
  query[`amenities.${amenity}`] = true;
  query.isActive = true;
  return this.find(query);
};

// ============================================
// CREATE MODEL
// ============================================

module.exports = mongoose.model('Screen', screenSchema);
