# Project Structure Documentation

## Overview
This document explains the folder structure and purpose of each directory in the Movie Ticket Booking System.

## Server-side Structure (`/server`)

### `/config`
**Purpose:** Database and external service configurations
- Database connection setup
- Environment configuration loader

**Files:** `db.js`, `constants.js`

### `/models`
**Purpose:** Mongoose schema definitions
- User Model
- Movie Model
- Theatre Model
- Screen Model
- Show Model
- Booking Model
- Payment Model
- Seat Model

**Naming Convention:** `*.model.js` or `*.schema.js`

### `/controllers`
**Purpose:** Business logic and request handlers
- Separate controller for each resource (Auth, Movie, Theatre, etc.)
- Handle request/response
- Call services for complex operations

**Naming Convention:** `*Controller.js`

### `/routes`
**Purpose:** API endpoint definitions
- Define routes and associate with controllers
- Separate route file for each resource

**Naming Convention:** `*Routes.js`

### `/middlewares`
**Purpose:** Custom middleware functions
- Authentication middleware
- Authorization middleware
- Error handling middleware
- Validation middleware

**Files:** `auth.js`, `errorHandler.js`, `validation.js`

### `/services`
**Purpose:** Business logic and database operations
- Seat locking logic
- Booking confirmation logic
- Payment processing
- Complex queries

**Naming Convention:** `*Service.js`

### `/utils`
**Purpose:** Utility and helper functions
- JWT token generation
- Password hashing
- Email/notification helpers
- Common response formatter

**Files:** `tokens.js`, `password.js`, `response.js`

### Root Files
- `server.js` - Main entry point for the server
- `package.json` - Project dependencies
- `.env` - Environment variables (not tracked in git)
- `.env.example` - Example environment variables

---

## Client-side Structure (`/client`)

### `/public`
**Purpose:** Static assets served to the browser
- `index.html` - Main HTML file
- Favicon
- Manifest file
- Static images/assets

### `/src/components`
**Purpose:** Reusable React components
- Navbar
- MovieCard
- SeatSelector
- BookingCard
- AdminNav
- etc.

**Naming Convention:** `ComponentName.jsx`

### `/src/pages`
**Purpose:** Full-page components
- HomePage
- MoviesPage
- ShowDetailsPage
- SeatSelectionPage
- CheckoutPage
- BookingHistoryPage
- LoginPage
- RegisterPage
- AdminDashboard
- etc.

**Naming Convention:** `PageName.jsx`

### `/src/services`
**Purpose:** API integration layer
- `api.js` - Axios instance with base configuration
- `authService.js` - Authentication API calls
- `movieService.js` - Movie API calls
- `bookingService.js` - Booking API calls
- etc.

**Naming Convention:** `*Service.js`

### `/src/context`
**Purpose:** React Context for global state management
- AuthContext (user authentication state)
- BookingContext (booking state)
- etc.

**Files:** `*.context.js`

### `/src/styles`
**Purpose:** CSS stylesheets
- Global styles
- Component-specific styles
- Responsive design styles

**Files:** `*.css`

### Root Files
- `App.js` - Main App component with routing
- `index.js` - React DOM render entry point
- `package.json` - Project dependencies
- `.env` - Environment variables (not tracked in git)
- `.env.example` - Example environment variables

---

## Key Files Across Phases

| Phase | Key Files Created |
|-------|------------------|
| 1 | Folder structure, package.json, .env files |
| 2 | server.js, config/db.js |
| 3 | models/*.model.js |
| 4 | controllers/authController.js, routes/authRoutes.js |
| 5 | controllers/*Controller.js, routes/*Routes.js |
| 6 | services/bookingService.js, seat locking logic |
| 7 | Payment integration controllers |
| 8 | React components and pages |
| 9 | Admin dashboard components |
| 10 | Testing files, deployment config |

---

## File Naming Conventions

### Backend
- Models: `User.model.js`, `Movie.model.js`
- Controllers: `authController.js`, `movieController.js`
- Routes: `authRoutes.js`, `movieRoutes.js`
- Services: `bookingService.js`, `paymentService.js`
- Middlewares: `auth.js`, `errorHandler.js`

### Frontend
- Components: `Navbar.jsx`, `MovieCard.jsx` (PascalCase)
- Pages: `HomePage.jsx`, `AdminDashboard.jsx` (PascalCase)
- Services: `authService.js`, `bookingService.js` (camelCase)
- Context: `AuthContext.js`, `BookingContext.js` (PascalCase)

---

## Common Dependencies

### Backend
- **express** - Web framework
- **mongoose** - MongoDB ODM
- **dotenv** - Environment variable loader
- **jsonwebtoken** - JWT authentication
- **bcryptjs** - Password hashing
- **cors** - Cross-origin resource sharing
- **express-validator** - Input validation

### Frontend
- **react** - UI library
- **react-router-dom** - Routing
- **axios** - HTTP client
- **react-scripts** - React build tools

---

## How to Navigate

1. Start with `/server/server.js` to understand backend entry point
2. Check `/server/config/db.js` for database setup
3. Review `/server/models` to understand data structure
4. Check `/server/routes` for available API endpoints
5. Review `/client/App.js` for frontend routing
6. Check `/client/src/pages` for available pages
7. Refer to `/client/src/services` for API integration

---

## Important Notes

- Always keep `.env` files local - never commit to git
- Use `.env.example` as template for new environment variables
- Maintain consistent naming conventions throughout
- Keep components small and focused on single responsibility
- USE proper error handling and logging
