# Phase 3: Mongoose Models - Database Schema Design

## Overview
This phase defines all MongoDB database models using Mongoose ODM. Each model represents a collection in MongoDB with validation rules, indexes, and helper methods.

## Models Created

### 1. **User Model** (`User.model.js`)
**Purpose:** Store user account information and authentication

**Key Fields:**
- Personal Info: firstName, lastName, email, phone, dateOfBirth, gender
- Authentication: password (hashed), isEmailVerified, isActive
- Role & Permissions: role (user/admin/staff)
- Profile: profilePicture, address, preferredLanguage
- Audit: createdAt, updatedAt, lastLogin, passwordChangedAt

**Key Methods:**
- `comparePassword()` - Verify password during login
- `updateLastLogin()` - Update last login timestamp
- `toJSON()` - Return user data without sensitive fields

**Static Methods:**
- `findByEmail()` - Find user by email
- `userExists()` - Check if email already registered

**Middleware:**
- Auto-hash password before saving
- Update timestamps on save

**Indexes:**
- email (unique), phone (unique), role

**Sample Document:**
```json
{
  "_id": "ObjectId",
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "phone": "9876543210",
  "password": "$2a$10$...",
  "role": "user",
  "isActive": true,
  "isEmailVerified": false,
  "createdAt": "2024-04-29T10:00:00Z",
  "updatedAt": "2024-04-29T10:00:00Z"
}
```

---

### 2. **Movie Model** (`Movie.model.js`)
**Purpose:** Store movie information, cast, crew, and metadata

**Key Fields:**
- Basic: title, description, releaseDate, duration
- Details: genre[], language[], rating (G/PG/PG-13/R/NC-17), imdbRating
- Cast & Crew: director, producers[], cast[]
- Media: posterImage, bannerImage, trailerUrl
- Status: isActive, comingSoon

**Key Methods:**
- `isCurrentlyShowing()` - Check if movie is showing
- `getFormattedDuration()` - Return duration as "2h 30m"
- `getGenreString()` - Join genres as comma-separated
- `getCastString()` - Join cast as comma-separated

**Static Methods:**
- `findNowShowing()` - Get currently showing movies
- `findComingSoon()` - Get upcoming movies
- `searchByTitle(term)` - Search movies
- `filterByGenre(genre)` - Filter by genre
- `filterByLanguage(language)` - Filter by language

**Indexes:**
- title (unique), releaseDate, isActive, genre[], language[]

**Sample Document:**
```json
{
  "_id": "ObjectId",
  "title": "Inception",
  "description": "A skilled thief who steals corporate secrets...",
  "releaseDate": "2024-05-15T00:00:00Z",
  "duration": 148,
  "genre": ["SciFi", "Thriller", "Action"],
  "language": ["English", "Hindi"],
  "rating": "PG-13",
  "imdbRating": 8.8,
  "director": "Christopher Nolan",
  "cast": ["Leonardo DiCaprio", "Marion Cotillard"],
  "posterImage": "https://example.com/poster.jpg",
  "isActive": true,
  "comingSoon": false,
  "createdAt": "2024-04-29T10:00:00Z"
}
```

---

### 3. **Theatre Model** (`Theatre.model.js`)
**Purpose:** Store cinema/theatre information, location, contact, amenities

**Key Fields:**
- Basic: name, code (unique), description
- Address: street, city, state, zipCode, country, latitude, longitude
- Contact: phone, email, landlineNumber
- Details: totalScreens, totalSeatingCapacity
- Amenities: parking, restaurantCafe, wheelchairAccessible, premiumRecliners, imax, dolby, vip
- Status: isActive, isPartnerTheatre

**Key Methods:**
- `getFullAddress()` - Return complete address string
- `getAmenitiesList()` - Return active amenities array
- `isOpenAt(time)` - Check if theatre is open

**Static Methods:**
- `findByCity(city)` - Get theatres in a city
- `findAllActive()` - Get all active theatres
- `findByCode(code)` - Find theatre by code
- `searchByName(term)` - Search theatres

**Indexes:**
- name (unique), code (unique), city, isActive

**Sample Document:**
```json
{
  "_id": "ObjectId",
  "name": "PVR Cinemas Delhi",
  "code": "PVRDL001",
  "address": {
    "street": "123 Main Street",
    "city": "Delhi",
    "state": "Delhi",
    "zipCode": "110001",
    "country": "India",
    "latitude": 28.6124,
    "longitude": 77.2197
  },
  "phone": "9876543210",
  "email": "delhi@pvr.com",
  "totalScreens": 5,
  "totalSeatingCapacity": 1200,
  "amenities": {
    "parking": true,
    "restaurantCafe": true,
    "imax": true
  },
  "isActive": true,
  "createdAt": "2024-04-29T10:00:00Z"
}
```

---

### 4. **Screen Model** (`Screen.model.js`)
**Purpose:** Store screen/hall information within theatres

**Key Fields:**
- Basic: screenNumber, screenName
- Reference: theatre (ObjectId)
- Details: screenType (Standard/IMAX/3D/Dolby), totalSeats
- Layout: rows, columns, wheelchairSpaces, disabledFriendlySpaces
- Amenities: dolbyAtmos, premiumRecliners, imax, threeD
- Pricing: seatCategories[] (Standard, Premium, Recliner, VIP with prices)
- Status: isActive, isFunctional, maintenanceScheduled

**Key Methods:**
- `getIdentifier()` - Return "Theatre - Screen Name"
- `getCategorySeats(categoryId)` - Get seat count for category
- `getDynamicPrice(categoryId, date)` - Get price with weekend multiplier
- `generateSeatGrid()` - Return all seat numbers
- `getSeatGridStructure()` - Return grid for UI

**Static Methods:**
- `findByTheatre(theatreId)` - Get screens in theatre
- `findActiveScreens(theatreId)` - Get functional screens
- `findByType(type)` - Find screens by type
- `findWithAmenity(amenity)` - Find screens with amenity

**Indexes:**
- theatre + screenNumber (unique compound), theatre + isActive, screenType

**Sample Document:**
```json
{
  "_id": "ObjectId",
  "screenNumber": 1,
  "screenName": "Screen 1 - Prime",
  "theatre": "ObjectId",
  "screenType": "IMAX",
  "totalSeats": 180,
  "seatingLayout": {
    "rows": 15,
    "columns": 12,
    "wheelchairSpaces": 2
  },
  "seatCategories": [
    {
      "categoryId": "Standard",
      "description": "Standard Seats",
      "basePrice": 200,
      "totalSeats": 120,
      "weekdayMultiplier": 1.0,
      "weekendMultiplier": 1.2
    }
  ],
  "amenities": {
    "imax": true,
    "dolbyAtmos": true
  },
  "isActive": true,
  "isFunctional": true,
  "createdAt": "2024-04-29T10:00:00Z"
}
```

---

### 5. **Show Model** (`Show.model.js`)
**Purpose:** Store movie show timings and availability

**Key Fields:**
- References: movie, screen, theatre, (all ObjectIds)
- Timing: showDate, startTime, endTime, showType
- Pricing: basePrice, gstPercent, convenienceFee
- Seats: totalSeats, availableSeats, bookedSeats, lockedSeats
- Language & Format: language, format (2D/3D/IMAX/Dolby)
- Status: status (scheduled/ongoing/completed/cancelled), isCancelled
- Special Offers: hasEarlyBirdOffer, earlyBirdDiscount, earlyBirdDeadline

**Key Methods:**
- `getShowIdentifier()` - Return "startTime - endTime"
- `isInPast()` - Check if show has ended
- `isEarlyBirdApplicable()` - Check early bird offer validity
- `getFinalPrice(quantity, seatCategory)` - Calculate final price with taxes
- `getOccupancyPercentage()` - Return occupancy %
- `getAvailabilityStatus()` - Return status text (Available/Housefull/etc)

**Static Methods:**
- `findByMovieAndDate(movieId, startDate, endDate)` - Get shows for date range
- `findByTheatreAndDate(theatreId, date)` - Get shows in theatre for date
- `findUpcomingShows(limit)` - Get upcoming shows
- `findShowsWithSeats(theatreId, movieId, date)` - Get available shows
- `updateShowStatuses()` - Auto-update status based on time

**Indexes:**
- movie + showDate, theatre + showDate, screen + showDate + startTime (compound unique)

**Sample Document:**
```json
{
  "_id": "ObjectId",
  "movie": "ObjectId",
  "screen": "ObjectId",
  "theatre": "ObjectId",
  "showDate": "2024-05-20T00:00:00Z",
  "startTime": "14:00",
  "endTime": "16:28",
  "showType": "Matinee",
  "basePrice": 200,
  "gstPercent": 18,
  "totalSeats": 180,
  "availableSeats": 45,
  "bookedSeats": 130,
  "lockedSeats": 5,
  "language": "English",
  "format": "IMAX",
  "status": "scheduled",
  "hasEarlyBirdOffer": true,
  "earlyBirdDiscount": 20,
  "createdAt": "2024-04-29T10:00:00Z"
}
```

---

### 6. **Booking Model** (`Booking.model.js`)
**Purpose:** Store ticket booking information and payment status

**Key Fields:**
- Reference: bookingNumber (unique), user, show, movie, theatre, screen
- Seats: seats[] (with seatNumber, seatCategory, seatPrice, status)
- Pricing: baseTotalPrice, gstAmount, convenienceFeeAmount, discountAmount, totalAmountPaid
- Status: status (pending/confirmed/cancelled/refunded), paymentStatus
- Seat Lock: seatLockedAt, seatLockExpiresAt, isLocked
- Cancellation: cancellationReason, cancelledAt, refundAmount

**Key Methods:**
- `updateStatus(newStatus, reason)` - Update booking status
- `cancelBooking(reason)` - Cancel with refund calculation
- `getBookingSummary()` - Get summary of booking
- `getSeatString()` - Return seats as comma-separated
- `isSeatLockExpired()` - Check lock expiry
- `confirmBooking(paymentId)` - Mark as confirmed

**Static Methods:**
- `findByUser(userId)` - Get user's bookings
- `findActiveBookingsForShow(showId)` - Get active bookings
- `findRecentBookings(days)` - Get recent bookings
- `getRevenueReport(startDate, endDate)` - Revenue analytics
- `findExpiredLockedBookings()` - Find bookings with expired locks

**Indexes:**
- user + createdAt, show + status, createdAt, seats.seatNumber

**Sample Document:**
```json
{
  "_id": "ObjectId",
  "bookingNumber": "BK20240429A123",
  "user": "ObjectId",
  "show": "ObjectId",
  "seats": [
    {
      "seatNumber": "A5",
      "seatCategory": "Premium",
      "seatPrice": 300
    },
    {
      "seatNumber": "A6",
      "seatCategory": "Premium",
      "seatPrice": 300
    }
  ],
  "totalSeats": 2,
  "baseTotalPrice": 600,
  "gstAmount": 108,
  "totalAmountPaid": 708,
  "status": "pending",
  "paymentStatus": "pending",
  "seatLockedAt": "2024-04-29T10:00:00Z",
  "seatLockExpiresAt": "2024-04-29T10:10:00Z",
  "isLocked": true,
  "createdAt": "2024-04-29T10:00:00Z"
}
```

---

### 7. **Payment Model** (`Payment.model.js`)
**Purpose:** Store payment transaction details

**Key Fields:**
- Reference: transactionId (unique), paymentGatewayId, booking, user
- Amount: amount, currency (INR/USD/EUR), amountRefunded
- Method: paymentMethod (credit_card/debit_card/upi/wallet/net_banking)
- Details: paymentDetails (cardLast4Digits, upiId, walletProvider, etc)
- Status: status (pending/processing/completed/failed/refunded/cancelled)
- Billing: billingName, billingEmail, billingPhone, billingAddress
- Invoice: invoiceNumber, invoiceUrl, receiptNumber
- Refund: refundStatus, refundInitiatedAt, refundCompletedAt
- Security: is3DSecureVerified, cvvVerified, ipAddress

**Key Methods:**
- `markAsCompleted(transactionId)` - Mark payment complete
- `markAsFailed(reason, gatewayResponse)` - Mark as failed
- `processRefund(amount, reason)` - Initiate refund
- `completeRefund(refundTransactionId)` - Complete refund
- `getMaskedCardDetails()` - Return masked card info
- `retryPayment()` - Retry failed payment

**Static Methods:**
- `findByUser(userId)` - User's payments
- `findCompletedPayments()` - Get completed transactions
- `getRevenueReport(startDate, endDate)` - Revenue analytics
- `findPendingRefunds()` - Get pending refunds
- `getPaymentMethodStats(startDate, endDate)` - Payment method analytics

**Indexes:**
- user + createdAt, booking, transactionId, status + createdAt, cardLast4Digits

**Sample Document:**
```json
{
  "_id": "ObjectId",
  "transactionId": "TXN202404291234567",
  "booking": "ObjectId",
  "user": "ObjectId",
  "amount": 708,
  "currency": "INR",
  "paymentMethod": "credit_card",
  "paymentDetails": {
    "cardType": "Visa",
    "cardLast4Digits": "4242"
  },
  "status": "completed",
  "billingName": "John Doe",
  "billingEmail": "john@example.com",
  "billingPhone": "9876543210",
  "is3DSecureVerified": true,
  "completedAt": "2024-04-29T10:05:00Z",
  "createdAt": "2024-04-29T10:00:00Z"
}
```

---

### 8. **Seat Model** (`Seat.model.js`)
**Purpose:** Store real-time seat availability and locking information

**Key Fields:**
- Reference: seatNumber, show, screen, theatre
- Location: row, column
- Details: seatCategory (Standard/Premium/Recliner/VIP), basePrice
- Status: status (available/booked/locked/blocked), isAvailable
- Lock: lockedBy (userId), lockedAt, lockedUntil
- Special: isWheelchairAccessible, isDisabledFriendly, isBlocked

**Key Methods:**
- `lockSeat(userId, durationMinutes)` - Lock seat for booking
- `unlockSeat()` - Release lock
- `bookSeat(bookingId, userId)` - Mark as booked
- `blockSeat(reason)` - Block for maintenance
- `unblockSeat()` - Unblock seat
- `getRemainingLockTime()` - Get remaining lock time in minutes
- `getAvailabilityStatus()` - Return status text

**Static Methods:**
- `findAvailableSeats(showId)` - Get available seats
- `findBookedSeats(showId)` - Get booked seats
- `findByCategory(showId, category)` - Get seats by category
- `findAvailableSeatsByCategory(showId, category)` - Available by category
- `getSeatAvailabilitySummary(showId)` - Get availability stats
- `releaseExpiredLocks()` - Release locks after expiry
- `getCategoryAvailability(showId)` - Category-wise availability
- `bookMultipleSeats()` - Book multiple seats at once

**Indexes:**
- show + seatNumber (compound unique), show + status, lockedUntil, show + seatCategory

**Sample Document:**
```json
{
  "_id": "ObjectId",
  "seatNumber": "A5",
  "show": "ObjectId",
  "screen": "ObjectId",
  "theatre": "ObjectId",
  "row": "A",
  "column": 5,
  "seatCategory": "Premium",
  "basePrice": 300,
  "status": "locked",
  "isAvailable": false,
  "lockedBy": "ObjectId",
  "lockedAt": "2024-04-29T10:00:00Z",
  "lockedUntil": "2024-04-29T10:10:00Z",
  "isWheelchairAccessible": false,
  "isBlocked": false,
  "createdAt": "2024-04-29T10:00:00Z"
}
```

---

## Database Relationships (ERD)

```
User (1) -----> (Many) Booking
          -----> (Many) Payment
          -----> (Many) Seat (lockedBy)

Theatre (1) -----> (Many) Screen
         -----> (Many) Show

Screen (1) -----> (Many) Show
       -----> (Many) Seat

Show (1) -----> (Many) Booking
    -----> (Many) Seat

Movie (1) -----> (Many) Show
      -----> (Many) Booking

Booking (1) -----> (1) Payment
        -----> (Many) Seat

Seat (1) -----> (0..1) Booking
    -----> (0..1) User (lockedBy)
```

---

## Validation Rules

### User Model
- firstName/lastName: 2-50 characters
- email: Valid email format, unique
- phone: 10 digits, unique
- password: Min 8 characters (hashed with bcrypt)
- role: Must be 'user', 'admin', or 'staff'

### Movie Model
- title: 1-200 characters, unique
- description: 10-5000 characters
- duration: 30-600 minutes
- genres: Array of predefined genres
- languages: Array of predefined languages
- imdbRating: 0-10

### Theatre Model
- name: 2-100 characters, unique
- code: 3-10 uppercase alphanumeric, unique
- phone: 10 digits
- zipCode: 5-6 digits
- totalScreens: 1-20
- totalSeatingCapacity: 50-1000

### Screen Model
- screenNumber: Min 1
- totalSeats: 50-500
- rows: 5-30, columns: 8-25
- seatLayout must match totalSeats

### Show Model
- startTime/endTime: HH:MM format
- basePrice: 50-1000
- gstPercent: 0-50
- endTime must be after startTime
- availableSeats <= totalSeats

### Booking Model
- totalSeats: Min 1
- status: Must be valid status
- seatLockedAt and seatLockExpiresAt: Required

### Payment Model
- amount: >= 0
- paymentMethod: 5 accepted methods
- billingEmail: Valid email format

### Seat Model
- seatNumber: Required, unique per show
- status: One of 4 valid statuses
- basePrice: >= 0

---

## How to Use Models

### Import Models
```javascript
// Import all models at once
const { User, Movie, Theatre, Screen, Show, Booking, Payment, Seat } = require('./models');

// Or import individually
const User = require('./models/User.model');
const Movie = require('./models/Movie.model');
```

### Create a Document
```javascript
const newUser = new User({
  firstName: 'John',
  lastName: 'Doe',
  email: 'john@example.com',
  phone: '9876543210',
  password: 'SecurePass123', // Will be hashed by middleware
  role: 'user'
});

await newUser.save();
```

### Query Documents
```javascript
// Find by ID
const user = await User.findById(userId);

// Find with conditions
const activeUsers = await User.find({ isActive: true });

// Use static methods
const showsNow = await Movie.findNowShowing();
const theatresInDelhi = await Theatre.findByCity('Delhi');
```

### Update Document
```javascript
const user = await User.findById(userId);
user.firstName = 'Jane';
await user.save();

// Or use updateOne
await User.updateOne({ _id: userId }, { firstName: 'Jane' });
```

### Delete Document
```javascript
await User.deleteOne({ _id: userId });
await User.deleteMany({ isActive: false });
```

---

## Indexes Summary

| Model | Index | Purpose |
|-------|-------|---------|
| User | email (unique) | Fast user lookup by email |
| User | phone (unique) | Fast user lookup by phone |
| Movie | title (unique) | Unique movie titles |
| Theatre | name, code | Fast theatre lookup |
| Screen | theatre + screenNumber (unique) | Unique screen per theatre |
| Show | screen + showDate + startTime (unique) | No time overlap |
| Show | status + showDate | Fast status queries |
| Booking | user + createdAt | Get user's bookings |
| Booking | show + status | Get show bookings by status |
| Payment | user + createdAt | Get user's payments |
| Seat | show + seatNumber (unique) | Unique seat per show |
| Seat | lockedUntil | Find expired locks |

All indexes improve query performance for common operations.

---

## Next Phase (Phase 4)

In Phase 4, we'll create:
- **Authentication Controller** - User registration, login, JWT tokens
- **Auth Routes** - /api/auth/register, /api/auth/login, /api/auth/logout
- **Auth Middleware** - verifyToken, isAdmin, isUser
- **Password Reset** - Forgot password, reset password APIs

---

## Summary

✅ **Phase 3 Complete:**
- 8 comprehensive Mongoose models created
- Rich validation rules implemented
- Helper methods for common operations
- Static methods for queries
- Proper indexing for performance
- Password hashing with bcrypt
- Seat locking mechanism
- Payment and refund tracking
- Full audit trail support

**Models Ready:**
✅ User
✅ Movie
✅ Theatre
✅ Screen
✅ Show  
✅ Booking
✅ Payment
✅ Seat

**Next:** Phase 4 - Authentication APIs with JWT
