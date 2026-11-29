import { pool } from "../../config/db";
import { IBooking } from "./booking.interface";

const createBookingIntoDB = async (userId: number, payload: IBooking) => {
  const eventId = payload.event_id;
  // console.log(eventId,"payload");

  const existsEvent = await pool.query(
    `
  SELECT * FROM events WHERE id=$1
  `,
    [eventId],
  );

  //   console.log(existsEvent.rows[0],"event");

  if (existsEvent.rowCount === 0) {
    throw new Error("Event not found");
  }
  const event = existsEvent.rows[0];
  // console.log(typeof event.price);

  //   console.log(new Date(event.date) < new Date());

  if (event.organizer_id === userId) {
    throw new Error("Booking reject");
  }

  if (new Date(event.date) < new Date()) {
    throw new Error("Event date has passed");
  }
  if (payload.tickets_booked > event.available_seats) {
    throw new Error("Not enough available seats");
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
    throw new Error("Not enough available seats");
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
    throw new Error("Booking Not Found");
  }

  const booking = bookingResult.rows[0];

  if (booking.attendee_id !== userId) {
    throw new Error("You are not allowed to cancel this booking");
  }
  if (booking.status === "cancelled") {
    throw new Error("Booking already cancelled");
  }
  const eventResult = await pool.query(`SELECT * FROM events WHERE id = $1`, [
    booking.event_id,
  ]);

  const event = eventResult.rows[0];

  if (new Date(event.date) < new Date()) {
    throw new Error("Cannot cancel booking after event has started");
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
