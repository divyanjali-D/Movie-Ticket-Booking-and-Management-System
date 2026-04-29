# Phase 4: Authentication APIs - User Registration & Login

## Overview
This phase implements user authentication with JWT (JSON Web Tokens), password hashing, role-based access control, and complete middleware setup.

## Files Created

### 1. **Utility Files**

#### `server/utils/tokens.js`
**Purpose:** JWT token generation and verification

**Key Functions:**
- `generateToken(userId, email, role)` - Create JWT token
- `verifyToken(token)` - Verify and decode token
- `decodeToken(token)` - Decode without verification
- `isTokenExpired(token)` - Check if token expired
- `getTokenRemainingTime(token)` - Get remaining time (seconds)
- `refreshToken(oldToken)` - Generate new token from old

**Usage:**
```javascript
const { generateToken, verifyToken } = require('./utils/tokens');

// Generate token
const token = generateToken(userId, email, role);

// Verify token
const decoded = verifyToken(token);
```

#### `server/utils/response.js`
**Purpose:** Standardized API response formatting

**Key Functions:**
- `sendSuccess(res, statusCode, message, data)` - Success response
- `sendError(res, statusCode, message, errors)` - Error response
- `sendValidationError(res, validationErrors)` - Validation error response
- `sendPaginated(res, statusCode, message, data, page, limit, total)` - Paginated response

**Usage:**
```javascript
const { sendSuccess, sendError } = require('./utils/response');

// Send success
sendSuccess(res, 200, 'User created', { id: '123', email: 'user@example.com' });

// Send error
sendError(res, 400, 'Invalid email format');
```

### 2. **Middleware Files**

#### `server/middlewares/auth.js`
**Purpose:** Authentication and authorization middleware

**Key Middleware:**
- `authenticate` - Verify JWT token, attach user to request
- `authorize(roles)` - Check if user has required role
- `isAdmin` - Shorthand for admin-only routes
- `verifyUserOwnership` - Ensure user can only access their data
- `optionalAuth` - Optional authentication if token provided

**Usage:**
```javascript
const { authenticate, authorize, isAdmin } = require('./middlewares/auth');

// Protect route
router.get('/profile', authenticate, controller);

// Admin only
router.delete('/users/:id', authenticate, isAdmin, controller);

// Specific roles
router.post('/admin', authenticate, authorize(['admin', 'staff']), controller);
```

#### `server/middlewares/errorHandler.js`
**Purpose:** Centralized error handling

**Key Functions:**
- `errorHandler(err, req, res, next)` - Global error handler
- `asyncHandler(fn)` - Wrap async functions to catch errors
- `notFound(req, res, next)` - 404 handler

**Features:**
- Mongoose validation error handling
- Duplicate key error handling
- JWT error handling
- Custom error handling
- Environment-aware error messages

#### `server/middlewares/validation.js`
**Purpose:** Input validation using express-validator

**Key Functions:**
- `validateEmail()` - Email format validation
- `validatePassword()` - Password length validation
- `validateName(field)` - Name length validation
- `validatePhone()` - Phone number validation
- `validateObjectId(paramName)` - MongoDB ObjectId validation
- `validatePagination()` - Page/limit validation
- `handleValidationErrors` - Error handler

**Usage:**
```javascript
router.post('/register',
  [
    validateName('firstName'),
    validateEmail(),
    validatePhone(),
    validatePassword(),
    handleValidationErrors
  ],
  controller
);
```

### 3. **Controller File**

#### `server/controllers/authController.js`
**Purpose:** Authentication business logic

**Key Functions:**

##### 1. Register
```javascript
// POST /api/auth/register
const register = async (req, res, next) => {
  // Request body:
  // {
  //   "firstName": "John",
  //   "lastName": "Doe",
  //   "email": "john@example.com",
  //   "phone": "9876543210",
  //   "password": "SecurePass123"
  // }
  
  // Validates input
  // Checks if user exists
  // Hashes password
  // Creates user
  // Returns JWT token
}
```

##### 2. Login
```javascript
// POST /api/auth/login
const login = async (req, res, next) => {
  // Request body:
  // {
  //   "email": "john@example.com",
  //   "password": "SecurePass123"
  // }
  
  // Validates credentials
  // Compares passwords
  // Returns JWT token
  // Updates lastLogin
}
```

##### 3. Get Current User
```javascript
// GET /api/auth/me (Protected)
const getCurrentUser = async (req, res, next) => {
  // Returns authenticated user's profile
  // Requires: Authentication middleware
}
```

##### 4. Update Profile
```javascript
// PUT /api/auth/profile (Protected)
const updateProfile = async (req, res, next) => {
  // Request body: { firstName, lastName, phone, dateOfBirth, gender, address }
  // Updates user profile
  // Requires: Authentication middleware
}
```

##### 5. Change Password
```javascript
// POST /api/auth/change-password (Protected)
const changePassword = async (req, res, next) => {
  // Request body: { currentPassword, newPassword, confirmPassword }
  // Validates current password
  // Updates to new password
  // Requires: Authentication middleware
}
```

##### 6. Logout
```javascript
// POST /api/auth/logout (Protected)
const logout = async (req, res, next) => {
  // Client-side logout (removes token from client)
  // JWT is stateless
  // Requires: Authentication middleware
}
```

### 4. **Routes File**

#### `server/routes/authRoutes.js`
**Purpose:** Authentication API endpoints

**Endpoints:**

| Method | Route | Auth | Purpose |
|--------|-------|------|---------|
| POST | `/api/auth/register` | No | User registration |
| POST | `/api/auth/login` | No | User login |
| GET | `/api/auth/me` | Yes | Get user profile |
| PUT | `/api/auth/profile` | Yes | Update profile |
| POST | `/api/auth/change-password` | Yes | Change password |
| POST | `/api/auth/logout` | Yes | Logout user |
| GET | `/api/auth/verify-email/:token` | No | Verify email (future) |

---

## API Documentation

### 1. **User Registration**

**Endpoint:** `POST /api/auth/register`

**Request Headers:**
```
Content-Type: application/json
```

**Request Body:**
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john.doe@example.com",
  "phone": "9876543210",
  "password": "SecurePassword123"
}
```

**Success Response (201 Created):**
```json
{
  "status": "success",
  "statusCode": 201,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "6650a1c2f8c8d4001f2c3e4e",
      "firstName": "John",
      "lastName": "Doe",
      "email": "john.doe@example.com",
      "phone": "9876543210",
      "role": "user"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  },
  "timestamp": "2024-04-29T10:00:00.000Z"
}
```

**Error Responses:**

**Conflict (409) - Email exists:**
```json
{
  "status": "error",
  "statusCode": 409,
  "message": "User already exists with this email",
  "timestamp": "2024-04-29T10:00:00.000Z"
}
```

**Validation Error (400):**
```json
{
  "status": "error",
  "statusCode": 400,
  "message": "Validation failed",
  "errors": [
    { "field": "email", "message": "Invalid email format" },
    { "field": "password", "message": "Password must be at least 8 characters long" }
  ],
  "timestamp": "2024-04-29T10:00:00.000Z"
}
```

### 2. **User Login**

**Endpoint:** `POST /api/auth/login`

**Request Headers:**
```
Content-Type: application/json
```

**Request Body:**
```json
{
  "email": "john.doe@example.com",
  "password": "SecurePassword123"
}
```

**Success Response (200 OK):**
```json
{
  "status": "success",
  "statusCode": 200,
  "message": "User logged in successfully",
  "data": {
    "user": {
      "id": "6650a1c2f8c8d4001f2c3e4e",
      "firstName": "John",
      "lastName": "Doe",
      "email": "john.doe@example.com",
      "phone": "9876543210",
      "role": "user",
      "isEmailVerified": false
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  },
  "timestamp": "2024-04-29T10:00:00.000Z"
}
```

**Error Response (401) - Invalid credentials:**
```json
{
  "status": "error",
  "statusCode": 401,
  "message": "Invalid email or password",
  "timestamp": "2024-04-29T10:00:00.000Z"
}
```

### 3. **Get Current User Profile**

**Endpoint:** `GET /api/auth/me`

**Request Headers:**
```
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

**Success Response (200 OK):**
```json
{
  "status": "success",
  "statusCode": 200,
  "message": "User profile retrieved",
  "data": {
    "id": "6650a1c2f8c8d4001f2c3e4e",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john.doe@example.com",
    "phone": "9876543210",
    "role": "user",
    "dateOfBirth": null,
    "gender": null,
    "address": {
      "street": "",
      "city": "",
      "state": "",
      "zipCode": ""
    },
    "profilePicture": null,
    "isActive": true,
    "isEmailVerified": false,
    "lastLogin": "2024-04-29T10:00:00.000Z",
    "createdAt": "2024-04-29T09:00:00.000Z"
  },
  "timestamp": "2024-04-29T10:00:00.000Z"
}
```

### 4. **Update User Profile**

**Endpoint:** `PUT /api/auth/profile`

**Request Headers:**
```
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

**Request Body:**
```json
{
  "firstName": "Jonathan",
  "lastName": "Doe",
  "phone": "9876543211",
  "dateOfBirth": "1990-05-15",
  "gender": "Male",
  "address": {
    "street": "123 Main Street",
    "city": "Delhi",
    "state": "Delhi",
    "zipCode": "110001"
  }
}
```

**Success Response (200 OK):**
```json
{
  "status": "success",
  "statusCode": 200,
  "message": "Profile updated successfully",
  "data": {
    "id": "6650a1c2f8c8d4001f2c3e4e",
    "firstName": "Jonathan",
    "lastName": "Doe",
    "email": "john.doe@example.com",
    "phone": "9876543211",
    "dateOfBirth": "1990-05-15",
    "gender": "Male",
    "address": {
      "street": "123 Main Street",
      "city": "Delhi",
      "state": "Delhi",
      "zipCode": "110001"
    }
  },
  "timestamp": "2024-04-29T10:00:00.000Z"
}
```

### 5. **Change Password**

**Endpoint:** `POST /api/auth/change-password`

**Request Headers:**
```
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

**Request Body:**
```json
{
  "currentPassword": "SecurePassword123",
  "newPassword": "NewSecurePassword456",
  "confirmPassword": "NewSecurePassword456"
}
```

**Success Response (200 OK):**
```json
{
  "status": "success",
  "statusCode": 200,
  "message": "Password changed successfully",
  "timestamp": "2024-04-29T10:00:00.000Z"
}
```

**Error Response (401) - Wrong current password:**
```json
{
  "status": "error",
  "statusCode": 401,
  "message": "Current password is incorrect",
  "timestamp": "2024-04-29T10:00:00.000Z"
}
```

### 6. **Logout**

**Endpoint:** `POST /api/auth/logout`

**Request Headers:**
```
Authorization: Bearer <JWT_TOKEN>
```

**Success Response (200 OK):**
```json
{
  "status": "success",
  "statusCode": 200,
  "message": "Logged out successfully",
  "timestamp": "2024-04-29T10:00:00.000Z"
}
```

---

## Testing with Postman

### Setup a Postman Collection

1. **Create New Collection: "Movie Booking API"**

2. **Add Environment Variable:**
   - Variable name: `jwt_token`
   - Initial value: (leave empty)

3. **Create Requests:**

#### Request 1: Register User
```
POST http://localhost:5000/api/auth/register
Content-Type: application/json

{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "phone": "9876543210",
  "password": "SecurePass123"
}
```

In **Tests tab**, save token:
```javascript
if (pm.response.code === 201) {
  pm.environment.set("jwt_token", pm.response.json().data.token);
}
```

#### Request 2: Login User
```
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "SecurePass123"
}
```

In **Tests tab**:
```javascript
if (pm.response.code === 200) {
  pm.environment.set("jwt_token", pm.response.json().data.token);
}
```

#### Request 3: Get Current User
```
GET http://localhost:5000/api/auth/me
Authorization: Bearer {{jwt_token}}
```

#### Request 4: Update Profile
```
PUT http://localhost:5000/api/auth/profile
Authorization: Bearer {{jwt_token}}
Content-Type: application/json

{
  "firstName": "Jonathan",
  "phone": "9876543211"
}
```

#### Request 5: Change Password
```
POST http://localhost:5000/api/auth/change-password
Authorization: Bearer {{jwt_token}}
Content-Type: application/json

{
  "currentPassword": "SecurePass123",
  "newPassword": "NewSecurePass456",
  "confirmPassword": "NewSecurePass456"
}
```

#### Request 6: Logout
```
POST http://localhost:5000/api/auth/logout
Authorization: Bearer {{jwt_token}}
```

---

## Token Structure

JWT tokens are structured as: `header.payload.signature`

**Decoded Payload Example:**
```json
{
  "id": "6650a1c2f8c8d4001f2c3e4e",
  "email": "john@example.com",
  "role": "user",
  "iat": 1682769600,
  "exp": 1683374400
}
```

**Token Expiration:**
- Default: 7 days
- Configurable via `JWT_EXPIRE` environment variable

---

## Authentication Flow

```
1. User registers or logs in
   ↓
2. Server validates credentials
   ↓
3. Server generates JWT token
   ↓
4. Client stores token (localStorage/sessionStorage)
   ↓
5. Client includes token in Authorization header for protected routes
   ↓
6. Server verifies token via authenticate middleware
   ↓
7. Server attaches user data to request object
   ↓
8. Controller processes request with user context
```

---

## Security Features Implemented

✅ **Password Hashing**
- Bcrypt with salt rounds (10)
- Automatic hashing before save
- Never transmitted in responses

✅ **JWT Security**
- HS256 algorithm
- Configurable expiration
- Token verification on each request
- Payload contains minimal data

✅ **Input Validation**
- Email format validation
- Password minimum length check
- Phone number format validation
- Name length constraints

✅ **Authorization**
- Role-based access control (RBAC)
- User ownership verification
- Admin-only routes
- Route-level middleware

✅ **Error Handling**
- Validation error details
- Generic error messages (production)
- Detailed errors (development)
- Proper HTTP status codes

---

## Common Error Codes

| Status | Meaning | Example |
|--------|---------|---------|
| 400 | Bad Request | Invalid email format |
| 401 | Unauthorized | Invalid credentials, expired token |
| 403 | Forbidden | Insufficient permissions |
| 404 | Not Found | User not found |
| 409 | Conflict | Email/phone already exists |
| 500 | Server Error | Database error |

---

## Environment Variables

Create `.env` file in `/server`:
```
# Database
MONGODB_URI=mongodb://localhost:27017/movie_booking_db

# Server
PORT=5000
NODE_ENV=development

# JWT
JWT_SECRET=your_super_secret_jwt_key_2024
JWT_EXPIRE=7d

# Email (for future use)
ADMIN_EMAIL=admin@moviebooking.com

# Payment (for future use)
RAZORPAY_KEY_ID=your_key
RAZORPAY_KEY_SECRET=your_secret
```

---

## Running & Testing Phase 4

### Step 1: Start MongoDB
```bash
mongod
```

### Step 2: Start Backend Server
```bash
cd server
npm install  # If not already installed
npm run dev
```

Expected Output:
```
╔════════════════════════════════════════╗
║   🎬 MOVIE BOOKING SYSTEM - STARTED   ║
╚════════════════════════════════════════╝

✅ MongoDB Connected Successfully
📌 Environment: development
🌐 Server URL: http://localhost:5000
```

### Step 3: Test Endpoints

#### Using cURL:

**Register:**
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "phone": "9876543210",
    "password": "SecurePass123"
  }'
```

**Login:**
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "SecurePass123"
  }'
```

**Get Profile (replace TOKEN):**
```bash
curl -X GET http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer TOKEN"
```

#### Using Postman:
1. Import the collection from the "Testing with Postman" section above
2. Run requests in sequence
3. Token auto-saves after register/login

---

## Data Validation Rules

### User Registration
- **firstName/lastName:** 2-50 characters, required
- **email:** Valid format, unique, required
- **phone:** 10 digits, unique, required
- **password:** Min 8 characters, required

### Login
- **email:** Valid format, required
- **password:** Min 8 characters, required

### Profile Update
- **firstName/lastName:** 2-50 characters (optional)
- **phone:** 10 digits, unique (optional)
- **dateOfBirth:** Valid date (optional)
- **gender:** Male/Female/Other (optional)
- **address:** Nested object with optional fields

---

## Best Practices

✅ **Client-Side:**
- Store token in secure storage (not global variables)
- Include token in every protected request
- Refresh token before expiration
- Clear token on logout

✅ **Server-Side:**
- Validate all inputs
- Never expose sensitive data
- Use HTTPS in production
- Rotate JWT_SECRET periodically
- Monitor failed login attempts

✅ **API Usage:**
- Implement rate limiting (next phases)
- Log authentication events
- Add two-factor authentication (future)
- Monitor for suspicious activity

---

## Next Phase (Phase 5)

In Phase 5, we'll create CRUD APIs for:
- Movies (Create, Read, Update, Delete)
- Theatres (CRUD operations)
- Screens (CRUD operations)
- Shows (CRUD operations)

All protected by authentication and role-based authorization.

---

## Summary

✅ **Phase 4 Complete:**
- User registration with password hashing
- User login with JWT token generation
- Protected routes with authentication middleware
- Role-based authorization
- Profile management (view, update)
- Password change functionality
- Complete error handling
- Input validation
- Standardized response format
- 7 authentication endpoints

**Files Created:**
- ✅ `server/utils/tokens.js` - JWT management
- ✅ `server/utils/response.js` - Response formatting
- ✅ `server/middlewares/auth.js` - Auth middleware
- ✅ `server/middlewares/errorHandler.js` - Error handling
- ✅ `server/middlewares/validation.js` - Input validation
- ✅ `server/controllers/authController.js` - Auth logic
- ✅ `server/routes/authRoutes.js` - Auth routes
- ✅ `server/server.js` - Updated with auth routes

**API Endpoints Ready:**
- POST /api/auth/register
- POST /api/auth/login
- GET /api/auth/me
- PUT /api/auth/profile
- POST /api/auth/change-password
- POST /api/auth/logout
- GET /api/auth/verify-email/:token (placeholder)

**Security Implemented:**
- ✅ Password hashing with bcrypt
- ✅ JWT authentication
- ✅ Role-based authorization
- ✅ Input validation
- ✅ Error handling
- ✅ User ownership verification

Ready for Phase 5 - CRUD APIs!
