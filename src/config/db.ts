import pg from "pg"
import config from ".";


const {Pool}=pg

export const pool = new Pool({
    connectionString:config.connection_string
})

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

        `);

    console.log("Database Connected Successfully!!");
  } catch (error) {
    console.log(error);
  }
};

