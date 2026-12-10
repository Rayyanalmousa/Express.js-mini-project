
import bcrypt from "bcrypt";
import pool from "../config/database";
import jwt from "jsonwebtoken";
import type { SignOptions } from "jsonwebtoken";

// Register a new account
export const register = async (
  name: string,
  email: string,
  password: string,
  role: string
) => {
  // Check if email already exists in users table
  const existingUser = await pool.query(
    "SELECT * FROM users WHERE email = $1",
    [email]
  );

  // Check if email already exists in employers table
  const existingEmployer = await pool.query(
    "SELECT * FROM employers WHERE email = $1",  // حسب ال array
    [email]
  );

  if (
    existingUser.rows.length > 0 ||
    existingEmployer.rows.length > 0
  ) {
    throw new Error("Email already exists");
  }

  // Hash the password
  const hashedPassword = await bcrypt.hash(password, 10);

  // Insert account into the appropriate table
  if (role === "user") {
    const result = await pool.query(
      "INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4) RETURNING id, name, email, role",
      [name, email, hashedPassword, role]
    );

    return result.rows[0];

  } else if (role === "employer") {
    const result = await pool.query(
      "INSERT INTO employers (name, email, password, role) VALUES ($1, $2, $3, $4) RETURNING id, name, email, role",
      [name, email, hashedPassword, role]
    );

    return result.rows[0];

  } else {
    throw new Error("Invalid role");
  }
};

// Login
export const login = async (
  email: string,
  password: string
) => {
  // Check if email exists in users table
  const userResult = await pool.query(
    "SELECT * FROM users WHERE email = $1",
    [email]
  );

  // Check if email exists in employers table
  const employerResult = await pool.query(
    "SELECT * FROM employers WHERE email = $1",
    [email]
  );

  if (
    userResult.rows.length === 0 &&
    employerResult.rows.length === 0
  ) {
    throw new Error("Invalid email or password");
  }

  const account = userResult.rows[0] || employerResult.rows[0];

  if (!account || !account.password) {
    throw new Error("Invalid email or password");
  }

  const isPasswordValid = await bcrypt.compare(
    password,
    account.password
  );

  if (!isPasswordValid) {
    throw new Error("Invalid email or password");
  }

  // Generate JWT token sign token 
  const expiresIn: SignOptions["expiresIn"] =
  (process.env.JWT_EXPIRES_IN || "1d") as SignOptions["expiresIn"];

const token = jwt.sign(
  {
    id: account.id,
    role: account.role
  },
  process.env.JWT_SECRET as string,
  { expiresIn }
);

 return {
  user: {
    id: account.id,
    name: account.name,
    email: account.email,
    role: account.role
  },
  token: token
};
};