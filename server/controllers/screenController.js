const Screen = require('../models/Screen.model');
const { sendSuccess, sendError } = require('../utils/response');
const { HTTP_STATUS, MESSAGES } = require('../config/constants');

/**
 * Screen Controller
 * Handles CRUD operations for screens (Admin only)
 */

/**
 * Create a new screen
 * POST /api/admin/screens
 */
const createScreen = async (req, res, next) => {
  try {
    const screenData = req.body;

    // Check if screen with same number already exists in the theatre
    const existingScreen = await Screen.findOne({
      screenNumber: screenData.screenNumber,
      theatre: screenData.theatre
    });
    if (existingScreen) {
      return sendError(
        res,
        HTTP_STATUS.CONFLICT,
        'Screen with this number already exists in the theatre'
      );
    }

    // Create new screen
    const newScreen = new Screen(screenData);
    const savedScreen = await newScreen.save();

    sendSuccess(
      res,
      HTTP_STATUS.CREATED,
      'Screen created successfully',
      savedScreen
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Get all screens with pagination
 * GET /api/admin/screens
 */
const getAllScreens = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const screens = await Screen.find()
      .populate('theatre', 'name code')
      .sort({ theatre: 1, screenNumber: 1 })
      .skip(skip)
      .limit(limit);

    const totalScreens = await Screen.countDocuments();
    const totalPages = Math.ceil(totalScreens / limit);

    sendSuccess(
      res,
      HTTP_STATUS.OK,
      'Screens retrieved successfully',
      {
        screens,
        pagination: {
          currentPage: page,
          totalPages,
          totalScreens,
          hasNext: page < totalPages,
          hasPrev: page > 1
        }
      }
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Get screen by ID
 * GET /api/admin/screens/:id
 */
const getScreenById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const screen = await Screen.findById(id).populate('theatre', 'name code');
    if (!screen) {
      return sendError(
        res,
        HTTP_STATUS.NOT_FOUND,
        'Screen not found'
      );
    }

    sendSuccess(
      res,
      HTTP_STATUS.OK,
      'Screen retrieved successfully',
      screen
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Update screen
 * PUT /api/admin/screens/:id
 */
const updateScreen = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // Check if updating screenNumber and it conflicts within the theatre
    if (updateData.screenNumber) {
      const existingScreen = await Screen.findOne({
        screenNumber: updateData.screenNumber,
        theatre: updateData.theatre || (await Screen.findById(id)).theatre,
        _id: { $ne: id }
      });
      if (existingScreen) {
        return sendError(
          res,
          HTTP_STATUS.CONFLICT,
          'Screen with this number already exists in the theatre'
        );
      }
    }

    const updatedScreen = await Screen.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    ).populate('theatre', 'name code');

    if (!updatedScreen) {
      return sendError(
        res,
        HTTP_STATUS.NOT_FOUND,
        'Screen not found'
      );
    }

    sendSuccess(
      res,
      HTTP_STATUS.OK,
      'Screen updated successfully',
      updatedScreen
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Delete screen
 * DELETE /api/admin/screens/:id
 */
const deleteScreen = async (req, res, next) => {
  try {
    const { id } = req.params;

    const deletedScreen = await Screen.findByIdAndDelete(id);

    if (!deletedScreen) {
      return sendError(
        res,
        HTTP_STATUS.NOT_FOUND,
        'Screen not found'
      );
    }

    sendSuccess(
      res,
      HTTP_STATUS.OK,
      'Screen deleted successfully',
      deletedScreen
    );
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createScreen,
  getAllScreens,
  getScreenById,
  updateScreen,
  deleteScreen
};