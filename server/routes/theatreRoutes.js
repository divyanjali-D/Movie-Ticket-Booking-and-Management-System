const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middlewares/auth');
const { validateTheatre } = require('../middlewares/validation');
const {
  createTheatre,
  getAllTheatres,
  getTheatreById,
  updateTheatre,
  deleteTheatre
} = require('../controllers/theatreController');

/**
 * Theatre Routes
 * All routes require authentication and admin authorization
 * Base URL: /api/admin/theatres
 */

// Apply authentication and admin authorization to all routes
router.use(authenticate);
router.use(authorize(['admin']));

// Create a new theatre
router.post('/', validateTheatre, createTheatre);

// Get all theatres with pagination
router.get('/', getAllTheatres);

// Get theatre by ID
router.get('/:id', getTheatreById);

// Update theatre
router.put('/:id', validateTheatre, updateTheatre);

// Delete theatre
router.delete('/:id', deleteTheatre);

module.exports = router;