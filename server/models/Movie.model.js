const mongoose = require('mongoose');

/**
 * Movie Schema
 * Stores movie details, cast, crew, ratings, and descriptions
 */
const movieSchema = new mongoose.Schema(
  {
    // Basic Information
    title: {
      type: String,
      required: [true, 'Movie title is required'],
      trim: true,
      minlength: [1, 'Title cannot be empty'],
      maxlength: [200, 'Title cannot exceed 200 characters'],
      unique: true,
      index: true
    },
    
    description: {
      type: String,
      required: [true, 'Movie description is required'],
      minlength: [10, 'Description must be at least 10 characters'],
      maxlength: [5000, 'Description cannot exceed 5000 characters']
    },
    
    releaseDate: {
      type: Date,
      required: [true, 'Release date is required']
    },
    
    duration: {
      type: Number,
      required: [true, 'Duration is required'],
      min: [30, 'Duration must be at least 30 minutes'],
      max: [600, 'Duration cannot exceed 600 minutes']
    },
    
    // Movie Details
    genre: {
      type: [String],
      required: [true, 'Genre is required'],
      enum: [
        'Action',
        'Comedy',
        'Drama',
        'Horror',
        'Romance',
        'SciFi',
        'Thriller',
        'Animation',
        'Adventure',
        'Fantasy',
        'Crime',
        'Documentary',
        'Family',
        'Music'
      ]
    },
    
    language: {
      type: [String],
      required: [true, 'Language is required'],
      enum: [
        'English',
        'Hindi',
        'Telugu',
        'Tamil',
        'Kannada',
        'Malayalam',
        'Marathi'
      ]
    },
    
    rating: {
      type: String,
      required: [true, 'Rating is required'],
      enum: ['G', 'PG', 'PG-13', 'R', 'NC-17'],
      default: 'PG-13'
    },
    
    imdbRating: {
      type: Number,
      min: [0, 'Rating cannot be less than 0'],
      max: [10, 'Rating cannot exceed 10'],
      default: 0
    },
    
    // Cast & Crew
    director: {
      type: String,
      required: [true, 'Director is required'],
      trim: true
    },
    
    producers: {
      type: [String],
      required: [true, 'Producer is required']
    },
    
    cast: {
      type: [String],
      required: [true, 'Cast information is required']
    },
    
    // Media
    posterImage: {
      type: String,
      required: [true, 'Poster image URL is required']
    },
    
    bannerImage: {
      type: String,
      default: null
    },
    
    trailerUrl: {
      type: String,
      default: null
    },
    
    // Status
    isActive: {
      type: Boolean,
      default: true,
      index: true
    },
    
    comingSoon: {
      type: Boolean,
      default: false
    },
    
    // Additional Information
    budget: {
      type: Number,
      default: null
    },
    
    boxOffice: {
      type: Number,
      default: null
    },
    
    reviews: {
      type: String,
      trim: true,
      default: ''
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

movieSchema.index({ title: 1 });
movieSchema.index({ releaseDate: 1 });
movieSchema.index({ isActive: 1 });
movieSchema.index({ genre: 1 });
movieSchema.index({ language: 1 });

// ============================================
// MIDDLEWARE
// ============================================

/**
 * Update updatedAt timestamp on save
 */
movieSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// ============================================
// METHODS
// ============================================

/**
 * Check if movie is currently showing
 */
movieSchema.methods.isCurrentlyShowing = function() {
  const now = new Date();
  const releaseDate = new Date(this.releaseDate);
  return releaseDate <= now && this.isActive && !this.comingSoon;
};

/**
 * Get movie duration in hours and minutes
 */
movieSchema.methods.getFormattedDuration = function() {
  return `${Math.floor(this.duration / 60)}h ${this.duration % 60}m`;
};

/**
 * Get genres as comma-separated string
 */
movieSchema.methods.getGenreString = function() {
  return this.genre.join(', ');
};

/**
 * Get languages as comma-separated string
 */
movieSchema.methods.getLanguageString = function() {
  return this.language.join(', ');
};

/**
 * Get cast as comma-separated string
 */
movieSchema.methods.getCastString = function() {
  return this.cast.join(', ');
};

// ============================================
// STATIC METHODS
// ============================================

/**
 * Get all active and currently showing movies
 */
movieSchema.statics.findNowShowing = function() {
  const now = new Date();
  return this.find({
    isActive: true,
    comingSoon: false,
    releaseDate: { $lte: now }
  });
};

/**
 * Get coming soon movies
 */
movieSchema.statics.findComingSoon = function() {
  const now = new Date();
  return this.find({
    comingSoon: true,
    isActive: true,
    releaseDate: { $gt: now }
  });
};

/**
 * Search movies by title
 */
movieSchema.statics.searchByTitle = function(searchTerm) {
  return this.find({
    title: { $regex: searchTerm, $options: 'i' },
    isActive: true
  });
};

/**
 * Filter movies by genre
 */
movieSchema.statics.filterByGenre = function(genre) {
  return this.find({
    genre: genre,
    isActive: true
  });
};

/**
 * Filter movies by language
 */
movieSchema.statics.filterByLanguage = function(language) {
  return this.find({
    language: language,
    isActive: true
  });
};

// ============================================
// CREATE MODEL
// ============================================

module.exports = mongoose.model('Movie', movieSchema);
