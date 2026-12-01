import { pool } from "../../config/db";
import { AppError } from "../../utils/appError";
import { IBooking } from "./booking.interface";

const createBookingIntoDB = async (userId: number, payload: IBooking) => {
  if (
    !Number.isInteger(payload.tickets_booked) ||
    payload.tickets_booked <= 0
  ) {
    throw new AppError(400, "Tickets booked must be a positive integer");
  }
  const eventId = payload.event_id;

  const existsEvent = await pool.query(
    `
  SELECT * FROM events WHERE id=$1
  `,
    [eventId],
  );

  if (existsEvent.rowCount === 0) {
    throw new AppError(404, "Event not found");
  }

  const event = existsEvent.rows[0];

  if (event.organizer_id === userId) {
    throw new AppError(403, "Booking reject");
  }

  if (new Date(event.date) < new Date()) {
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
    [payload.tickets_booked, eventId],
  );

  if (updateSeats.rowCount === 0) {
    throw new AppError(400, "Not enough available seats");
  }

  const result = await pool.query(
    `INSERT INTO bookings
   (event_id, attendee_id, tickets_booked, total_price, status)
   VALUES ($1, $2, $3, $4, $5)
   RETURNING *`,
    [eventId, userId, payload.tickets_booked, total_price, "confirmed"],
  );

  return result.rows[0];
};

const getAllBookingFromDB = async (userId: number) => {
  const result = await pool.query(
    `SELECT *
     FROM bookings
     JOIN events
     ON bookings.event_id = events.id
     WHERE bookings.attendee_id = $1
     ORDER BY bookings.created_at DESC`,
    [userId],
  );

  return result.rows;
};

const cancleBooking = async (bookingId: number, userId: number) => {
  const bookingResult = await pool.query(
    `
  SELECT * FROM bookings WHERE id=$1
  `,
    [bookingId],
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
    booking.event_id,
  ]);

  const event = eventResult.rows[0];

  if (new Date(event.date) < new Date()) {
    throw new AppError(400, "Cannot cancel booking after event has started");
  }

  const result = await pool.query(
    `UPDATE bookings
     SET status = 'cancelled',
         updated_at = NOW()
     WHERE id = $1
     RETURNING *`,
    [bookingId],
  );

  await pool.query(
    `UPDATE events
     SET available_seats = available_seats + $1
     WHERE id = $2`,
    [booking.tickets_booked, booking.event_id],
  );

  return result.rows[0];
};

export const bookingService = {
  createBookingIntoDB,
  getAllBookingFromDB,
  cancleBooking,
};
