const express = require('express');
const router = express.Router();

const bookings = [];

router.get('/movies', (req, res) => {
  const movies = [
    {
      id: 1,
      title: 'Neon Skyline',
      genre: 'Sci-Fi',
      description: 'A daring heist across a glowing future city.',
      showtime: '7:00 PM',
      price: 14,
    },
    {
      id: 2,
      title: 'Golden Harbor',
      genre: 'Drama',
      description: 'A heartfelt story of family and second chances.',
      showtime: '9:15 PM',
      price: 12,
    },
    {
      id: 3,
      title: 'Midnight Circuit',
      genre: 'Action',
      description: 'A high-speed pursuit through a city of secrets.',
      showtime: '6:30 PM',
      price: 16,
    },
  ];

  res.json({ movies });
});

router.post('/bookings', (req, res) => {
  const { movieId, movieTitle, customerName, email, seats } = req.body;

  if (!movieId || !customerName || !email || !seats) {
    return res.status(400).json({ message: 'Please provide all booking details.' });
  }

  const booking = {
    id: `BK-${Date.now()}`,
    movieId,
    movieTitle,
    customerName,
    email,
    seats,
    createdAt: new Date().toISOString(),
  };

  bookings.push(booking);

  res.status(201).json({ message: 'Booking confirmed successfully.', booking });
});

module.exports = router;
