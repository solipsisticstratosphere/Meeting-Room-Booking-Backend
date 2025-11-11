# Meeting Room Booking API

A RESTful API for managing meeting room bookings built with NestJS, TypeORM, and PostgreSQL.

## Features

- User authentication with JWT
- Role-based access control (Admin/User)
- Room management
- Booking management
- Automatic database creation
- Automatic cleanup of invalid bookings

## Prerequisites

- Node.js (v18 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

## Installation

1. Clone the repository:
```bash
git clone https://github.com/solipsisticstratosphere/Meeting-Room-Booking-Backend.git
cd Meeting-Room-Booking-Backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file based on `.env.example`:
```bash
cp .env.example .env
```

4. Update the `.env` file with your database credentials and JWT secret.

5. Start PostgreSQL and ensure it's running.

6. Start the application:
```bash
npm run start:dev
```

The application will automatically create the database if it doesn't exist.

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `DB_NAME` | PostgreSQL database name | `meeting_booking_room` |
| `DB_HOST` | Database host | `localhost` |
| `DB_PORT` | Database port | `5432` |
| `DB_USER` | Database username | `postgres` |
| `DB_PASSWORD` | Database password | - |
| `JWT_SECRET` | Secret key for JWT tokens | - |
| `JWT_EXPIRES_IN` | JWT token expiration time | `24h` |
| `PORT` | Server port | `3000` |

## API Routes

### Authentication

#### Register User
- **POST** `/auth/register`
- **Description**: Register a new user
- **Authentication**: Not required
- **Request Body**:
```json
{
  "email": "user@example.com",
  "password": "password123",
  "name": "John Doe",
  "role": "user" 
}
```
- **Response**: User object with JWT token

#### Login
- **POST** `/auth/login`
- **Description**: Authenticate user and get JWT token
- **Authentication**: Not required
- **Request Body**:
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```
- **Response**: JWT token and user information

### Users

#### Get User Bookings
- **GET** `/users/:id/bookings`
- **Description**: Get all bookings for a specific user
- **Authentication**: Required (JWT)
- **Path Parameters**:
  - `id` (number): User ID
- **Response**: Array of booking objects

### Rooms

#### Create Room
- **POST** `/rooms`
- **Description**: Create a new meeting room
- **Authentication**: Required (JWT)
- **Authorization**: Admin only
- **Request Body**:
```json
{
  "name": "Conference Room A",
  "capacity": 10
}
```
- **Response**: Created room object

#### Get Available Rooms
- **GET** `/rooms/available?start_time=2024-01-01T10:00:00Z&end_time=2024-01-01T11:00:00Z`
- **Description**: Get all available rooms for a specific time period
- **Authentication**: Required (JWT)
- **Query Parameters**:
  - `start_time` (ISO 8601 date string): Start time
  - `end_time` (ISO 8601 date string): End time
- **Response**: Array of available room objects

#### Get All Rooms
- **GET** `/rooms`
- **Description**: Get all rooms
- **Authentication**: Required (JWT)
- **Response**: Array of room objects

### Bookings

#### Create Booking
- **POST** `/bookings`
- **Description**: Create a new booking
- **Authentication**: Required (JWT)
- **Request Body**:
```json
{
  "room_id": 1,
  "user_id": 1,
  "start_time": "2024-01-01T10:00:00Z",
  "end_time": "2024-01-01T11:00:00Z"
}
```
- **Response**: Created booking object

#### Get All Bookings
- **GET** `/bookings`
- **Description**: Get all bookings
- **Authentication**: Required (JWT)
- **Authorization**: Admin only
- **Response**: Array of booking objects

#### Delete Booking
- **DELETE** `/bookings/:id`
- **Description**: Delete a booking
- **Authentication**: Required (JWT)
- **Path Parameters**:
  - `id` (number): Booking ID
- **Response**: Success message

## Authentication

Most endpoints require JWT authentication. Include the JWT token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

## User Roles

- **user**: Standard user role (default)
- **admin**: Administrator role with additional permissions

## Example Usage

### 1. Register a new admin user
```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "admin123",
    "name": "Admin User",
    "role": "admin"
  }'
```

### 2. Login
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "admin123"
  }'
```

### 3. Create a room (as admin)
```bash
curl -X POST http://localhost:3000/rooms \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <your_jwt_token>" \
  -d '{
    "name": "Conference Room A",
    "capacity": 10
  }'
```

### 4. Get available rooms
```bash
curl -X GET "http://localhost:3000/rooms/available?start_time=2024-01-01T10:00:00Z&end_time=2024-01-01T11:00:00Z" \
  -H "Authorization: Bearer <your_jwt_token>"
```

### 5. Create a booking
```bash
curl -X POST http://localhost:3000/bookings \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <your_jwt_token>" \
  -d '{
    "room_id": 1,
    "user_id": 1,
    "start_time": "2024-01-01T10:00:00Z",
    "end_time": "2024-01-01T11:00:00Z"
  }'
```

## Scripts

- `npm run start:dev` - Start development server with watch mode
- `npm run start` - Start production server
- `npm run build` - Build the application
- `npm run lint` - Run ESLint
- `npm run test` - Run tests


