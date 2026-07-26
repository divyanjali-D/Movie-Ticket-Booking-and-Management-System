const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middlewares/auth');
const { validateMovie } = require('../middlewares/validation');
const {
  createMovie,
  getAllMovies,
  getMovieById,
  updateMovie,
  deleteMovie
} = require('../controllers/movieController');

/**
 * Movie Routes
 * All routes require authentication and admin authorization
 * Base URL: /api/admin/movies
 */

// Apply authentication and admin authorization to all routes
router.use(authenticate);
router.use(authorize(['admin']));

// Create a new movie
router.post('/', validateMovie, createMovie);

// Get all movies with pagination
router.get('/', getAllMovies);

// Get movie by ID
router.get('/:id', getMovieById);

// Update movie
router.put('/:id', validateMovie, updateMovie);

// Delete movie
router.delete('/:id', deleteMovie);

module.exports = router;