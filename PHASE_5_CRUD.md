# Phase 5: CRUD APIs for Movies, Theatres, Screens, and Shows

## Overview
This phase implements complete CRUD (Create, Read, Update, Delete) operations for the core entities of the movie booking system. All endpoints are protected and require admin authentication.

## Features Implemented

### 1. Movie Management
- **Create Movie**: Add new movies with all details (title, description, genre, etc.)
- **List Movies**: Get paginated list of all movies
- **Get Movie**: Retrieve specific movie details
- **Update Movie**: Modify movie information
- **Delete Movie**: Remove movies from the system

### 2. Theatre Management
- **Create Theatre**: Add new cinemas with location and contact details
- **List Theatres**: Get paginated list of all theatres
- **Get Theatre**: Retrieve specific theatre details
- **Update Theatre**: Modify theatre information
- **Delete Theatre**: Remove theatres from the system

### 3. Screen Management
- **Create Screen**: Add screens to theatres with seating layout
- **List Screens**: Get paginated list of all screens with theatre info
- **Get Screen**: Retrieve specific screen details
- **Update Screen**: Modify screen information
- **Delete Screen**: Remove screens from theatres

### 4. Show Management
- **Create Show**: Schedule movie shows with conflict checking
- **List Shows**: Get paginated list of all shows with movie/screen details
- **Get Show**: Retrieve specific show details
- **Update Show**: Modify show timings with conflict validation
- **Delete Show**: Remove shows from schedule

## API Endpoints

### Movies
```
POST   /api/admin/movies     - Create movie
GET    /api/admin/movies     - List movies (paginated)
GET    /api/admin/movies/:id - Get movie by ID
PUT    /api/admin/movies/:id - Update movie
DELETE /api/admin/movies/:id - Delete movie
```

### Theatres
```
POST   /api/admin/theatres     - Create theatre
GET    /api/admin/theatres     - List theatres (paginated)
GET    /api/admin/theatres/:id - Get theatre by ID
PUT    /api/admin/theatres/:id - Update theatre
DELETE /api/admin/theatres/:id - Delete theatre
```

### Screens
```
POST   /api/admin/screens     - Create screen
GET    /api/admin/screens     - List screens (paginated)
GET    /api/admin/screens/:id - Get screen by ID
PUT    /api/admin/screens/:id - Update screen
DELETE /api/admin/screens/:id - Delete screen
```

### Shows
```
POST   /api/admin/shows     - Create show
GET    /api/admin/shows     - List shows (paginated)
GET    /api/admin/shows/:id - Get show by ID
PUT    /api/admin/shows/:id - Update show
DELETE /api/admin/shows/:id - Delete show
```

## Authentication & Authorization
- All endpoints require JWT authentication
- Admin role authorization required
- Include `Authorization: Bearer <token>` header

## Request/Response Format

### Success Response
```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": { ... },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error description",
  "error": "Error details",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### Validation Error Response
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "title",
      "message": "Title is required"
    }
  ],
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## Sample Requests

### Create Movie
```bash
curl -X POST http://localhost:5000/api/admin/movies \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "title": "Inception",
    "description": "A mind-bending thriller about dream invasion",
    "releaseDate": "2010-07-16",
    "duration": 148,
    "genre": ["SciFi", "Thriller"],
    "language": "English",
    "rating": 8.8
  }'
```

### Create Theatre
```bash
curl -X POST http://localhost:5000/api/admin/theatres \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "name": "PVR Cinemas",
    "code": "PVR001",
    "description": "Premium multiplex cinema",
    "address": {
      "street": "123 Main Street",
      "city": "Mumbai",
      "state": "Maharashtra",
      "zipCode": "400001"
    },
    "contact": {
      "phone": "9876543210",
      "email": "info@pvr.com"
    },
    "totalScreens": 5
  }'
```

### Create Screen
```bash
curl -X POST http://localhost:5000/api/admin/screens \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "screenNumber": 1,
    "screenName": "Screen 1",
    "theatre": "60f1b2b3c4d5e6f7g8h9i0j1",
    "screenType": "IMAX",
    "totalSeats": 250,
    "seatingLayout": {
      "rows": 15,
      "columns": 20
    }
  }'
```

### Create Show
```bash
curl -X POST http://localhost:5000/api/admin/shows \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "movie": "60f1b2b3c4d5e6f7g8h9i0j2",
    "screen": "60f1b2b3c4d5e6f7g8h9i0j1",
    "theatre": "60f1b2b3c4d5e6f7g8h9i0j3",
    "showDate": "2024-01-15",
    "startTime": "14:00",
    "endTime": "16:30",
    "ticketPrice": 250.00
  }'
```

## Pagination
All list endpoints support pagination:
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 10, max: 100)

Example: `GET /api/admin/movies?page=2&limit=20`

## Validation Rules

### Movie Validation
- Title: 1-200 characters, required, unique
- Description: 10-5000 characters, required
- Release Date: Valid ISO date, required
- Duration: 30-600 minutes, required
- Genre: Array of valid genres, required

### Theatre Validation
- Name: 2-100 characters, required, unique
- Code: 3-10 uppercase alphanumeric, required, unique
- Address fields: Required
- Phone: 10 digits, required

### Screen Validation
- Screen Number: Positive integer, unique per theatre
- Screen Name: 2-50 characters, required
- Theatre: Valid ObjectId, required
- Total Seats: 50-500, required

### Show Validation
- Movie/Screen/Theatre: Valid ObjectIds, required
- Show Date: Valid ISO date, required
- Start/End Time: HH:MM format, required
- Ticket Price: Positive number, required
- Conflict checking: No overlapping shows in same screen

## Testing Instructions

1. **Start the server**:
   ```bash
   npm start
   ```

2. **Get admin token** (login as admin user)

3. **Test Movie CRUD**:
   - Create movie with valid data
   - List movies with pagination
   - Get specific movie by ID
   - Update movie details
   - Delete movie

4. **Test Theatre CRUD**:
   - Create theatre with address/contact
   - List theatres
   - Update theatre info
   - Delete theatre

5. **Test Screen CRUD**:
   - Create screen for existing theatre
   - List screens with theatre population
   - Update screen details
   - Delete screen

6. **Test Show CRUD**:
   - Create show with valid movie/screen/theatre
   - Test conflict prevention
   - List shows with population
   - Update show timing
   - Delete show

## Next Steps
Phase 6 will implement seat selection, locking, and booking APIs for users.