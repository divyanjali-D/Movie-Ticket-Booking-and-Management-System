# Movie Ticket Booking and Management System

A full-stack MERN application for booking movie tickets online with role-based access control.

## Features

- **User Features:**
  - User Registration and Login
  - Browse Movies and Shows
  - View Theatre and Screen Details
  - Seat Selection with Real-time Availability
  - Book Tickets and Make Payments
  - View Booking History
  - Cancel Bookings

- **Admin Features:**
  - Add, Edit, Delete Movies
  - Manage Theatres and Screens
  - Add and Manage Shows
  - View All Bookings
  - Generate Revenue Reports

- **System Features:**
  - JWT-based Authentication
  - Role-based Authorization
  - Seat Locking/Reservation Logic
  - Responsive Design
  - Payment Integration Ready

## Tech Stack

- **Frontend:** React.js, React Router, Axios, CSS/Tailwind
- **Backend:** Node.js, Express.js
- **Database:** MongoDB, Mongoose
- **Authentication:** JWT
- **Tools:** VS Code, Postman, MongoDB Compass

## Project Structure

```
Movie-Ticket-Booking-and-Management-System/
├── server/                    # Backend folder
│   ├── config/               # Database and configuration
│   ├── models/               # Mongoose schemas
│   ├── controllers/          # Business logic
│   ├── routes/               # API routes
│   ├── middlewares/          # Custom middlewares
│   ├── services/             # Business services
│   ├── utils/                # Utility functions
│   ├── server.js             # Entry point
│   ├── package.json
│   └── .env
│
├── client/                    # Frontend folder
│   ├── public/               # Static assets
│   ├── src/
│   │   ├── components/       # Reusable components
│   │   ├── pages/            # Page components
│   │   ├── services/         # API services
│   │   ├── context/          # Context API
│   │   ├── styles/           # CSS files
│   │   ├── App.js
│   │   └── index.js
│   ├── package.json
│   └── .env
│
└── README.md
```

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (Local or Cloud - MongoDB Atlas)
- npm or yarn
- Git

## Installation

### 1. Clone the Repository

```bash
git clone <repository-url>
cd Movie-Ticket-Booking-and-Management-System
```

### 2. Backend Setup

```bash
cd server
cp .env.example .env
npm install
```

Configure `.env` file with your MongoDB URI and other settings.

### 3. Frontend Setup

```bash
cd ../client
cp .env.example .env
npm install
```

## Running the Application

### Terminal 1 - Start Backend Server

```bash
cd server
npm run dev
```

Expected Output:
```
Server is running on http://localhost:5000
MongoDB connected successfully
```

### Terminal 2 - Start Frontend Server

```bash
cd client
npm start
```

Expected Output:
```
Compiled successfully!
You can now view movie-booking-client in the browser.
Local: http://localhost:3000
```

## API Documentation

API endpoints will be documented in Phase 4 onwards.

## Development Phases

- **Phase 1:** Project Setup and Folder Structure ✓
- **Phase 2:** Backend Setup with Express and MongoDB
- **Phase 3:** Mongoose Models
- **Phase 4:** Authentication APIs
- **Phase 5:** CRUD APIs
- **Phase 6:** Seat Booking and Reservation Logic
- **Phase 7:** Payment Flow
- **Phase 8:** React Frontend
- **Phase 9:** Admin Dashboard
- **Phase 10:** Testing and Deployment

## Database

- **Local MongoDB:** Ensure MongoDB is running on localhost:27017
- **MongoDB Atlas:** Use CONNECTION_STRING from MongoDB Atlas

## Environment Variables

### Server (.env)
```
MONGODB_URI=mongodb://localhost:27017/movie_booking_db
PORT=5000
NODE_ENV=development
JWT_SECRET=your_secret_key
JWT_EXPIRE=7d
```

### Client (.env)
```
REACT_APP_API_URL=http://localhost:5000
REACT_APP_API_TIMEOUT=10000
```

## Contributing

Feel free to fork and submit pull requests.

## License

MIT License - See LICENSE file for details

## Contact

For questions or support, please open an issue on GitHub.
