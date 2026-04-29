# Phase 2: Backend Setup & MongoDB Connection

## Overview
This phase sets up the Express server, configures MongoDB connection, and establishes the basic backend infrastructure.

## Files Created

### 1. **server/server.js**
- **Purpose:** Main entry point for the backend server
- **Key Features:**
  - Loads environment variables using dotenv
  - Initializes Express application
  - Configures CORS middleware for frontend communication
  - Sets up body parser for JSON requests
  - Connects to MongoDB database
  - Provides health check endpoints
  - Implements error handling
  - Listens on PORT 5000

**Key Endpoints:**
- `GET /` - Server status check
- `GET /api/health` - Detailed health check (server + database status)

### 2. **server/config/db.js**
- **Purpose:** Database connection configuration
- **Key Features:**
  - `connectDB()` - Connects to MongoDB using Mongoose
  - `disconnectDB()` - Disconnects from MongoDB
  - Handles connection errors gracefully
  - Logs database connection information
  - Exits process if connection fails

### 3. **server/config/constants.js**
- **Purpose:** Centralized constants for the entire application
- **Contents:**
  - HTTP Status Codes
  - User Roles
  - Booking Status
  - Seat Status
  - Error Messages
  - And more...

### 4. **server/.env**
- **Purpose:** Environment variables configuration
- **Variables:**
  - `MONGODB_URI` - Database connection string
  - `PORT` - Server port number
  - `NODE_ENV` - Environment (development/production)
  - `JWT_SECRET` - JWT signing secret
  - `JWT_EXPIRE` - JWT token expiration time

## Installation Instructions

### Step 1: Install Dependencies

```bash
cd server
npm install
```

**Expected Output:**
```
added XX packages, audited YY packages in Xs
```

### Step 2: Verify .env File

The `.env` file is already created. Verify it contains:
```
MONGODB_URI=mongodb://localhost:27017/movie_booking_db
PORT=5000
NODE_ENV=development
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production_2024
JWT_EXPIRE=7d
```

## How to Run

### Prerequisites:
1. **Node.js installed** - Check: `node --version`
2. **MongoDB running locally** OR **MongoDB Atlas connection string**

### Option A: Using Local MongoDB

**Step 1: Start MongoDB (if not running)**

**Windows:**
```bash
# If MongoDB is installed
mongod

# Or if MongoDB is in Program Files
"C:\Program Files\MongoDB\Server\7.0\bin\mongod.exe"
```

**Mac/Linux:**
```bash
brew services start mongodb-community
# Or
mongod
```

**Step 2: Start the Server**

```bash
cd server
npm run dev
```

### Option B: Using MongoDB Atlas (Cloud)

**Step 1: Update .env**

Replace the `MONGODB_URI` with your MongoDB Atlas connection string:
```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/movie_booking_db?retryWrites=true&w=majority
```

**Step 2: Start the Server**

```bash
cd server
npm run dev
```

## Testing Phase 2

### Manual Testing with Postman or Browser

#### 1. **Server Status Check**

**Request:**
```
GET http://localhost:5000/
```

**Expected Response:**
```json
{
  "message": "✅ Movie Ticket Booking Server is Running",
  "status": "success",
  "timestamp": "2024-04-29T10:30:45.123Z",
  "version": "1.0.0"
}
```

#### 2. **Health Check (with DB status)**

**Request:**
```
GET http://localhost:5000/api/health
```

**Expected Response (MongoDB Connected):**
```json
{
  "message": "✅ Server is Healthy",
  "status": "success",
  "server": "running",
  "database": "Connected",
  "memory": {
    "rss": 45678924,
    "heapTotal": 23456789,
    "heapUsed": 12345678,
    "external": 123456,
    "arrayBuffers": 654321
  },
  "uptime": 123.456,
  "timestamp": "2024-04-29T10:30:45.123Z"
}
```

### Testing with cURL

```bash
# Test server status
curl -X GET http://localhost:5000/

# Test health check
curl -X GET http://localhost:5000/api/health
```

### Expected Terminal Output

When server starts successfully:
```
╔════════════════════════════════════════╗
║   🎬 MOVIE BOOKING SYSTEM - STARTED   ║
╚════════════════════════════════════════╝

✅ MongoDB Connected Successfully
📍 Database Host: localhost
💾 Database Name: movie_booking_db

📌 Environment: development
🌐 Server URL: http://localhost:5000
🔗 API Endpoint: http://localhost:5000/api
💓 Health Check: http://localhost:5000/api/health
📅 Server Started: 4/29/2024, 10:30:45 AM

✅ Server is ready to accept requests!
Press Ctrl+C to stop the server.
```

## Troubleshooting

### Issue: "MongoDB Connection Error"

**Solution:**
- Ensure MongoDB is running: `mongostat` (if installed)
- If using local: Start with `mongod`
- If using Atlas: Check connection string in .env
- Check firewall settings

### Issue: "Cannot find module 'dotenv'"

**Solution:**
```bash
npm install
```

### Issue: "EADDRINUSE: address already in use :::5000"

**Solution:**
```bash
# Kill process using port 5000
# Windows:
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Mac/Linux:
lsof -i :5000
kill -9 <PID>
```

### Issue: "MONGODB_URI is not defined"

**Solution:**
- Ensure `.env` file exists in `/server` directory
- Check that you're running from the `/server` directory
- Restart the server

## Database Connection Flow

```
1. Node.js starts
2. Loads .env variables (dotenv)
3. Initializes Express app
4. Sets up middleware (CORS, body parser)
5. Calls connectDB() function
6. Mongoose connects to MongoDB
7. Returns success/error message
8. Starts listening on PORT 5000
9. Server ready to accept requests
```

## Environment Variables Explained

| Variable | Purpose | Example |
|----------|---------|---------|
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/movie_booking_db` |
| `PORT` | Server port number | `5000` |
| `NODE_ENV` | Environment type | `development` or `production` |
| `JWT_SECRET` | Secret key for JWT signing | `super_secret_key_123` |
| `JWT_EXPIRE` | JWT token expiration | `7d` (7 days) |

## Project Structure After Phase 2

```
server/
├── config/
│   ├── db.js               ✅ Database connection
│   └── constants.js        ✅ Constants
├── models/                 (Coming in Phase 3)
├── controllers/            (Coming in Phase 3)
├── routes/                 (Coming in Phase 3)
├── middlewares/            (Coming in Phase 3)
├── services/               (Coming in Phase 3)
├── utils/                  (Coming in Phase 3)
├── server.js               ✅ Main server file
├── package.json            ✅ Dependencies
├── .env                    ✅ Local config
├── .env.example            ✅ Config template
└── node_modules/           (After npm install)
```

## What's Different Between Development and Production?

| Aspect | Development | Production |
|--------|-------------|-------------|
| `NODE_ENV` | development | production |
| CORS Origin | http://localhost:3000 | https://yourdomain.com |
| Database | Local MongoDB | MongoDB Atlas |
| Logging | Detailed | Limited |
| Error Details | Shown to client | Hidden from client |

## Next Steps (Phase 3)

Ready to continue? In Phase 3, we'll create:
- **User Model** - Store user information
- **Movie Model** - Store movie details
- **Theatre Model** - Store theatre information
- **Screen Model** - Store screen/hall details
- **Show Model** - Store show timings
- **Booking Model** - Store ticket bookings
- **Payment Model** - Store payment records

These models will define the database schema and structure for our application.

---

## Quick Reference Commands

```bash
# Start development server
npm run dev

# Start production server
npm start

# Check server logs
node server.js

# Stop server
Ctrl + C
```

---

## Summary

✅ **Phase 2 Complete:**
- Express server configured
- MongoDB connection established
- Basic middleware setup
- Health check endpoints
- Error handling implemented
- Ready for Phase 3 (Mongoose Models)
