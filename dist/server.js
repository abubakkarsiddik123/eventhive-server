
      import { createRequire } from 'module';
      const require = createRequire(import.meta.url);
    

// src/app.ts
import express from "express";
import cors from "cors";

// src/modules/auth/auth.route.ts
import { Router } from "express";

// src/config/db.ts
import { Pool } from "pg";

// src/config/index.ts
import dotenv from "dotenv";
import path from "path";
dotenv.config({ path: path.join(process.cwd(), ".env") });
var config = {
  port: process.env.PORT,
  //   nodeEnv: process.env.NODE_ENV,
  connection_string: process.env.DATABASE_URL,
  jwt_secret: process.env.JWT_SECRET
};
var config_default = config;

// src/config/db.ts
var pool = new Pool({
  connectionString: config_default.connection_string
});
var initDB = async () => {
  try {
    await pool.query(
      `
        CREATE TABLE IF NOT EXISTS users(
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(150) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(30) NOT NULL DEFAULT 'attendee' CHECK (role IN ('organizer','attendee'))  ,

        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
        );

        `
    );
    await pool.query(`
  CREATE TABLE IF NOT EXISTS events(
    id SERIAL PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    description TEXT NOT NULL,
    category VARCHAR(100) NOT NULL,
    date TIMESTAMP NOT NULL,
    location TEXT NOT NULL,

    total_seats INTEGER NOT NULL CHECK (total_seats > 0),

    available_seats INTEGER NOT NULL
      CHECK (available_seats >= 0 AND available_seats <= total_seats),

    price NUMERIC(10,2) NOT NULL CHECK (price >= 0),

    organizer_id INTEGER NOT NULL REFERENCES users(id),

    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
  );
`);
    await pool.query(`
 CREATE TABLE IF NOT EXISTS bookings(
  id SERIAL PRIMARY KEY,
  event_id INTEGER NOT NULL REFERENCES events(id),
  attendee_id INTEGER NOT NULL REFERENCES users(id),
  tickets_booked INTEGER NOT NULL CHECK (tickets_booked > 0),
  total_price NUMERIC(10,2) NOT NULL CHECK(total_price >=0),
  status VARCHAR(100) NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed','cancelled')),
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
 )
  
  `);
    console.log("Database Connected Successfully!!");
  } catch (error) {
    console.log(error);
  }
};

// src/utils/appError.ts
var AppError = class extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
    this.name = "AppError";
  }
  statusCode;
};

// src/utils/jwtHelpers.ts
import jwt from "jsonwebtoken";
var generateToken = (payload) => {
  return jwt.sign(payload, config_default.jwt_secret, {
    expiresIn: "1d"
  });
};
var verifyToken = (token) => {
  return jwt.verify(token, config_default.jwt_secret);
};
var jwtHelper = {
  generateToken,
  verifyToken
};

// src/utils/passwordHelper.ts
import bcrypt from "bcryptjs";
var hashPassword = async (plainPassword) => {
  return await bcrypt.hash(plainPassword, 8);
};
var comparePassword = async (plainPasswod, hashPassword2) => {
  return await bcrypt.compare(plainPasswod, hashPassword2);
};
var passwordHelpers = {
  hashPassword,
  comparePassword
};

// src/modules/auth/auth.service.ts
var signup = async (payload) => {
  const { name, email, password } = payload;
  const userRole = payload.role ?? "attendee";
  console.log("Full Payload:", payload);
  console.log("Payload Role:", payload.role);
  console.log("Final User Role:", userRole);
  const hashPassword2 = await passwordHelpers.hashPassword(password);
  const result = await pool.query(
    `
    INSERT INTO users(name, email, password, role)
    VALUES ($1, $2, $3, $4)
    RETURNING id, name, email,role, created_at, updated_at
    `,
    [name, email, hashPassword2, userRole]
  );
  return result.rows[0];
};
var login = async (email, password) => {
  const isUserExists = await pool.query(
    `
    SELECT * FROM users WHERE email=$1
    `,
    [email]
  );
  const user = isUserExists.rows[0];
  if (!user || !await passwordHelpers.comparePassword(password, user.password)) {
    throw new AppError(401, "Invalid Email or Password");
  }
  const token = jwtHelper.generateToken({
    id: user.id,
    // name:user.name,
    // email:user.email,
    role: user?.role
  });
  delete user.password;
  return { user, token };
};
var authService = {
  signup,
  login
};

// src/utils/sendResponse.ts
var sendResponse = (res, statusCode, message, data) => {
  const response = {
    success: true,
    message
  };
  if (data !== void 0) {
    response.data = data;
  }
  return res.status(statusCode).json(response);
};

// src/modules/auth/auth.controller.ts
var register = async (req, res, next) => {
  try {
    const result = await authService.signup(req.body);
    return sendResponse(
      res,
      201,
      "User registered successfully",
      result
    );
  } catch (error) {
    next(error);
  }
};
var login2 = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const result = await authService.login(email, password);
    return sendResponse(
      res,
      200,
      "Login successful",
      result
    );
  } catch (error) {
    next(error);
  }
};
var authController = {
  register,
  login: login2
};

// src/modules/auth/auth.route.ts
var authRouter = Router();
authRouter.post("/signup", authController.register);
authRouter.post("/login", authController.login);
var auth_route_default = authRouter;

// src/modules/event/event.route.ts
import { Router as Router2 } from "express";

// src/modules/event/event.service.ts
var createEventIntoDB = async (payload, organizerId) => {
  const { title, description, category, date, location, total_seats, price } = payload;
  const result = await pool.query(
    `
      INSERT INTO events(
        title,
        description,
        category,
        date,
        location,
        total_seats,
        available_seats,
        price,
        organizer_id
      )
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
      RETURNING *
    `,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      total_seats,
      price,
      organizerId
    ]
  );
  return result.rows[0];
};
var getEventsFromDB = async () => {
  const result = await pool.query(`
    SELECT * FROM events
    `);
  return result.rows;
};
var getSingleEvent = async (id) => {
  const result = await pool.query(
    `
  SELECT * FROM events WHERE id=$1
  `,
    [id]
  );
  return result.rows[0];
};
var updateEvent = async (eventId, userId, payload) => {
  const { title, description, category, date, location, total_seats, price } = payload;
  const allowedFields = [
    "title",
    "description",
    "category",
    "date",
    "location",
    "total_seats",
    "price"
  ];
  if (Object.keys(payload).length === 0) {
    throw new AppError(400, "Request body cannot be empty");
  }
  const payloadKeys = Object.keys(payload);
  const invalidFields = payloadKeys.filter(
    (key) => !allowedFields.includes(key)
  );
  if (invalidFields.length > 0) {
    throw new AppError(400, "Invalid fields provided");
  }
  const eventResult = await pool.query(`SELECT * FROM events WHERE id = $1`, [
    eventId
  ]);
  if (eventResult.rowCount === 0) {
    throw new AppError(404, "Event not found");
  }
  const event = eventResult.rows[0];
  if (event.organizer_id !== userId) {
    throw new AppError(403, "You are not authorized to update this event");
  }
  const soldResult = await pool.query(
    `
  SELECT COALESCE(SUM(tickets_booked), 0) AS sold
  FROM bookings
  WHERE event_id = $1
  AND status = 'confirmed'
  `,
    [eventId]
  );
  const soldTickets = Number(soldResult.rows[0].sold);
  if (total_seats !== void 0 && total_seats < soldTickets) {
    throw new AppError(400, "Total seats cannot be less than sold tickets");
  }
  let available_seats;
  if (total_seats !== void 0) {
    available_seats = total_seats - soldTickets;
  }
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
    available_seats = COALESCE($7, available_seats),
    price = COALESCE($8, price),
    updated_at = NOW()
  WHERE id = $9
  RETURNING *
  `,
    [
      title ?? null,
      description ?? null,
      category ?? null,
      date ?? null,
      location ?? null,
      total_seats ?? null,
      available_seats ?? null,
      price ?? null,
      eventId
    ]
  );
  return result.rows[0];
};
var deleteEvent = async (id, userId) => {
  const eventResult = await pool.query(
    `SELECT * FROM events WHERE id = $1`,
    [id]
  );
  if (eventResult.rowCount === 0) {
    throw new AppError(404, "Event not found");
  }
  const event = eventResult.rows[0];
  if (event.organizer_id !== userId) {
    throw new AppError(403, "You are not authorized to delete this event");
  }
  const bookingResult = await pool.query(
    `
    SELECT * FROM bookings
    WHERE event_id = $1
    AND status = 'confirmed'
    `,
    [id]
  );
  if (bookingResult.rowCount !== 0) {
    throw new AppError(
      400,
      "Cannot delete event because it has confirmed bookings"
    );
  }
  const result = await pool.query(
    `
    DELETE FROM events
    WHERE id = $1
    RETURNING *
    `,
    [id]
  );
  return result.rows[0];
};
var eventService = {
  createEventIntoDB,
  getEventsFromDB,
  getSingleEvent,
  updateEvent,
  deleteEvent
};

// src/modules/event/event.controller.ts
var createEvent = async (req, res, next) => {
  try {
    const organizerId = req.user?.id;
    if (!organizerId) {
      throw new AppError(401, "Unauthorized");
    }
    const result = await eventService.createEventIntoDB(
      req.body,
      Number(organizerId)
    );
    return sendResponse(res, 201, "Event created successfully", result);
  } catch (error) {
    next(error);
  }
};
var getEvent = async (req, res, next) => {
  try {
    const result = await eventService.getEventsFromDB();
    return sendResponse(res, 200, "Events retrieved successfully", result);
  } catch (error) {
    next(error);
  }
};
var getSingleEvent2 = async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await eventService.getSingleEvent(id);
    if (!result) {
      throw new AppError(404, "Event not found");
    }
    return sendResponse(res, 200, "Event retrieved successfully", result);
  } catch (error) {
    next(error);
  }
};
var updateEvent2 = async (req, res, next) => {
  try {
    const eventId = req.params.id;
    const userId = req.user?.id;
    if (!userId) {
      throw new AppError(401, "Unauthorized");
    }
    const result = await eventService.updateEvent(
      eventId,
      userId,
      req.body
    );
    return sendResponse(res, 200, "Event updated successfully", result);
  } catch (error) {
    next(error);
  }
};
var deleteEvent2 = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;
    if (!userId) {
      throw new AppError(401, "Unauthorized");
    }
    await eventService.deleteEvent(id, userId);
    return sendResponse(res, 200, "Event deleted successfully", null);
  } catch (error) {
    next(error);
  }
};
var eventController = {
  createEvent,
  getEvent,
  getSingleEvent: getSingleEvent2,
  updateEvent: updateEvent2,
  deleteEvent: deleteEvent2
};

// src/middleware/auth.middleware.ts
var verifyToken2 = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    throw new AppError(401, "Access Denied! Token Not Found!");
  }
  try {
    const decoded = jwtHelper.verifyToken(authHeader);
    req.user = decoded;
    next();
  } catch (error) {
    next(new AppError(401, "Invalid or expired token"));
  }
};
var authorizedRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(
        new AppError(403, "Forbidden: You don't have access!")
      );
    }
    next();
  };
};
var authMiddleware = {
  verifyToken: verifyToken2,
  authorizedRoles
};

// src/modules/event/event.route.ts
var eventRouter = Router2();
eventRouter.post("/", authMiddleware.verifyToken, authMiddleware.authorizedRoles("organizer"), eventController.createEvent);
eventRouter.get("/", eventController.getEvent);
eventRouter.get("/:id", eventController.getSingleEvent);
eventRouter.patch("/:id", authMiddleware.verifyToken, authMiddleware.authorizedRoles("organizer"), eventController.updateEvent);
eventRouter.delete("/:id", authMiddleware.verifyToken, authMiddleware.authorizedRoles("organizer"), eventController.deleteEvent);
var event_route_default = eventRouter;

// src/modules/bookings/booking.route.ts
import { Router as Router3 } from "express";

// src/modules/bookings/booking.service.ts
var createBookingIntoDB = async (userId, payload) => {
  if (!Number.isInteger(payload.tickets_booked) || payload.tickets_booked <= 0) {
    throw new AppError(400, "Tickets booked must be a positive integer");
  }
  const eventId = payload.event_id;
  const existsEvent = await pool.query(
    `
  SELECT * FROM events WHERE id=$1
  `,
    [eventId]
  );
  if (existsEvent.rowCount === 0) {
    throw new AppError(404, "Event not found");
  }
  const event = existsEvent.rows[0];
  if (event.organizer_id === userId) {
    throw new AppError(403, "Booking reject");
  }
  if (new Date(event.date) < /* @__PURE__ */ new Date()) {
    throw new AppError(400, "Event date has passed");
  }
  if (payload.tickets_booked > event.available_seats) {
    throw new AppError(400, "Not enough available seats");
  }
  const total_price = Number(event.price) * payload.tickets_booked;
  const updateSeats = await pool.query(
    `UPDATE events
   SET available_seats = available_seats - $1
   WHERE id = $2 AND available_seats >= $1
   RETURNING *`,
    [payload.tickets_booked, eventId]
  );
  if (updateSeats.rowCount === 0) {
    throw new AppError(400, "Not enough available seats");
  }
  const result = await pool.query(
    `INSERT INTO bookings
   (event_id, attendee_id, tickets_booked, total_price, status)
   VALUES ($1, $2, $3, $4, $5)
   RETURNING *`,
    [eventId, userId, payload.tickets_booked, total_price, "confirmed"]
  );
  return result.rows[0];
};
var getAllBookingFromDB = async (userId) => {
  const result = await pool.query(
    `SELECT *
     FROM bookings
     JOIN events
     ON bookings.event_id = events.id
     WHERE bookings.attendee_id = $1
     ORDER BY bookings.created_at DESC`,
    [userId]
  );
  return result.rows;
};
var cancleBooking = async (bookingId, userId) => {
  const bookingResult = await pool.query(
    `
  SELECT * FROM bookings WHERE id=$1
  `,
    [bookingId]
  );
  if (bookingResult.rowCount === 0) {
    throw new AppError(404, "Booking Not Found");
  }
  const booking = bookingResult.rows[0];
  if (booking.attendee_id !== userId) {
    throw new AppError(403, "You are not allowed to cancel this booking");
  }
  if (booking.status === "cancelled") {
    throw new AppError(409, "Booking already cancelled");
  }
  const eventResult = await pool.query(`SELECT * FROM events WHERE id = $1`, [
    booking.event_id
  ]);
  const event = eventResult.rows[0];
  if (new Date(event.date) < /* @__PURE__ */ new Date()) {
    throw new AppError(400, "Cannot cancel booking after event has started");
  }
  const result = await pool.query(
    `UPDATE bookings
     SET status = 'cancelled',
         updated_at = NOW()
     WHERE id = $1
     RETURNING *`,
    [bookingId]
  );
  await pool.query(
    `UPDATE events
     SET available_seats = available_seats + $1
     WHERE id = $2`,
    [booking.tickets_booked, booking.event_id]
  );
  return result.rows[0];
};
var bookingService = {
  createBookingIntoDB,
  getAllBookingFromDB,
  cancleBooking
};

// src/modules/bookings/booking.controller.ts
var createBooking = async (req, res, next) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      throw new AppError(401, "User not authenticated");
    }
    const result = await bookingService.createBookingIntoDB(
      Number(userId),
      req.body
    );
    return sendResponse(res, 201, "Tickets booked successfully", result);
  } catch (error) {
    next(error);
  }
};
var getBookings = async (req, res, next) => {
  try {
    const id = req.user?.id;
    if (!id) {
      throw new AppError(401, "User not authenticated");
    }
    const result = await bookingService.getAllBookingFromDB(Number(id));
    return sendResponse(res, 200, "Bookings retrieved successfully", result);
  } catch (error) {
    next(error);
  }
};
var cancelBooking = async (req, res, next) => {
  try {
    const bookingId = Number(req.params.id);
    if (!Number.isInteger(bookingId) || bookingId <= 0) {
      throw new AppError(400, "Invalid booking ID");
    }
    const userId = req.user?.id;
    if (!userId) {
      throw new AppError(401, "User not authenticated");
    }
    const result = await bookingService.cancleBooking(
      bookingId,
      Number(userId)
    );
    return sendResponse(res, 200, "Booking cancelled successfully", result);
  } catch (error) {
    next(error);
  }
};
var bookingController = {
  createBooking,
  getBookings,
  cancelBooking
};

// src/modules/bookings/booking.route.ts
var bookingRouter = Router3();
bookingRouter.post("/", authMiddleware.verifyToken, authMiddleware.authorizedRoles("attendee", "organizer"), bookingController.createBooking);
bookingRouter.get("/", authMiddleware.verifyToken, bookingController.getBookings);
bookingRouter.patch("/:id/cancel", authMiddleware.verifyToken, bookingController.cancelBooking);
var booking_route_default = bookingRouter;

// src/middleware/notFound.middleware.ts
var notFoundMiddleware = (req, res, next) => {
  next(
    new AppError(
      404,
      `Route not found: ${req.originalUrl}`
    )
  );
};

// src/middleware/error.middleware.ts
var errorMiddleware = (err, req, res, next) => {
  let statusCode = 500;
  let message = "Internal Server Error";
  if (err instanceof AppError) {
    statusCode = err.statusCode;
    message = err.message;
  } else if (err?.code === "23505") {
    statusCode = 409;
    message = "Resource already exists";
  } else if (err?.code === "23503") {
    statusCode = 400;
    message = "Invalid related resource";
  } else {
    console.error(err);
  }
  res.status(statusCode).json({
    success: false,
    message
  });
};

// src/app.ts
var app = express();
app.use(express.json());
app.use(cors());
app.get("/", (req, res) => {
  res.send("Hello World!");
});
app.use("/api/v1/auth", auth_route_default);
app.use("/api/v1/events", event_route_default);
app.use("/api/v1/bookings", booking_route_default);
app.use(notFoundMiddleware);
app.use(errorMiddleware);
var app_default = app;

// src/server.ts
var main = () => {
  try {
    initDB();
    app_default.listen(config_default.port, () => {
      console.log(`Example app listening on port ${config_default.port}`);
    });
  } catch (error) {
    console.log(error);
  }
};
main();
//# sourceMappingURL=server.js.map