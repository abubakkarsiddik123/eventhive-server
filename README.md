# EventHive Server

## Project Overview
EventHive is an event management backend API where users can explore events, organizers can manage their events, and attendees can book tickets.

## Live Deployment
- **Backend API:** https://event-hive-server-one.vercel.app

## Technology Stack
- Node.js
- Express.js
- TypeScript
- PostgreSQL (Neon)
- JWT Authentication
- bcryptjs
- pg (PostgreSQL driver)

## Environment Variables

Create a `.env` file in the root directory:

```env
PORT=8000
DATABASE_URL=your_neon_database_url
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d
```

## Installation & Setup

```bash
git clone your-repository-url
cd EventHive-Server
npm install
```

Create your `.env` file with the required environment variables, then run:

```bash
npm run dev
```

## API Base URL

`https://event-hive-server-one.vercel.app/api/v1`

## Database

EventHive uses **Neon**, a serverless PostgreSQL database, to store users, events, and bookings.

## API Documentation

Base URL: `https://event-hive-server-one.vercel.app/api/v1`

### Authentication

#### 1. User Registration

- **Method:** `POST`
- **Endpoint:** `/auth/signup`
- **Access:** Public

**Request Body:**
```json
{
  "name": "Sarah Connor",
  "email": "sarah@eventhive.com",
  "password": "securePassword123",
  "role": "organizer"
}
```

`role` is optional. Default role is `attendee`.

#### 2. User Login

- **Method:** `POST`
- **Endpoint:** `/auth/login`
- **Access:** Public

**Request Body:**
```json
{
  "email": "sarah@eventhive.com",
  "password": "securePassword123"
}
```

Returns a JWT token and user information on successful login.

---

### Events

#### 3. Create Event

- **Method:** `POST`
- **Endpoint:** `/events`
- **Access:** Organizer only
- **Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "title": "TypeScript Advanced Architecture",
  "description": "Deep dive into enterprise TypeScript patterns.",
  "category": "tech",
  "date": "2027-01-15T10:00:00.000Z",
  "location": "Dhaka Tech Hub",
  "total_seats": 50,
  "price": 1500
}
```

#### 4. Get All Events

- **Method:** `GET`
- **Endpoint:** `/events`
- **Access:** Public

**Optional Query Parameter:**

| Parameter | Description |
|---|---|
| `search` | Search events by title or description |

**Example:**
```
GET /events?search=TypeScript
```

#### 5. Get Single Event

- **Method:** `GET`
- **Endpoint:** `/events/:id`
- **Access:** Public

**Example:**
```
GET /events/1
```

Returns event details, including organizer information.

#### 6. Update Event

- **Method:** `PATCH`
- **Endpoint:** `/events/:id`
- **Access:** Event owner (Organizer)
- **Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "title": "TypeScript Masterclass",
  "total_seats": 60
}
```

Updatable fields: `title`, `description`, `category`, `date`, `location`, `total_seats`, `price`.

#### 7. Delete Event

- **Method:** `DELETE`
- **Endpoint:** `/events/:id`
- **Access:** Event owner (Organizer)
- **Headers:** `Authorization: Bearer <token>`

Events with confirmed bookings cannot be deleted.

---

### Bookings

#### 8. Book Event Tickets

- **Method:** `POST`
- **Endpoint:** `/bookings`
- **Access:** Attendee or Organizer
- **Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

The total price is calculated automatically based on the event ticket price and the number of tickets booked.

#### 9. Get User Bookings

- **Method:** `GET`
- **Endpoint:** `/bookings`
- **Access:** Authenticated users
- **Headers:** `Authorization: Bearer <token>`

Returns the booking history of the currently authenticated user.

#### 10. Cancel Booking

- **Method:** `PATCH`
- **Endpoint:** `/bookings/:id/cancel`
- **Access:** Booking owner
- **Headers:** `Authorization: Bearer <token>`

Cancels a booking and restores the booked seats to the event's available seat count.

---

## Error Handling

The API uses standard HTTP status codes to indicate success or failure:

| Status Code | Description |
|---|---|
| 200 | OK |
| 201 | Created |
| 400 | Bad Request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Not Found |
| 409 | Conflict |
| 500 | Internal Server Error |

## Interview Video

[Interview Video](https://docs.google.com/document/d/1wz6yE9_hV-tC19LRIOrLULaFAPBbCfsE5hRQ6_TK2PQ/edit?usp=sharing)
