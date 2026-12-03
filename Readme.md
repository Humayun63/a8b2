# EventHive API

EventHive is a backend for an event and ticket booking app. Organizers can create and manage events. Attendees can browse events, book tickets and cancel their bookings but organizer can't book their own event. The app keeps track of seats, so you can't book more tickets than what is left.

Here used Express 5, TypeScript and PostgreSQL as Database, JWT for authentication tokens.

## Links

- Live API:https://a8b2.vercel.app
- GitHub repo: https://github.com/Humayun63/a8b2
- Interview video:
  - [SQL Injection](https://www.youtube.com/watch?v=0kzf4OvSKn0)
  - [JWT Token](https://www.youtube.com/watch?v=jdpzToIJNfw)

## Tech used

- Node.js + TypeScript
- Express 5
- PostgreSQL with pg (connection pool)
- bcryptjs for hashing passwords
- jsonwebtoken for authentication tokens

## Folder structure

The code is split by feature. Each feature has its own route, controller, service and repository file.

```text
src/
├── app.ts
├── server.ts
├── config/
│   ├── db.ts
│   └── env.ts
├── middleware/
│   ├── auth.middleware.ts
│   ├── emptyBody.middleware.ts
│   ├── error.middleware.ts
│   └── notFound.middleware.ts
├── modules/
│   ├── auth/
│   ├── event/
│   └── booking/
└── utils/
```

## Running it locally

You need Node.js (22 or 24) and a PostgreSQL database.

1. Clone the repo and install packages

   ```bash
   git clone https://github.com/Humayun63/a8b2.git
   cd a8b2
   npm install
   ```

2. Make a `.env` file in the root folder. You can copy `env.example` and fill in your own values.

3. Start the dev server

   ```bash
   npm run dev
   ```

4. For a production build

   ```bash
   npm run build
   npm start
   ```

## Environment variables

Here is what your `.env` should look like:

```env
PORT=3000
DATABASE_URL=postgresql://user:password@host:5432/dbname
JWT_SECRET=put_a_long_random_string_here
JWT_EXPIRES_IN=7d
```

| Name             | What it is for                                  |
| ---------------- | ----------------------------------------------- |
| `PORT`           | Port the server runs on                         |
| `DATABASE_URL`   | Your PostgreSQL connection string               |
| `JWT_SECRET`     | Secret key used to sign and check JWT tokens    |
| `JWT_EXPIRES_IN` | How long a token stays valid, like `1h` or `7d` |

## User roles

There are two roles:

- **attendee** – can sign up, log in, see events, book tickets, see their own bookings and cancel them. This is the default role.
- **organizer** – can do everything an attendee can, and can also create, update and delete their own events. An organizer can't book tickets for an event they created.

## Authentication

Login gives you a token. Send it in the `Authorization` header for protected routes. Both of these work:

```
Authorization: Bearer <token>
Authorization: <token>
```

If the token is missing or wrong you get `401`. If the token is fine but your role is not allowed, you get `403`.

## Response format

Every successful response looks like this:

```json
{
  "success": true,
  "message": "Some message",
  "data": {}
}
```

When something goes wrong:

```json
{
  "success": false,
  "message": "Validation Error",
  "errors": [{ "field": "email", "message": "email is invalid" }]
}
```

The `errors` array only shows up for validation problems. Other errors just have a `message`.

---

## API endpoints

Base URL: `https://a8b2.vercel.app/api/v1`

| #   | Method | Endpoint               | Access                 |
| --- | ------ | ---------------------- | ---------------------- |
| 1   | POST   | `/auth/signup`         | Public                 |
| 2   | POST   | `/auth/login`          | Public                 |
| 3   | POST   | `/events`              | Organizer              |
| 4   | GET    | `/events`              | Public                 |
| 5   | GET    | `/events/:id`          | Public                 |
| 6   | PATCH  | `/events/:id`          | Organizer (owner only) |
| 7   | DELETE | `/events/:id`          | Organizer (owner only) |
| 8   | POST   | `/bookings`            | Logged in user         |
| 9   | GET    | `/bookings`            | Logged in user         |
| 10  | PATCH  | `/bookings/:id/cancel` | Booking owner          |

### Auth

#### 1. Sign up

`POST /api/v1/auth/signup`

`role` is optional. If you skip it, the user becomes an `attendee`. Only `attendee` or `organizer` is allowed.

Request body:

```json
{
  "name": "Sarah Connor",
  "email": "sarah@eventhive.com",
  "password": "securePassword123",
  "role": "organizer"
}
```

Response `201`:

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": 1,
    "name": "Sarah Connor",
    "email": "sarah@eventhive.com",
    "role": "organizer",
    "created_at": "2026-11-15T09:00:00.000Z",
    "updated_at": "2026-11-15T09:00:00.000Z"
  }
}
```

Errors: `400` bad input, `409` email already used.

#### 2. Log in

`POST /api/v1/auth/login`

Request body:

```json
{
  "email": "sarah@eventhive.com",
  "password": "securePassword123"
}
```

Response `200`:

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "name": "Sarah Connor",
      "email": "sarah@eventhive.com",
      "role": "organizer"
    }
  }
}
```

Errors: `400` bad input, `401` wrong email or password (same message for both, so nobody can guess which emails exist).

### Events

#### 3. Create an event

`POST /api/v1/events` — organizer only, needs token.

The `organizer_id` comes from the token, not from the body. `available_seats` starts the same as `total_seats`.

Request body:

```json
{
  "title": "TypeScript Advanced Architecture",
  "description": "Deep dive into enterprise TS patterns and modular design.",
  "category": "tech",
  "date": "2026-12-10T10:00:00.000Z",
  "location": "Dhaka Tech Hub",
  "total_seats": 50,
  "price": 1500.0
}
```

Response `201`:

```json
{
  "success": true,
  "message": "Event created successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Advanced Architecture",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 50,
    "available_seats": 50,
    "price": "1500.00",
    "organizer_id": 1,
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T10:30:00.000Z"
  }
}
```

Errors: `400` bad input, `401` no token / bad token, `403` not an organizer.

#### 4. Get all events

`GET /api/v1/events`

You can search with `?search=`. It looks in the title and description and doesn't care about upper or lower case. Newest events come first.

```
GET /api/v1/events?search=typescript
```

Response `200`:

```json
{
  "success": true,
  "message": "Events retrieved successfully",
  "data": [
    {
      "id": 1,
      "title": "TypeScript Advanced Architecture",
      "description": "Deep dive into enterprise TS patterns and modular design.",
      "category": "tech",
      "date": "2026-12-10T10:00:00.000Z",
      "location": "Dhaka Tech Hub",
      "total_seats": 50,
      "available_seats": 50,
      "price": "1500.00",
      "organizer_id": 1,
      "created_at": "2026-11-15T10:30:00.000Z",
      "updated_at": "2026-11-15T10:30:00.000Z"
    }
  ]
}
```

If nothing matches you still get `200` with `"data": []`.

#### 5. Get one event

`GET /api/v1/events/:id`

This one also sends back the organizer's info.

Response `200`:

```json
{
  "success": true,
  "message": "Event retrieved successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Advanced Architecture",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 50,
    "available_seats": 50,
    "price": "1500.00",
    "organizer_id": 1,
    "organizer": {
      "id": 1,
      "name": "Sarah Connor",
      "email": "sarah@eventhive.com"
    },
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T10:30:00.000Z"
  }
}
```

Errors: `400` id is not a number, `404` event not found.

#### 6. Update an event

`PATCH /api/v1/events/:id` — only the organizer who made the event, needs token.

You can send any of these: `title`, `description`, `category`, `date`, `location`, `total_seats`, `price`. At least one is needed. Only the fields you send get changed.

How seats work on update: if you change `total_seats`, the API counts how many tickets are already sold (confirmed bookings) and sets `available_seats = new total - sold`. So if 10 out of 50 are sold and you change the total to 60, available becomes 50. If the new total is less than what's already sold, you get `400`. Changing the price doesn't touch old bookings.

Request body:

```json
{
  "title": "TypeScript Masterclass",
  "total_seats": 60
}
```

Response `200`:

```json
{
  "success": true,
  "message": "Event updated successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Masterclass",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 60,
    "available_seats": 60,
    "price": "1500.00",
    "organizer_id": 1,
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T11:00:00.000Z"
  }
}
```

Errors: `400` bad input / empty body / total seats lower than sold tickets, `401`, `403` not the owner, `404` event not found.

#### 7. Delete an event

`DELETE /api/v1/events/:id` — only the organizer who made the event, needs token.

You can't delete an event that still has confirmed bookings. If all its bookings are cancelled (or it has none), it gets deleted, and the cancelled bookings go with it.

Response `200`:

```json
{
  "success": true,
  "message": "Event deleted successfully",
  "data": null
}
```

Errors: `400` event has confirmed bookings, `401`, `403` not the owner, `404` event not found.

### Bookings

#### 8. Book tickets

`POST /api/v1/bookings` — attendee or organizer, needs token.

Request body:

```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

What happens when you book:

1. If the event doesn't exist → `404`
2. If you are the organizer of this event → `403`
3. If the event date is already over → `400`
4. If there aren't enough seats left → `400`
5. Otherwise `total_price` is set to `price × tickets_booked`, the seats are taken off the event, and the booking is saved as `confirmed`.

Response `201`:

```json
{
  "success": true,
  "message": "Tickets booked successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "3000.00",
    "status": "confirmed",
    "created_at": "2026-11-15T11:15:00.000Z",
    "updated_at": "2026-11-15T11:15:00.000Z"
  }
}
```

Errors: `400` bad input / not enough seats / event is over, `401`, `403` booking your own event, `404` event not found.

#### 9. My bookings

`GET /api/v1/bookings` — any logged in user.

Returns only your own bookings, newest first, with some event details inside.

Response `200`:

```json
{
  "success": true,
  "message": "Bookings retrieved successfully",
  "data": [
    {
      "id": 1,
      "event": {
        "id": 1,
        "title": "TypeScript Masterclass",
        "date": "2026-12-10T10:00:00.000Z",
        "location": "Dhaka Tech Hub"
      },
      "tickets_booked": 2,
      "total_price": "3000.00",
      "status": "confirmed",
      "created_at": "2026-11-15T11:15:00.000Z"
    }
  ]
}
```

No bookings yet? You get `200` with `"data": []`.

Errors: `401` no token / bad token.

#### 10. Cancel a booking

`PATCH /api/v1/bookings/:id/cancel` — only the person who made the booking.

What happens:

1. Booking not found → `404`. Booking is someone else's → `403`
2. Already cancelled → `409`
3. Event already happened → `400`
4. Otherwise the status changes to `cancelled` and the tickets go back to the event's available seats.

Response `200`:

```json
{
  "success": true,
  "message": "Booking cancelled successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "3000.00",
    "status": "cancelled",
    "created_at": "2026-11-15T11:15:00.000Z",
    "updated_at": "2026-11-15T12:00:00.000Z"
  }
}
```

Errors: `400` bad id / event is over, `401`, `403` not your booking, `404` booking not found, `409` already cancelled.

---

## Status codes used

| Code | When                                                                  |
| ---- | --------------------------------------------------------------------- |
| 200  | GET, PATCH and DELETE worked                                          |
| 201  | Something was created                                                 |
| 400  | Bad input, not enough seats, event already over, delete blocked, etc. |
| 401  | Token missing, expired or wrong                                       |
| 403  | Wrong role, booking your own event, or touching someone else's data   |
| 404  | Event, booking or route not found                                     |
| 409  | Email already taken, or booking already cancelled                     |
| 500  | Something broke on the server                                         |
