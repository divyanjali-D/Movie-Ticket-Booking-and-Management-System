const Theatre = require('../models/Theatre.model');
const { sendSuccess, sendError } = require('../utils/response');
const { HTTP_STATUS, MESSAGES } = require('../config/constants');

/**
 * Theatre Controller
 * Handles CRUD operations for theatres (Admin only)
 */

/**
 * Create a new theatre
 * POST /api/admin/theatres
 */
const createTheatre = async (req, res, next) => {
  try {
    const theatreData = req.body;

    // Check if theatre with same name or code already exists
    const existingTheatre = await Theatre.findOne({
      $or: [
        { name: theatreData.name },
        { code: theatreData.code }
      ]
    });
    if (existingTheatre) {
      return sendError(
        res,
        HTTP_STATUS.CONFLICT,
        'Theatre with this name or code already exists'
      );
    }

    // Create new theatre
    const newTheatre = new Theatre(theatreData);
    const savedTheatre = await newTheatre.save();

    sendSuccess(
      res,
      HTTP_STATUS.CREATED,
      'Theatre created successfully',
      savedTheatre
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Get all theatres with pagination
 * GET /api/admin/theatres
 */
const getAllTheatres = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const theatres = await Theatre.find()
      .sort({ name: 1 })
      .skip(skip)
      .limit(limit);

    const totalTheatres = await Theatre.countDocuments();
    const totalPages = Math.ceil(totalTheatres / limit);

    sendSuccess(
      res,
      HTTP_STATUS.OK,
      'Theatres retrieved successfully',
      {
        theatres,
        pagination: {
          currentPage: page,
          totalPages,
          totalTheatres,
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
 * Get theatre by ID
 * GET /api/admin/theatres/:id
 */
const getTheatreById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const theatre = await Theatre.findById(id);
    if (!theatre) {
      return sendError(
        res,
        HTTP_STATUS.NOT_FOUND,
        'Theatre not found'
      );
    }

    sendSuccess(
      res,
      HTTP_STATUS.OK,
      'Theatre retrieved successfully',
      theatre
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Update theatre
 * PUT /api/admin/theatres/:id
 */
const updateTheatre = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // Check if updating name or code and it conflicts
    if (updateData.name || updateData.code) {
      const existingTheatre = await Theatre.findOne({
        $or: [
          updateData.name ? { name: updateData.name } : {},
          updateData.code ? { code: updateData.code } : {}
        ],
        _id: { $ne: id }
      });
      if (existingTheatre) {
        return sendError(
          res,
          HTTP_STATUS.CONFLICT,
          'Theatre with this name or code already exists'
        );
      }
    }

    const updatedTheatre = await Theatre.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!updatedTheatre) {
      return sendError(
        res,
        HTTP_STATUS.NOT_FOUND,
        'Theatre not found'
      );
    }

    sendSuccess(
      res,
      HTTP_STATUS.OK,
      'Theatre updated successfully',
      updatedTheatre
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Delete theatre
 * DELETE /api/admin/theatres/:id
 */
const deleteTheatre = async (req, res, next) => {
  try {
    const { id } = req.params;

    const deletedTheatre = await Theatre.findByIdAndDelete(id);

    if (!deletedTheatre) {
      return sendError(
        res,
        HTTP_STATUS.NOT_FOUND,
        'Theatre not found'
      );
    }

    sendSuccess(
      res,
      HTTP_STATUS.OK,
      'Theatre deleted successfully',
      deletedTheatre
    );
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createTheatre,
  getAllTheatres,
  getTheatreById,
  updateTheatre,
  deleteTheatre
};