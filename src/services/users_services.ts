
import pool from "../config/database";

// Get all users with pagination
export const getAllUsers = async (
  page: number = 1,
  limit: number = 10
) => {
  const offset = (page - 1) * limit;

  const result = await pool.query(
    "SELECT id, name, email, role FROM users LIMIT $1 OFFSET $2",
    [limit, offset]
  );

  return result.rows;
};


// Get user by ID
export const getUserById = async (id: number) => {
  const result = await pool.query(
    "SELECT id, name, email, role FROM users WHERE id = $1",
    [id]
  );

  return result.rows[0];
};




// Update user
export const updateUser = async (
  id: number,
  name: string,
  email: string,
  role: string
) => {
  const result = await pool.query(
    `UPDATE users
     SET name = $1, email = $2, role = $3
     WHERE id = $4
     RETURNING id, name, email, role`,
    [name, email, role, id]
  );

  return result.rows[0];
};


// Delete user
export const deleteUser = async (id: number) => {
  const result = await pool.query(
    `DELETE FROM users
     WHERE id = $1
     RETURNING id, name, email, role`,
    [id]
  );

  return result.rows[0];
};