import {Pool} from 'pg'; // Import the Pool class from the 'pg' module for PostgreSQL database connection
import dotenv from 'dotenv';// Import the 'dotenv' module to load environment variables from a .env file




dotenv.config();

const pool = new Pool({
  host: "localhost",
  port: Number(process.env.POSTGRES_PORT),
  user: process.env.POSTGRES_USER,
  password: process.env.POSTGRES_PASSWORD,
  database: process.env.POSTGRES_DB,
});




export const connectDB = async () => {
  try {
    await pool.query("SELECT NOW()");
    console.log("✅ PostgreSQL connected successfully!");
  } catch (error) {
    console.error("❌ Database connection failed:", error);
    process.exit(1);
  }
};
export default pool; // Export the pool instance for use in other parts of the application
