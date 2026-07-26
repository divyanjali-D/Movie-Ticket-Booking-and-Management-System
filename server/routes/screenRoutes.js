const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middlewares/auth');
const { validateScreen } = require('../middlewares/validation');
const {
  createScreen,
  getAllScreens,
  getScreenById,
  updateScreen,
  deleteScreen
} = require('../controllers/screenController');

/**
 * Screen Routes
 * All routes require authentication and admin authorization
 * Base URL: /api/admin/screens
 */

// Apply authentication and admin authorization to all routes
router.use(authenticate);
router.use(authorize(['admin']));

// Create a new screen
router.post('/', validateScreen, createScreen);

// Get all screens with pagination
router.get('/', getAllScreens);

// Get screen by ID
router.get('/:id', getScreenById);

// Update screen
router.put('/:id', validateScreen, updateScreen);

// Delete screen
router.delete('/:id', deleteScreen);

module.exports = router;