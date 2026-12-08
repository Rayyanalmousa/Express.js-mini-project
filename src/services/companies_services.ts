
import pool from "../config/database";

// Get all companies
export const getAllCompanies = async () => {
  const result = await pool.query(
    "SELECT * FROM companies ORDER BY id"
  );

  return result.rows;
};

// Get one company by ID
export const getCompanyById = async (id: number) => {
  const result = await pool.query(
    "SELECT * FROM companies WHERE id = $1",
    [id]
  );

  return result.rows[0];
};

// Create a new company
export const createCompany = async (
  name: string,
  description: string | null,
  employer_id: number
) => {
  // Check if the employer exists
  const employer = await pool.query(
    "SELECT id FROM employers WHERE id = $1",
    [employer_id]
  );

  if (employer.rows.length === 0) {
    throw new Error("Employer not found");
  }

  // Insert the new company
  const result = await pool.query(
    `INSERT INTO companies (name, description, employer_id)
     VALUES ($1, $2, $3)
     RETURNING *`,
    [name, description, employer_id]
  );

  return result.rows[0];
};

// Update an existing company
export const updateCompany = async (
  id: number,
  name: string,
  description: string | null,
  employer_id: number
) => {
  // Check if the employer exists
  const employer = await pool.query(
    "SELECT id FROM employers WHERE id = $1",
    [employer_id]
  );

  if (employer.rows.length === 0) {
    throw new Error("Employer not found");
  }

  // Update the company
  const result = await pool.query(
    `UPDATE companies
     SET name = $1, description = $2, employer_id = $3
     WHERE id = $4
     RETURNING *`,
    [name, description, employer_id, id]
  );

  return result.rows[0];
};

// Delete a company
export const deleteCompany = async (id: number) => {
  const result = await pool.query(
    "DELETE FROM companies WHERE id = $1 RETURNING *",
    [id]
  );

  return result.rows[0];
};
