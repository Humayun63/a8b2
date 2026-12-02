
      import { createRequire } from 'module';
      const require = createRequire(import.meta.url);
    

// src/app.ts
import cors from "cors";
import express from "express";

// src/utils/AppError.ts
var AppError = class extends Error {
  constructor(message, statusCode = 500, errors) {
    super(message);
    this.message = message;
    this.statusCode = statusCode;
    this.errors = errors;
    this.name = "AppError";
    Error.captureStackTrace(this, this.constructor);
  }
  message;
  statusCode;
  errors;
};
var AppError_default = AppError;

// src/middleware/error.middleware.ts
var globalErrorHandler = (err, req, res, next) => {
  const statusCode = err instanceof AppError_default ? err.statusCode : 500;
  const data = {
    success: false,
    message: err.message || "Internal Server Error"
  };
  if (err instanceof AppError_default && err.errors) {
    data.errors = err.errors;
  }
  res.status(statusCode).json(data);
};
var error_middleware_default = globalErrorHandler;

// src/middleware/notFound.middleware.ts
var notFoundHandler = (req, res, next) => {
  next(new AppError_default(`Route ${req.method} ${req.originalUrl} not found`, 404));
};
var notFound_middleware_default = notFoundHandler;

// src/modules/auth/auth.route.ts
import { Router } from "express";

// src/middleware/emptyBody.middleware.ts
var emptyBody = () => {
  return async (req, res, next) => {
    try {
      if (!req.body || Object.keys(req.body).length === 0) {
        throw new AppError_default("Validation failure", 400, [
          {
            field: "payload",
            message: "payload cannot be empty"
          }
        ]);
      }
      next();
    } catch (error) {
      next(error);
    }
  };
};
var emptyBody_middleware_default = emptyBody;

// src/utils/asyncTry.ts
var asyncTry = (fn) => {
  return async (req, res, next) => {
    try {
      await fn(req, res, next);
    } catch (error) {
      const code = error instanceof AppError_default ? error.statusCode : 500;
      const data = {
        success: false,
        message: error instanceof AppError_default ? error.message : "Internal Server Error"
      };
      if (error instanceof AppError_default && error.errors) {
        data.errors = error.errors;
      }
      res.status(code).json(data);
    }
  };
};
var asyncTry_default = asyncTry;

// src/utils/dataFormat.ts
var formatSignupResData = (user) => {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    created_at: user.created_at,
    updated_at: user.updated_at
  };
};

// src/utils/sendResponse.ts
var sendResponse = (res, payload) => {
  res.status(payload.statusCode).json({
    success: payload.success,
    message: payload.message,
    data: payload.data
  });
};
var sendResponse_default = sendResponse;

// src/modules/auth/auth.service.ts
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

// src/config/env.ts
import dotenv from "dotenv";
import path from "path";
dotenv.config({
  path: path.join(process.cwd(), ".env")
});
var envConfig = {
  port: process.env.PORT,
  connection_string: process.env.DATABASE_URL,
  jwt_secret: process.env.JWT_SECRET,
  jwt_expired_in: process.env.JWT_EXPIRES_IN
};
var env_default = envConfig;

// src/utils/validation.ts
var validateSignupPayload = (payload) => {
  const { name, email, password, role } = payload;
  let errors = [];
  if (typeof name !== "string") {
    errors.push({
      field: "name",
      message: "name should be a string"
    });
  } else if (!name.trim()) {
    errors.push({
      field: "name",
      message: "name is required"
    });
  }
  if (typeof email !== "string") {
    errors.push({
      field: "email",
      message: "email should be a string"
    });
  } else if (!email.trim()) {
    errors.push({
      field: "email",
      message: "email is required"
    });
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.push({
      field: "email",
      message: "email is invalid"
    });
  }
  if (typeof password !== "string") {
    errors.push({
      field: "password",
      message: "password should be a string"
    });
  } else if (!password.trim()) {
    errors.push({
      field: "password",
      message: "password is required"
    });
  }
  if (role !== void 0 && !["attendee" /* ATTENDEE */, "organizer" /* ORGANIZER */].includes(role)) {
    errors.push({
      field: "role",
      message: "role must be either attendee or organizer"
    });
  }
  if (errors.length) {
    throw new AppError_default("Validation Error", 400, errors);
  }
  return true;
};
var validateLoginPayload = (payload) => {
  const { email, password } = payload;
  const errors = [];
  if (typeof email !== "string") {
    errors.push({
      field: "email",
      message: "email should be a string"
    });
  } else if (!email.trim()) {
    errors.push({
      field: "email",
      message: "email is required"
    });
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.push({
      field: "email",
      message: "email is invalid"
    });
  }
  if (typeof password !== "string") {
    errors.push({
      field: "password",
      message: "password should be a string"
    });
  } else if (!password.trim()) {
    errors.push({
      field: "password",
      message: "password is required"
    });
  }
  if (errors.length > 0) {
    throw new AppError_default("Validation Error", 400, errors);
  }
  return true;
};
var validateEventCreatePayload = (payload) => {
  const { title, description, category, date, location, total_seats, price } = payload;
  const errors = [];
  if (typeof title !== "string") {
    errors.push({
      field: "title",
      message: "title should be a string"
    });
  } else if (!title.trim()) {
    errors.push({
      field: "title",
      message: "title is required"
    });
  }
  if (typeof description !== "string") {
    errors.push({
      field: "description",
      message: "description should be a string"
    });
  } else if (!description.trim()) {
    errors.push({
      field: "description",
      message: "description is required"
    });
  }
  if (typeof category !== "string") {
    errors.push({
      field: "category",
      message: "category should be a string"
    });
  } else if (!category.trim()) {
    errors.push({
      field: "category",
      message: "category is required"
    });
  }
  if (typeof date !== "string") {
    errors.push({
      field: "date",
      message: "date should be a string"
    });
  } else if (!date.trim()) {
    errors.push({
      field: "date",
      message: "date is required"
    });
  } else if (isNaN(Date.parse(date))) {
    errors.push({
      field: "date",
      message: "date is invalid"
    });
  }
  if (typeof location !== "string") {
    errors.push({
      field: "location",
      message: "location should be a string"
    });
  } else if (!location.trim()) {
    errors.push({
      field: "location",
      message: "location is required"
    });
  }
  if (typeof total_seats !== "number") {
    errors.push({
      field: "total_seats",
      message: "total_seats should be a number"
    });
  } else if (total_seats <= 0) {
    errors.push({
      field: "total_seats",
      message: "total_seats must be greater than 0"
    });
  }
  if (typeof price !== "number") {
    errors.push({
      field: "price",
      message: "price should be a number"
    });
  } else if (price < 0) {
    errors.push({
      field: "price",
      message: "price cannot be negative"
    });
  }
  if (errors.length > 0) {
    throw new AppError_default("Validation Error", 400, errors);
  }
  return true;
};
var validateUpdateEventPayload = (payload) => {
  const validFields = [
    "title",
    "description",
    "category",
    "date",
    "location",
    "total_seats",
    "price"
  ];
  const errors = [];
  const keys = Object.keys(payload);
  if (keys.length === 0) {
    errors.push({
      field: "payload",
      message: "at least one field is required"
    });
  }
  for (const key of keys) {
    if (!validFields.includes(key)) {
      errors.push({
        field: key,
        message: "invalid field"
      });
    }
  }
  if (payload.title !== void 0) {
    if (typeof payload.title !== "string") {
      errors.push({
        field: "title",
        message: "title should be a string"
      });
    } else if (!payload.title.trim()) {
      errors.push({
        field: "title",
        message: "title is required"
      });
    }
  }
  if (payload.description !== void 0) {
    if (typeof payload.description !== "string") {
      errors.push({
        field: "description",
        message: "description should be a string"
      });
    } else if (!payload.description.trim()) {
      errors.push({
        field: "description",
        message: "description is required"
      });
    }
  }
  if (payload.category !== void 0) {
    if (typeof payload.category !== "string") {
      errors.push({
        field: "category",
        message: "category should be a string"
      });
    } else if (!payload.category.trim()) {
      errors.push({
        field: "category",
        message: "category is required"
      });
    }
  }
  if (payload.date !== void 0) {
    if (typeof payload.date !== "string") {
      errors.push({
        field: "date",
        message: "date should be a string"
      });
    } else if (!payload.date.trim()) {
      errors.push({
        field: "date",
        message: "date is required"
      });
    } else if (isNaN(Date.parse(payload.date))) {
      errors.push({
        field: "date",
        message: "date is invalid"
      });
    }
  }
  if (payload.location !== void 0) {
    if (typeof payload.location !== "string") {
      errors.push({
        field: "location",
        message: "location should be a string"
      });
    } else if (!payload.location.trim()) {
      errors.push({
        field: "location",
        message: "location is required"
      });
    }
  }
  if (payload.total_seats !== void 0) {
    if (typeof payload.total_seats !== "number") {
      errors.push({
        field: "total_seats",
        message: "total_seats should be a number"
      });
    } else if (payload.total_seats <= 0) {
      errors.push({
        field: "total_seats",
        message: "total_seats must be greater than 0"
      });
    }
  }
  if (payload.price !== void 0) {
    if (typeof payload.price !== "number") {
      errors.push({
        field: "price",
        message: "price should be a number"
      });
    } else if (payload.price < 0) {
      errors.push({
        field: "price",
        message: "price cannot be negative"
      });
    }
  }
  if (errors.length > 0) {
    throw new AppError_default("Validation Error", 400, errors);
  }
  return true;
};
var validateBookingCreatePayload = (payload) => {
  const { event_id, tickets_booked } = payload;
  const errors = [];
  if (typeof tickets_booked !== "number") {
    errors.push({
      field: "tickets_booked",
      message: "tickets_booked should be a number"
    });
  } else if (tickets_booked <= 0) {
    errors.push({
      field: "tickets_booked",
      message: "tickets_booked must be greater than 0"
    });
  }
  if (isNaN(Number(event_id))) {
    errors.push({
      field: "event_id",
      message: "event_id should be a number"
    });
  }
  if (errors.length > 0) {
    throw new AppError_default("Validation Error", 400, errors);
  }
  return true;
};

// src/config/db.ts
import { Pool } from "pg";
var pool = new Pool({
  connectionString: env_default.connection_string
});
var initDB = async () => {
  try {
    await pool.query(`
        CREATE TABLE IF NOT EXISTS users(
          id SERIAL PRIMARY KEY,
          name VARCHAR(255) NOT NULL,
          email VARCHAR(255) UNIQUE NOT NULL,
          password VARCHAR(255) NOT NULL,
          role VARCHAR(20) NOT NULL DEFAULT 'attendee',
          created_at TIMESTAMP DEFAULT NOW(),
          updated_at TIMESTAMP DEFAULT NOW()
        );
    `);
    await pool.query(`
      CREATE TABLE IF NOT EXISTS events(
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT NOT NULL,
        category VARCHAR(50) NOT NULL,
        date TIMESTAMP NOT NULL,
        location VARCHAR(255) NOT NULL,
        total_seats INT NOT NULL CHECK(total_seats > 0),
        available_seats INT NOT NULL,
        price DECIMAL(10, 2) NOT NULL CHECK(price >= 0),
        organizer_id INT NOT NULL REFERENCES users(id),
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );
    `);
    await pool.query(`
      CREATE TABLE IF NOT EXISTS bookings(
        id SERIAL PRIMARY KEY,
        event_id INT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
        attendee_id INT NOT NULL REFERENCES users(id),
        tickets_booked INT NOT NULL CHECK(tickets_booked > 0),
        status VARCHAR(50) NOT NULL DEFAULT 'confirmed',
        total_price decimal(10, 2) NOT NULL CHECK(total_price >= 0),
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );
    `);
    console.log("Database Connected");
  } catch (error) {
    console.log(error);
  }
};

// src/modules/auth/auth.repository.ts
var getUser = async (email) => {
  const result = await pool.query(
    `
      SELECT * FROM users WHERE email=$1
    `,
    [email]
  );
  return result;
};
var getByID = async (id) => {
  const result = await pool.query(`SELECT * FROM users WHERE id=$1`, [id]);
  return result;
};
var createUser = async (payload) => {
  const { name, email, password, role } = payload;
  const result = await pool.query(
    `
        INSERT INTO users (name, email, password, role) VALUES
        ($1, $2, $3, COALESCE($4, 'attendee')) RETURNING *
    `,
    [name, email, password, role]
  );
  delete result.rows[0].password;
  return result;
};
var authRepository = {
  getUser,
  createUser,
  getByID
};

// src/modules/auth/auth.service.ts
var createUserToDB = async (payload) => {
  const { name, email, password, role } = payload;
  if (!validateSignupPayload(payload)) {
  }
  const existingUser = await authRepository.getUser(email);
  if (existingUser.rowCount === 1) {
    throw new AppError_default("Email already registered", 409);
  }
  const hashPassword = await bcrypt.hash(password, 10);
  const result = await authRepository.createUser({
    name,
    email,
    password: hashPassword,
    role
  });
  return result;
};
var loginUserToDB = async (payload) => {
  const { email, password } = payload;
  if (!validateLoginPayload(payload)) {
    throw new AppError_default("Validation failure", 400);
  }
  const result = await authRepository.getUser(email);
  if (result.rowCount === 0) {
    throw new AppError_default("Invalid email or password", 401);
  }
  const user = result.rows[0];
  const comparePassword = await bcrypt.compare(password, user.password);
  if (!comparePassword) {
    throw new AppError_default("Invalid email or password", 401);
  }
  const jwtPayload = {
    id: user.id,
    role: user.role
  };
  const accessToken = jwt.sign(jwtPayload, env_default.jwt_secret, {
    expiresIn: env_default.jwt_expired_in
  });
  return {
    token: accessToken,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    }
  };
};
var authService = {
  createUserToDB,
  loginUserToDB
};

// src/modules/auth/auth.controller.ts
var createUser2 = asyncTry_default(async (req, res) => {
  const result = await authService.createUserToDB(req.body);
  const user = result?.rows[0];
  sendResponse_default(res, {
    statusCode: 201,
    success: true,
    message: "User registered successfully",
    data: formatSignupResData(user)
  });
});
var loginUser = asyncTry_default(async (req, res) => {
  const result = await authService.loginUserToDB(req.body);
  sendResponse_default(res, {
    statusCode: 200,
    success: true,
    message: "Login successful",
    data: result
  });
});
var authController = {
  createUser: createUser2,
  loginUser
};

// src/modules/auth/auth.route.ts
var router = Router();
router.post("/signup", emptyBody_middleware_default(), authController.createUser);
router.post("/login", emptyBody_middleware_default(), authController.loginUser);
var authRoute = router;

// src/modules/booking/booking.route.ts
import { Router as Router2 } from "express";

// src/middleware/auth.middleware.ts
import jwt2 from "jsonwebtoken";
var auth = (...roles) => {
  return async (req, res, next) => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader) {
        throw new AppError_default("Missing/invalid token", 401);
      }
      const token = authHeader.startsWith("Bearer ") ? authHeader.split(" ")[1] : authHeader;
      if (!token) {
        throw new AppError_default("Missing/invalid token", 401);
      }
      let decode;
      try {
        decode = jwt2.verify(
          token,
          env_default.jwt_secret
        );
      } catch (error) {
        throw new AppError_default("Missing/invalid token", 401);
      }
      const result = await authRepository.getByID(decode.id);
      if (result.rowCount === 0) {
        throw new AppError_default("User not found!", 400);
      }
      const user = result.rows[0];
      if (!roles.includes(user.role)) {
        throw new AppError_default("Caller is not an organizer", 403);
      }
      req.user = decode;
      next();
    } catch (error) {
      next(error);
    }
  };
};
var auth_middleware_default = auth;

// src/modules/event/event.repository.ts
var get = async (id) => {
  const result = await pool.query(`SELECT * FROM events WHERE id=$1`, [id]);
  return result;
};
var getAll = async (searchQuery) => {
  const result = await pool.query(
    `
       SELECT * FROM events 
       WHERE title ILIKE $1 OR description ILIKE $1 ORDER BY created_at DESC
    `,
    [`%${searchQuery ?? ""}%`]
  );
  return result;
};
var getWithUser = async (id) => {
  const result = await pool.query(
    `
       SELECT 
        events.*,
        json_build_object(
            'id', users.id,
            'name', users.name,
            'email', users.email
        ) as organizer
       FROM events 
       INNER JOIN users ON events.organizer_id = users.id
       WHERE events.id = $1
    `,
    [id]
  );
  return result;
};
var create = async (payload) => {
  const {
    title,
    description,
    category,
    date,
    location,
    total_seats,
    price,
    organizer_id
  } = payload;
  const result = await pool.query(
    `
            INSERT INTO events(title, description, category, date, location, total_seats, price, available_seats, organizer_id) VALUES($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *
        
        `,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      price,
      total_seats,
      organizer_id
    ]
  );
  return result;
};
var update = async (payload) => {
  const {
    title,
    description,
    category,
    date,
    location,
    total_seats,
    price,
    available_seats,
    id
  } = payload;
  const result = await pool.query(
    `
       UPDATE events 
        SET 
            title = COALESCE($1, title),
            description = COALESCE($2, description),
            category = COALESCE($3, category),
            date = COALESCE($4, date),
            location = COALESCE($5, location),
            total_seats = COALESCE($6, total_seats),
            price = COALESCE($7, price),
            available_seats = COALESCE($8, available_seats),
            updated_at = NOW()
        WHERE id=$9 RETURNING *
    `,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      price,
      available_seats,
      id
    ]
  );
  return result;
};
var deleteEvent = async (id) => {
  const result = await pool.query(
    `
       DELETE FROM events WHERE id=$1
    `,
    [id]
  );
  return result;
};
var eventRepository = {
  create,
  update,
  get,
  getAll,
  getWithUser,
  deleteEvent
};

// src/modules/booking/booking.repository.ts
var create2 = async (eventID, userID, tickedBooked, price) => {
  const result = await pool.query(
    `
        INSERT INTO bookings(event_id, attendee_id, tickets_booked, total_price) VALUES($1, $2, $3, $4) RETURNING *
    `,
    [eventID, userID, tickedBooked, price]
  );
  return result;
};
var get2 = async (id) => {
  const result = await pool.query(
    `
      SELECT * FROM bookings WHERE id=$1
    `,
    [id]
  );
  return result;
};
var cancel = async (id) => {
  const result = await pool.query(
    `
      UPDATE bookings
        SET
          status = 'cancelled',
          updated_at = NOW() 
        WHERE id=$1 RETURNING *
    `,
    [id]
  );
  return result;
};
var getByUser = async (userId) => {
  const result = await pool.query(
    `
      SELECT
        bookings.id,
        json_build_object(
          'id', events.id,
          'title', events.title,
          'date', events.date,
          'location', events.location
        ) as event,
        bookings.tickets_booked,
        bookings.total_price,
        bookings.status,
        bookings.created_at
      FROM bookings
      INNER JOIN events ON bookings.event_id = events.id
      WHERE bookings.attendee_id = $1
      ORDER BY bookings.created_at DESC
    `,
    [userId]
  );
  return result;
};
var getBookedSeatsByEvent = async (eventID) => {
  const result = await pool.query(
    `
        SELECT tickets_booked FROM bookings WHERE event_id=$1 AND status='confirmed'
    `,
    [eventID]
  );
  return result;
};
var bookingRepository = {
  create: create2,
  get: get2,
  cancel,
  getByUser,
  getBookedSeatsByEvent
};

// src/modules/booking/booking.service.ts
var createBookingIntoDB = async (req, payload) => {
  const { event_id, tickets_booked } = payload;
  if (validateBookingCreatePayload(payload) || !req?.user?.id) {
    throw new AppError_default("Validation failure", 400);
  }
  const eventQuery = await eventRepository.get(event_id);
  if (eventQuery.rowCount === 0) {
    throw new AppError_default("Event Not Found!", 404);
  }
  const event = eventQuery.rows[0];
  if (req.user.id === event.organizer_id) {
    throw new AppError_default("Organizers cannot book their own events", 403);
  }
  if (new Date(event.date) < /* @__PURE__ */ new Date()) {
    throw new AppError_default("Event already passed", 400);
  }
  if (event.available_seats < tickets_booked) {
    throw new AppError_default("Insufficient seats", 400);
  }
  const totalPrice = event.price * tickets_booked;
  const remainingSeats = event.available_seats - tickets_booked;
  const result = await bookingRepository.create(
    event_id,
    req.user.id,
    tickets_booked,
    totalPrice
  );
  const eventSeatDecriment = await eventRepository.update({
    id: event_id,
    available_seats: remainingSeats
  });
  return result;
};
var getBookingByIDFromDB = async (id) => {
  if (isNaN(Number(id))) {
    throw new AppError_default("Invalid id", 400);
  }
  const result = await bookingRepository.get(id);
  if (result.rowCount === 0) {
    throw new AppError_default("Bookings not found", 404);
  }
  return result;
};
var cancleBookingIntoDB = async (id, user) => {
  const booking = (await getBookingByIDFromDB(id)).rows[0];
  if (booking.attendee_id !== user.id) {
    throw new AppError_default("Booking belongs to another user", 403);
  }
  if (booking.status === "cancelled") {
    throw new AppError_default("Booking already cancled", 409);
  }
  const eventQuery = await eventRepository.get(booking.event_id);
  const event = eventQuery.rows[0];
  if (new Date(event.date) < /* @__PURE__ */ new Date()) {
    throw new AppError_default("Event already passe", 400);
  }
  const availableSeats = event.available_seats + booking.tickets_booked;
  const result = await bookingRepository.cancel(id);
  const updateEvent = await eventRepository.update({
    id: event.id,
    available_seats: availableSeats
  });
  return result;
};
var getAllBookingsByUserFromDB = async (user) => {
  const result = await bookingRepository.getByUser(user.id);
  return result;
};
var bookingService = {
  createBookingIntoDB,
  cancleBookingIntoDB,
  getAllBookingsByUserFromDB
};

// src/modules/booking/booking.controller.ts
var createBooking = asyncTry_default(async (req, res) => {
  const result = await bookingService.createBookingIntoDB(req, req.body);
  const booking = result?.rows[0];
  sendResponse_default(res, {
    statusCode: 201,
    success: true,
    message: "Tickets booked successfully",
    data: booking
  });
});
var cancelBooking = asyncTry_default(async (req, res) => {
  const result = await bookingService.cancleBookingIntoDB(
    req.params.id,
    req.user
  );
  const booking = result?.rows[0];
  sendResponse_default(res, {
    statusCode: 200,
    success: true,
    message: "Booking cancelled successfully",
    data: booking
  });
});
var getAllBookingsByUser = asyncTry_default(async (req, res) => {
  const result = await bookingService.getAllBookingsByUserFromDB(
    req.user
  );
  const bookings = result?.rows;
  sendResponse_default(res, {
    statusCode: 200,
    success: true,
    message: "Bookings retrieved successfully",
    data: bookings
  });
});
var bookingController = {
  createBooking,
  cancelBooking,
  getAllBookingsByUser
};

// src/modules/booking/booking.route.ts
var router2 = Router2();
router2.post(
  "/",
  auth_middleware_default("organizer" /* ORGANIZER */, "attendee" /* ATTENDEE */),
  emptyBody_middleware_default(),
  bookingController.createBooking
);
router2.patch(
  "/:id/cancel",
  auth_middleware_default("attendee" /* ATTENDEE */, "organizer" /* ORGANIZER */),
  bookingController.cancelBooking
);
router2.get(
  "/",
  auth_middleware_default("attendee" /* ATTENDEE */, "organizer" /* ORGANIZER */),
  bookingController.getAllBookingsByUser
);
var bookingRoute = router2;

// src/modules/event/event.route.ts
import { Router as Router3 } from "express";

// src/modules/event/event.service.ts
var createEventIntoDB = async (req, payload) => {
  if (!validateEventCreatePayload(payload)) {
    throw new AppError_default("Validation failure", 400);
  }
  const result = await eventRepository.create({
    ...payload,
    organizer_id: req.user?.id
  });
  return result;
};
var getEventsFromDB = async (req) => {
  const result = await eventRepository.getAll(req.query.search);
  return result;
};
var getEventByIDFromDB = async (id) => {
  if (isNaN(Number(id))) {
    throw new AppError_default("Invalid id", 400);
  }
  const result = await eventRepository.getWithUser(id);
  if (result.rowCount === 0) {
    throw new AppError_default("Event not found", 404);
  }
  return result;
};
var updateEventIntoDB = async (id, payload, user) => {
  if (isNaN(Number(id))) {
    throw new AppError_default("Invalid id", 400);
  }
  if (!validateUpdateEventPayload(payload)) {
    throw new AppError_default("Validation failure", 400);
  }
  const { total_seats } = payload;
  const eventQuery = await getEventByIDFromDB(id);
  if (eventQuery.rowCount === 0) {
    throw new AppError_default("Event not found", 404);
  }
  const event = eventQuery.rows[0];
  if (event.organizer_id !== user.id) {
    throw new AppError_default("Not the owner", 403);
  }
  let availableSeat = event.available_seats;
  if (total_seats) {
    const bookedSeats = await bookingRepository.getBookedSeatsByEvent(id);
    if (bookedSeats.rowCount) {
      const booked = bookedSeats.rows.reduce(
        (crr, acc) => crr + Number(acc.tickets_booked),
        0
      );
      if (total_seats < booked) {
        throw new AppError_default("total_seats below tickets sold", 400);
      } else {
        availableSeat = total_seats - booked;
      }
    } else {
      availableSeat = total_seats;
    }
  }
  const result = eventRepository.update({
    ...payload,
    available_seats: availableSeat,
    id
  });
  return result;
};
var deleteEventFromDB = async (id, user) => {
  if (isNaN(Number(id))) {
    throw new AppError_default("Invalid id", 400);
  }
  const eventQuery = await getEventByIDFromDB(id);
  if (eventQuery.rowCount === 0) {
    throw new AppError_default("Event not found", 404);
  }
  const event = eventQuery.rows[0];
  if (event.organizer_id !== user.id) {
    throw new AppError_default("Not the owner", 403);
  }
  const bookedSeats = await bookingRepository.getBookedSeatsByEvent(id);
  if (bookedSeats.rowCount !== 0) {
    throw new AppError_default("Event has confirmed bookings ", 400);
  }
  const result = await eventRepository.deleteEvent(id);
  return result;
};
var eventService = {
  createEventIntoDB,
  getEventsFromDB,
  getEventByIDFromDB,
  updateEventIntoDB,
  deleteEventFromDB
};

// src/modules/event/event.controller.ts
var createEvent = asyncTry_default(async (req, res) => {
  const result = await eventService.createEventIntoDB(req, req.body);
  const event = result?.rows[0];
  sendResponse_default(res, {
    statusCode: 201,
    success: true,
    message: "Event created successfully",
    data: event
  });
});
var getAllEvents = asyncTry_default(async (req, res) => {
  const result = await eventService.getEventsFromDB(req);
  const events = result?.rows;
  sendResponse_default(res, {
    statusCode: 200,
    success: true,
    message: "Events retrieved successfully",
    data: events
  });
});
var getEventByID = asyncTry_default(async (req, res) => {
  const result = await eventService.getEventByIDFromDB(req.params.id);
  sendResponse_default(res, {
    statusCode: 200,
    success: true,
    message: "Event retrieved successfully",
    data: result.rows[0]
  });
});
var updateEventByID = asyncTry_default(async (req, res) => {
  const result = await eventService.updateEventIntoDB(
    req.params.id,
    req.body,
    req.user
  );
  sendResponse_default(res, {
    statusCode: 200,
    success: true,
    message: "Event updated successfully",
    data: result.rows[0]
  });
});
var deleteEventByID = asyncTry_default(async (req, res) => {
  const result = await eventService.deleteEventFromDB(
    req.params.id,
    req.user
  );
  sendResponse_default(res, {
    statusCode: 200,
    success: true,
    message: "Event deleted successfully",
    data: null
  });
});
var eventController = {
  createEvent,
  getAllEvents,
  getEventByID,
  updateEventByID,
  deleteEventByID
};

// src/modules/event/event.route.ts
var router3 = Router3();
router3.post(
  "/",
  auth_middleware_default("organizer" /* ORGANIZER */),
  emptyBody_middleware_default(),
  eventController.createEvent
);
router3.get("/", eventController.getAllEvents);
router3.get("/:id", eventController.getEventByID);
router3.patch(
  "/:id",
  auth_middleware_default("organizer" /* ORGANIZER */),
  emptyBody_middleware_default(),
  eventController.updateEventByID
);
router3.delete(
  "/:id",
  auth_middleware_default("organizer" /* ORGANIZER */),
  eventController.deleteEventByID
);
var eventRoute = router3;

// src/app.ts
var app = express();
var corsOptins = {
  oriign: ["https://a8b2.vercel.app"],
  optionsSuccessStatus: 200
};
app.use(express.json());
app.use(cors(corsOptins));
app.use("/api/v1/auth", authRoute);
app.use("/api/v1/events", eventRoute);
app.use("/api/v1/bookings", bookingRoute);
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "This is root route"
  });
});
app.use(notFound_middleware_default);
app.use(error_middleware_default);
var app_default = app;

// src/server.ts
var main = () => {
  initDB();
  app_default.listen(env_default.port, () => {
    console.log(`EventHive is running on port ${env_default.port}`);
  });
};
main();
//# sourceMappingURL=server.js.map