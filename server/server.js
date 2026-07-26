// ============================================
// Movie Ticket Booking System - Main Server File
// ============================================

// Load environment variables from .env file
require('dotenv').config();

// Import required dependencies
const express = require('express');
const cors = require('cors');
const { connectDB } = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const movieRoutes = require('./routes/movieRoutes');
const theatreRoutes = require('./routes/theatreRoutes');
const screenRoutes = require('./routes/screenRoutes');
const showRoutes = require('./routes/showRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const { errorHandler, notFound } = require('./middlewares/errorHandler');

// Initialize Express application
const app = express();

// ============================================
// MIDDLEWARE SETUP
// ============================================

// CORS Middleware - Allow requests from frontend
app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? 'https://yourdomain.com'  // Production domain
    : 'http://localhost:3000',   // Development domain
  credentials: true
}));

// Body Parser Middleware - Parse JSON and URL-encoded data
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// ============================================
// BASIC ROUTES (For Testing)
// ============================================

/**
 * Health Check Endpoint
 * GET /
 * Returns server status
 */
app.get('/', (req, res) => {
  res.status(200).json({
    message: '✅ Movie Ticket Booking Server is Running',
    status: 'success',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

/**
 * Health Check Endpoint
 * GET /api/health
 * Returns server and database status
 */
app.get('/api/health', (req, res) => {
  const dbStatus = require('mongoose').connection.readyState;
  const dbStatusText = dbStatus === 1 ? 'Connected' : 'Disconnected';
  
  res.status(200).json({
    message: '✅ Server is Healthy',
    status: 'success',
    server: 'running',
    database: dbStatusText,
    memory: process.memoryUsage(),
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});

// ============================================
// API ROUTES
// ============================================

/**
 * Authentication Routes
 * Base URL: /api/auth
 */
app.use('/api/auth', authRoutes);

/**
 * Admin Movie Routes
 * Base URL: /api/admin/movies
 */
app.use('/api/admin/movies', movieRoutes);

/**
 * Admin Theatre Routes
 * Base URL: /api/admin/theatres
 */
app.use('/api/admin/theatres', theatreRoutes);

/**
 * Admin Screen Routes
 * Base URL: /api/admin/screens
 */
app.use('/api/admin/screens', screenRoutes);

/**
 * Admin Show Routes
 * Base URL: /api/admin/shows
 */
app.use('/api/admin/shows', showRoutes);

/**
 * Booking Routes
 * Base URL: /api
 */
app.use('/api', bookingRoutes);

// ============================================
// 404 HANDLER (Route Not Found)
// ============================================

app.use(notFound);

// ============================================
// ERROR HANDLING MIDDLEWARE
// ============================================

app.use(errorHandler);

// ============================================
// DATABASE CONNECTION & SERVER START
// ============================================

const PORT = process.env.PORT || 5000;
const NODE_ENV = process.env.NODE_ENV || 'development';

/**
 * Start Server Function
 * Connects to database and starts Express server
 */
const startServer = async () => {
  try {
    // Connect to MongoDB
    await connectDB();

    // Start Express server
    app.listen(PORT, () => {
      console.log('\n╔════════════════════════════════════════╗');
      console.log('║   🎬 MOVIE BOOKING SYSTEM - STARTED   ║');
      console.log('╚════════════════════════════════════════╝\n');

      console.log(`📌 Environment: ${NODE_ENV}`);
      console.log(`🌐 Server URL: http://localhost:${PORT}`);
      console.log(`🔗 API Endpoint: http://localhost:${PORT}/api`);
      console.log(`💓 Health Check: http://localhost:${PORT}/api/health`);
      console.log(`📅 Server Started: ${new Date().toLocaleString()}\n`);

      console.log('✅ Server is ready to accept requests!');
      console.log('Press Ctrl+C to stop the server.\n');
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error.message);
    process.exit(1);
  }
};

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught Exception:', error.message);
  process.exit(1);
});

// Start the server
startServer();

// Export app for testing purposes
module.exports = app;
