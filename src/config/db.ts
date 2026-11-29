import pg from "pg";
import config from ".";

const { Pool } = pg;

export const pool = new Pool({
  connectionString: config.connection_string,
});

export const initDB = async () => {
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

        `,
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
