
import pool from "../config/database";

// Get all employers with pagination
export const getAllEmployers = async (
  page: number = 1,
  limit: number = 10
) => {
  const offset = (page - 1) * limit;

  const result = await pool.query(
    "SELECT id, name, email, role FROM employers LIMIT $1 OFFSET $2",
    [limit, offset]
  );

  return result.rows;
};

// Get employer by ID
export const getEmployerById = async (id: number) => {
  const result = await pool.query(
    "SELECT id, name, email, role FROM employers WHERE id = $1",
    [id]
  );

  return result.rows[0];
};

// Update employer
export const updateEmployer = async (
  id: number,
  name: string,
  email: string,
  role: string
) => {
  const result = await pool.query(
    `UPDATE employers
     SET name = $1, email = $2, role = $3
     WHERE id = $4
     RETURNING id, name, email, role`,
    [name, email, role, id]
  );

  return result.rows[0];
};

// Delete employer
export const deleteEmployer = async (id: number) => {
  const result = await pool.query(
    `DELETE FROM employers
     WHERE id = $1
     RETURNING id, name, email, role`,
    [id]
  );

  return result.rows[0];
};
