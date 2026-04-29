/**
 * Models Index File
 * Export all Mongoose models for easy access across the application
 */

const User = require('./User.model');
const Movie = require('./Movie.model');
const Theatre = require('./Theatre.model');
const Screen = require('./Screen.model');
const Show = require('./Show.model');
const Booking = require('./Booking.model');
const Payment = require('./Payment.model');
const Seat = require('./Seat.model');

module.exports = {
  User,
  Movie,
  Theatre,
  Screen,
  Show,
  Booking,
  Payment,
  Seat
};
