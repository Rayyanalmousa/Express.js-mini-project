
import pool from "../config/database";

// Get all categories
export const getAllCategories = async () => {
  const result = await pool.query(
    "SELECT * FROM categories ORDER BY id"
  );

  return result.rows;
};

// Get one category by ID
export const getCategoryById = async (id: number) => {
  const result = await pool.query(
    "SELECT * FROM categories WHERE id = $1",
    [id]
  );

  return result.rows[0];
};

// Create a new category
export const createCategory = async (
  category_name: string,
  description: string | null
) => {
  const result = await pool.query(
    `INSERT INTO categories (category_name, description)
     VALUES ($1, $2)
     RETURNING *`,
    [category_name, description]
  );

  return result.rows[0];
};

// Update a category
export const updateCategory = async (
  id: number,
  category_name: string,
  description: string | null
) => {
  const result = await pool.query(
    `UPDATE categories
     SET category_name = $1, description = $2
     WHERE id = $3
     RETURNING *`,
    [category_name, description, id]
  );

  return result.rows[0];
};

// Delete a category
export const deleteCategory = async (id: number) => {
  const result = await pool.query(
    "DELETE FROM categories WHERE id = $1 RETURNING *",
    [id]
  );

  return result.rows[0];
};
