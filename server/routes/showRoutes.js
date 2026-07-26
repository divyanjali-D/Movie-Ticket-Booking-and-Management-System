const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middlewares/auth');
const { validateShow } = require('../middlewares/validation');
const {
  createShow,
  getAllShows,
  getShowById,
  updateShow,
  deleteShow
} = require('../controllers/showController');

/**
 * Show Routes
 * All routes require authentication and admin authorization
 * Base URL: /api/admin/shows
 */

// Apply authentication and admin authorization to all routes
router.use(authenticate);
router.use(authorize(['admin']));

// Create a new show
router.post('/', validateShow, createShow);

// Get all shows with pagination
router.get('/', getAllShows);

// Get show by ID
router.get('/:id', getShowById);

// Update show
router.put('/:id', validateShow, updateShow);

// Delete show
router.delete('/:id', deleteShow);

module.exports = router;