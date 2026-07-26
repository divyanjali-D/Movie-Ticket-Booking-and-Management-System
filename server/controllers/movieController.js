const Movie = require('../models/Movie.model');
const { sendSuccess, sendError } = require('../utils/response');
const { HTTP_STATUS, MESSAGES } = require('../config/constants');

/**
 * Movie Controller
 * Handles CRUD operations for movies (Admin only)
 */

/**
 * Create a new movie
 * POST /api/admin/movies
 */
const createMovie = async (req, res, next) => {
  try {
    const movieData = req.body;

    // Check if movie with same title already exists
    const existingMovie = await Movie.findOne({ title: movieData.title });
    if (existingMovie) {
      return sendError(
        res,
        HTTP_STATUS.CONFLICT,
        'Movie with this title already exists'
      );
    }

    // Create new movie
    const newMovie = new Movie(movieData);
    const savedMovie = await newMovie.save();

    sendSuccess(
      res,
      HTTP_STATUS.CREATED,
      'Movie created successfully',
      savedMovie
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Get all movies with pagination
 * GET /api/admin/movies
 */
const getAllMovies = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const movies = await Movie.find()
      .sort({ releaseDate: -1 })
      .skip(skip)
      .limit(limit);

    const totalMovies = await Movie.countDocuments();
    const totalPages = Math.ceil(totalMovies / limit);

    sendSuccess(
      res,
      HTTP_STATUS.OK,
      'Movies retrieved successfully',
      {
        movies,
        pagination: {
          currentPage: page,
          totalPages,
          totalMovies,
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
 * Get movie by ID
 * GET /api/admin/movies/:id
 */
const getMovieById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const movie = await Movie.findById(id);
    if (!movie) {
      return sendError(
        res,
        HTTP_STATUS.NOT_FOUND,
        'Movie not found'
      );
    }

    sendSuccess(
      res,
      HTTP_STATUS.OK,
      'Movie retrieved successfully',
      movie
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Update movie
 * PUT /api/admin/movies/:id
 */
const updateMovie = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // Check if updating title and it conflicts
    if (updateData.title) {
      const existingMovie = await Movie.findOne({
        title: updateData.title,
        _id: { $ne: id }
      });
      if (existingMovie) {
        return sendError(
          res,
          HTTP_STATUS.CONFLICT,
          'Movie with this title already exists'
        );
      }
    }

    const updatedMovie = await Movie.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!updatedMovie) {
      return sendError(
        res,
        HTTP_STATUS.NOT_FOUND,
        'Movie not found'
      );
    }

    sendSuccess(
      res,
      HTTP_STATUS.OK,
      'Movie updated successfully',
      updatedMovie
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Delete movie
 * DELETE /api/admin/movies/:id
 */
const deleteMovie = async (req, res, next) => {
  try {
    const { id } = req.params;

    const deletedMovie = await Movie.findByIdAndDelete(id);

    if (!deletedMovie) {
      return sendError(
        res,
        HTTP_STATUS.NOT_FOUND,
        'Movie not found'
      );
    }

    sendSuccess(
      res,
      HTTP_STATUS.OK,
      'Movie deleted successfully',
      deletedMovie
    );
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createMovie,
  getAllMovies,
  getMovieById,
  updateMovie,
  deleteMovie
};