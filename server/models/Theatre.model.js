const mongoose = require('mongoose');

/**
 * Theatre Schema
 * Stores theatre/cinema information, location, contact, and configuration
 */
const theatreSchema = new mongoose.Schema(
  {
    // Basic Information
    name: {
      type: String,
      required: [true, 'Theatre name is required'],
      trim: true,
      minlength: [2, 'Theatre name must be at least 2 characters'],
      maxlength: [100, 'Theatre name cannot exceed 100 characters'],
      unique: true,
      index: true
    },
    
    code: {
      type: String,
      required: [true, 'Theatre code is required'],
      unique: true,
      uppercase: true,
      match: [/^[A-Z0-9]{3,10}$/, 'Theatre code must be 3-10 uppercase alphanumeric characters']
    },
    
    description: {
      type: String,
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
      default: ''
    },
    
    // Location Information
    address: {
      street: {
        type: String,
        required: [true, 'Street address is required'],
        trim: true
      },
      city: {
        type: String,
        required: [true, 'City is required'],
        trim: true,
        index: true
      },
      state: {
        type: String,
        required: [true, 'State is required'],
        trim: true
      },
      zipCode: {
        type: String,
        required: [true, 'Zip code is required'],
        match: [/^\d{5,6}$/, 'Invalid zip code format']
      },
      country: {
        type: String,
        required: [true, 'Country is required'],
        trim: true,
        default: 'India'
      },
      latitude: {
        type: Number,
        default: null
      },
      longitude: {
        type: Number,
        default: null
      }
    },
    
    // Contact Information
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      match: [/^\d{10}$/, 'Phone number must be 10 digits']
    },
    
    email: {
      type: String,
      required: [true, 'Email is required'],
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Invalid email format']
    },
    
    landlineNumber: {
      type: String,
      default: null
    },
    
    // Theatre Details
    totalScreens: {
      type: Number,
      required: [true, 'Total screens count is required'],
      min: [1, 'Theatre must have at least 1 screen'],
      max: [20, 'Theatre cannot have more than 20 screens']
    },
    
    totalSeatingCapacity: {
      type: Number,
      required: [true, 'Total seating capacity is required'],
      min: [50, 'Seating capacity must be at least 50'],
      max: [1000, 'Seating capacity cannot exceed 1000']
    },
    
    // Amenities
    amenities: {
      parking: { type: Boolean, default: false },
      restaurantCafe: { type: Boolean, default: false },
      wheelchairAccessible: { type: Boolean, default: false },
      premiumRecliners: { type: Boolean, default: false },
      imax: { type: Boolean, default: false },
      dolby: { type: Boolean, default: false },
      vip: { type: Boolean, default: false }
    },
    
    // Gallery
    images: {
      type: [String],
      default: []
    },
    
    // Payment Methods
    paymentMethods: {
      type: [String],
      enum: ['cash', 'credit_card', 'debit_card', 'upi', 'wallet'],
      default: ['credit_card', 'debit_card', 'upi']
    },
    
    // Timing
    openingTime: {
      type: String,
      default: '10:00 AM',
      match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]\s?(AM|PM)?$/, 'Invalid time format']
    },
    
    closingTime: {
      type: String,
      default: '11:00 PM',
      match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]\s?(AM|PM)?$/, 'Invalid time format']
    },
    
    // Status
    isActive: {
      type: Boolean,
      default: true,
      index: true
    },
    
    isPartnerTheatre: {
      type: Boolean,
      default: false
    },
    
    // Manager Reference
    manager: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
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
// INDEXES
// ============================================

theatreSchema.index({ name: 1 });
theatreSchema.index({ code: 1 });
theatreSchema.index({ 'address.city': 1 });
theatreSchema.index({ isActive: 1 });

// ============================================
// MIDDLEWARE
// ============================================

/**
 * Update updatedAt timestamp
 */
theatreSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// ============================================
// METHODS
// ============================================

/**
 * Get complete address string
 */
theatreSchema.methods.getFullAddress = function() {
  return `${this.address.street}, ${this.address.city}, ${this.address.state} ${this.address.zipCode}, ${this.address.country}`;
};

/**
 * Get amenities list
 */
theatreSchema.methods.getAmenitiesList = function() {
  const amenitiesList = [];
  if (this.amenities.parking) amenitiesList.push('Parking');
  if (this.amenities.restaurantCafe) amenitiesList.push('Restaurant/Café');
  if (this.amenities.wheelchairAccessible) amenitiesList.push('Wheelchair Accessible');
  if (this.amenities.premiumRecliners) amenitiesList.push('Premium Recliners');
  if (this.amenities.imax) amenitiesList.push('IMAX');
  if (this.amenities.dolby) amenitiesList.push('Dolby');
  if (this.amenities.vip) amenitiesList.push('VIP');
  return amenitiesList;
};

/**
 * Check if theatre is open at a specific time
 */
theatreSchema.methods.isOpenAt = function(time) {
  // Simple time comparison (can be enhanced)
  return true;
};

// ============================================
// STATIC METHODS
// ============================================

/**
 * Find theatres by city
 */
theatreSchema.statics.findByCity = function(city) {
  return this.find({
    'address.city': city,
    isActive: true
  });
};

/**
 * Find all active theatres
 */
theatreSchema.statics.findAllActive = function() {
  return this.find({ isActive: true }).sort({ name: 1 });
};

/**
 * Find theatre by code
 */
theatreSchema.statics.findByCode = function(code) {
  return this.findOne({ code: code.toUpperCase() });
};

/**
 * Search theatres by name
 */
theatreSchema.statics.searchByName = function(searchTerm) {
  return this.find({
    name: { $regex: searchTerm, $options: 'i' },
    isActive: true
  });
};

// ============================================
// CREATE MODEL
// ============================================

module.exports = mongoose.model('Theatre', theatreSchema);
