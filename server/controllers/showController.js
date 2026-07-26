const Show = require('../models/Show.model');
const { sendSuccess, sendError } = require('../utils/response');
const { HTTP_STATUS, MESSAGES } = require('../config/constants');

/**
 * Show Controller
 * Handles CRUD operations for shows (Admin only)
 */

/**
 * Create a new show
 * POST /api/admin/shows
 */
const createShow = async (req, res, next) => {
  try {
    const showData = req.body;

    // Check for show conflicts (same screen, date, overlapping time)
    const conflictingShow = await Show.findOne({
      screen: showData.screen,
      showDate: showData.showDate,
      $or: [
        {
          startTime: { $lt: showData.endTime },
          endTime: { $gt: showData.startTime }
        }
      ]
    });

    if (conflictingShow) {
      return sendError(
        res,
        HTTP_STATUS.CONFLICT,
        'Show time conflicts with existing show in this screen'
      );
    }

    // Create new show
    const newShow = new Show(showData);
    const savedShow = await newShow.save();

    sendSuccess(
      res,
      HTTP_STATUS.CREATED,
      'Show created successfully',
      savedShow
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Get all shows with pagination
 * GET /api/admin/shows
 */
const getAllShows = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const shows = await Show.find()
      .populate('movie', 'title duration')
      .populate('screen', 'screenName screenNumber')
      .populate('theatre', 'name code')
      .sort({ showDate: 1, startTime: 1 })
      .skip(skip)
      .limit(limit);

    const totalShows = await Show.countDocuments();
    const totalPages = Math.ceil(totalShows / limit);

    sendSuccess(
      res,
      HTTP_STATUS.OK,
      'Shows retrieved successfully',
      {
        shows,
        pagination: {
          currentPage: page,
          totalPages,
          totalShows,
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
 * Get show by ID
 * GET /api/admin/shows/:id
 */
const getShowById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const show = await Show.findById(id)
      .populate('movie', 'title duration')
      .populate('screen', 'screenName screenNumber')
      .populate('theatre', 'name code');

    if (!show) {
      return sendError(
        res,
        HTTP_STATUS.NOT_FOUND,
        'Show not found'
      );
    }

    sendSuccess(
      res,
      HTTP_STATUS.OK,
      'Show retrieved successfully',
      show
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Update show
 * PUT /api/admin/shows/:id
 */
const updateShow = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // Check for show conflicts if updating timing
    if (updateData.screen || updateData.showDate || updateData.startTime || updateData.endTime) {
      const existingShow = await Show.findById(id);
      if (!existingShow) {
        return sendError(
          res,
          HTTP_STATUS.NOT_FOUND,
          'Show not found'
        );
      }

      const screen = updateData.screen || existingShow.screen;
      const showDate = updateData.showDate || existingShow.showDate;
      const startTime = updateData.startTime || existingShow.startTime;
      const endTime = updateData.endTime || existingShow.endTime;

      const conflictingShow = await Show.findOne({
        screen,
        showDate,
        _id: { $ne: id },
        $or: [
          {
            startTime: { $lt: endTime },
            endTime: { $gt: startTime }
          }
        ]
      });

      if (conflictingShow) {
        return sendError(
          res,
          HTTP_STATUS.CONFLICT,
          'Show time conflicts with existing show in this screen'
        );
      }
    }

    const updatedShow = await Show.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    )
      .populate('movie', 'title duration')
      .populate('screen', 'screenName screenNumber')
      .populate('theatre', 'name code');

    if (!updatedShow) {
      return sendError(
        res,
        HTTP_STATUS.NOT_FOUND,
        'Show not found'
      );
    }

    sendSuccess(
      res,
      HTTP_STATUS.OK,
      'Show updated successfully',
      updatedShow
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Delete show
 * DELETE /api/admin/shows/:id
 */
const deleteShow = async (req, res, next) => {
  try {
    const { id } = req.params;

    const deletedShow = await Show.findByIdAndDelete(id);

    if (!deletedShow) {
      return sendError(
        res,
        HTTP_STATUS.NOT_FOUND,
        'Show not found'
      );
    }

    sendSuccess(
      res,
      HTTP_STATUS.OK,
      'Show deleted successfully',
      deletedShow
    );
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createShow,
  getAllShows,
  getShowById,
  updateShow,
  deleteShow
};