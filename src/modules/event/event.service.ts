import { pool } from "../../config/db";
import { IEvent } from "./event.interface";

const createEventIntoDB = async (payload: IEvent, organizerId: number) => {
  const {
    title,
    description,
    category,
    date,
    location,
    total_seats,
    price,
  } = payload;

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

const getEventsFromDB=async()=>{
  const result=await pool.query(`
    SELECT * FROM events
    `)
    return result.rows
}

const getSingleEvent=async(id:string)=>{
 const result=await pool.query(`
  SELECT * FROM events WHERE id=$1
  `,[id])
  return result.rows[0]
}

const updateEvent=async(id:string,payload:Partial<IEvent>)=>{
  const {
    title,
    description,
    category,
    date,
    location,
    total_seats,
    price,
    available_seats
  } = payload;
  const result=await pool.query(`
    UPDATE events 
    SET title =COALESCE($1, title),
        description=COALESCE($2,description),
        category=COALESCE($3,category),
        location=COALESCE($4,location),
        total_seats=COALESCE($5,total_seats),
        available_seats=COALESCE($6, available_seats),
        price=COALESCE($7,price)

        WHERE id=$8 RETURNING *
    
    `,[title??null,description??null,category??null,location??null,total_seats??null,available_seats??null])
}

export const eventService = {
  createEventIntoDB,
  getEventsFromDB,
  getSingleEvent,
  updateEvent
};