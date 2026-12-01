
import { pool } from "../../config/db";
import { IEvent } from "./event.interface";
import { AppError } from "../../utils/appError";

const createEventIntoDB = async (payload: IEvent, organizerId: number) => {
  const { title, description, category, date, location, total_seats, price } =
    payload;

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
      organizerId,
    ],
  );

  return result.rows[0];
};

const getEventsFromDB = async () => {
  const result = await pool.query(`
    SELECT * FROM events
    `);
  return result.rows;
};

const getSingleEvent = async (id: string) => {
  const result = await pool.query(
    `
  SELECT * FROM events WHERE id=$1
  `,
    [id],
  );
  return result.rows[0];
};

const updateEvent = async (
  eventId: string,
  userId: number,
  payload: Partial<IEvent>,
) => {
  const { title, description, category, date, location, total_seats, price } =
    payload;

  const allowedFields = [
    "title",
    "description",
    "category",
    "date",
    "location",
    "total_seats",
    "price",
  ];

  if (Object.keys(payload).length === 0) {
    throw new AppError(400, "Request body cannot be empty");
  }

  const payloadKeys = Object.keys(payload);

  const invalidFields = payloadKeys.filter(
    (key) => !allowedFields.includes(key),
  );

  if (invalidFields.length > 0) {
    throw new AppError(400, "Invalid fields provided");
  }

  const eventResult = await pool.query(`SELECT * FROM events WHERE id = $1`, [
    eventId,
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
    [eventId],
  );

  const soldTickets = Number(soldResult.rows[0].sold);

  if (total_seats !== undefined && total_seats < soldTickets) {
    throw new AppError(400, "Total seats cannot be less than sold tickets");
  }

  let available_seats;

  if (total_seats !== undefined) {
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
      eventId,
    ],
  );

  return result.rows[0];
};


const deleteEvent = async (id: string, userId: number) => {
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

  // Check confirmed bookings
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
    [id],
  );

  return result.rows[0];
};


export const eventService = {
  createEventIntoDB,
  getEventsFromDB,
  getSingleEvent,
  updateEvent,
  deleteEvent,
};
